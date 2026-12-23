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
    parser.add_argument('--core-only', action='store_true',
                        help='Explicit partial check: exclude Cloudinary/media wiring when dependency JAR is older. Not a full backend build.')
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
        if args.core_only:
            excluded = {'CloudinaryMediaStorage.java', 'RoutingMediaStorage.java', 'MediaConfig.java',
                        'MediaService.java', 'MediaFileController.java', 'MediaController.java', 'AdminMediaController.java'}
            sources = [source for source in sources if source.name not in excluded]
            print('PARTIAL CORE CHECK: excluding Cloudinary/media wiring; not a full backend build.', flush=True)
        main_count = len(sources)
        sources.extend(backend / 'tests/java/vn/vcraft/backend/service' / name for name in
                       ['OwnerPriceServiceCheck.java', 'IntegrationRegressionCheck.java'])
        classes = tmp / 'classes'
        classes.mkdir()
        level = ['-source', '17', '-target', '17'] if args.source_target else ['--release', '17']
        compile_args = ['java', '--module', 'jdk.compiler/com.sun.tools.javac.Main',
                        '-encoding', 'UTF-8', *level, '-cp', classpath, '-d', str(classes),
                        *map(str, sources)]
        subprocess.run(compile_args, check=True)
        for test_class in ['OwnerPriceServiceCheck', 'IntegrationRegressionCheck']:
            subprocess.run(['java', '-cp', str(classes) + os.pathsep + classpath,
                            'vn.vcraft.backend.service.' + test_class], check=True)
        scope = 'partial core' if args.core_only else 'all main'
        print(f'Compiled {main_count} current {scope} source files; no HTTP, DB, SMTP or Cloudinary calls.')


if __name__ == '__main__':
    main()
