from pathlib import Path
import os,subprocess,zipfile,shutil
root=Path(__file__).resolve().parents[1]
target=root/'target'/'owner-read-check'
lib=target/'lib'
lib.mkdir(parents=True,exist_ok=True)
with zipfile.ZipFile(root/'target'/'vcraft.jar') as archive:
    for name in archive.namelist():
        if name.startswith('BOOT-INF/lib/') and name.endswith('.jar'):
            path=lib/Path(name).name
            if not path.exists(): path.write_bytes(archive.read(name))
classpath=os.pathsep.join([str(root/'target'/'classes'),*[str(p) for p in lib.glob('*.jar')]])
suffix='.exe' if os.name=='nt' else ''
java_home=os.environ.get('JAVA_HOME')
javac=str(Path(java_home)/'bin'/('javac'+suffix)) if java_home else shutil.which('javac')
java=str(Path(java_home)/'bin'/('java'+suffix)) if java_home else shutil.which('java')
if not javac or not java:
    raise SystemExit('Cần JAVA_HOME trỏ tới JDK 17 trở lên để chạy kiểm tra.')
subprocess.run([javac,'--release','17','-encoding','UTF-8','-cp',classpath,'-d',str(target),str(root/'tests'/'OwnerReadCheck.java')],check=True)
subprocess.run([java,'-cp',str(target)+os.pathsep+classpath,'OwnerReadCheck'],check=True)
