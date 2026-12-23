"""Compile all current main Java sources; no HTTP/DB/SMTP and no business tests.
Requires JDK 17+ and a compatible Spring Boot executable JAR for dependency libraries.
Application classes inside that JAR are never used.
"""
import argparse
import os
from pathlib import Path
import subprocess
import tempfile
import zipfile


def main():
    backend = Path(__file__).resolve().parents[1]
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--jar', type=Path, default=backend / 'target/vcraft.jar')
    parser.add_argument('--source-target', action='store_true',
                        help='Use source/target 17 if ct.sym for --release is unavailable.')
    args = parser.parse_args()
    if not args.jar.is_file():
        parser.error('Provide a compatible executable JAR using --jar.')
    with tempfile.TemporaryDirectory(prefix='vcraft-compile-') as tmp:
        root = Path(tmp)
        libraries = root / 'libraries'
        libraries.mkdir()
        with zipfile.ZipFile(args.jar) as archive:
            for name in archive.namelist():
                if name.startswith('BOOT-INF/lib/') and name.endswith('.jar'):
                    (libraries / Path(name).name).write_bytes(archive.read(name))
        jars = sorted(libraries.glob('*.jar'))
        if not jars:
            parser.error('Expected BOOT-INF/lib/*.jar in the supplied executable JAR.')
        classes = root / 'classes'
        classes.mkdir()
        level = ['-source', '17', '-target', '17'] if args.source_target else ['--release', '17']
        sources = sorted((backend / 'src/main/java').rglob('*.java'))
        subprocess.run(['java', '--module', 'jdk.compiler/com.sun.tools.javac.Main',
                        '-encoding', 'UTF-8', *level, '-cp', os.pathsep.join(map(str, jars)),
                        '-d', str(classes), *map(str, sources)], check=True)
        print(f'Compiled {len(sources)} current Java source files. No HTTP, DB or SMTP calls.')


if __name__ == '__main__':
    main()
