"""Compile CURRENT backend source and run owner/public price checks without DB/SMTP.
First build backend/target/vcraft.jar, or pass --jar to a compatible project JAR for dependencies.
The JAR's application classes are NOT used. No external library is downloaded by this runner.
"""
import argparse
from pathlib import Path
import os
import subprocess
import tempfile
import zipfile


def main():
    backend = Path(__file__).resolve().parents[1]
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--jar', type=Path, default=backend / 'target/vcraft.jar')
    parser.add_argument('--source-target', action='store_true',
                        help='Use source/target 17 when the local JDK lacks ct.sym for --release 17.')
    args = parser.parse_args()
    if not args.jar.is_file():
        parser.error('Build backend/target/vcraft.jar first, or provide --jar <compatible project jar>.')
    with tempfile.TemporaryDirectory(prefix='vcraft-owner-price-') as tmp:
        tmp = Path(tmp)
        libs = tmp / 'libs'
        libs.mkdir()
        with zipfile.ZipFile(args.jar) as z:
            for info in z.infolist():
                if info.filename.startswith('BOOT-INF/lib/') and info.filename.endswith('.jar'):
                    (libs / Path(info.filename).name).write_bytes(z.read(info))
        jars = sorted(libs.glob('*.jar'))
        if not jars:
            parser.error('Expected a Spring Boot executable JAR containing BOOT-INF/lib/*.jar.')
        classpath = os.pathsep.join(str(p) for p in jars)
        sources = sorted((backend / 'src/main/java').rglob('*.java'))
        sources.append(backend / 'tests/java/vn/vcraft/backend/service/OwnerPriceServiceCheck.java')
        classes = tmp / 'classes'
        classes.mkdir()
        level = ['-source', '17', '-target', '17'] if args.source_target else ['--release', '17']
        compile_args = ['java', '--module', 'jdk.compiler/com.sun.tools.javac.Main',
                        '-encoding', 'UTF-8', *level, '-cp', classpath, '-d', str(classes),
                        *map(str, sources)]
        subprocess.run(compile_args, check=True)
        subprocess.run(['java', '-cp', str(classes) + os.pathsep + classpath,
                        'vn.vcraft.backend.service.OwnerPriceServiceCheck'], check=True)
        print(f'Compiled {len(sources)-1} current source files; no HTTP, DB or SMTP calls.')


if __name__ == '__main__':
    main()
