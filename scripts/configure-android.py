from pathlib import Path
import xml.etree.ElementTree as ET
p=Path('android/app/src/main/AndroidManifest.xml')
ns='http://schemas.android.com/apk/res/android'
ET.register_namespace('android',ns)
a=lambda k:f'{{{ns}}}{k}'
t=ET.parse(p); root=t.getroot()
if not any(e.get(a('name'))=='android.permission.CAMERA' for e in root.findall('uses-permission')):
    root.insert(0,ET.Element('uses-permission',{a('name'):'android.permission.CAMERA'}))
activity=next(e for e in root.findall('application/activity') if e.get(a('name'),'').endswith('MainActivity'))
activity.set(a('screenOrientation'),'landscape')
t.write(p,encoding='utf-8',xml_declaration=True)

import re
build = Path('android/app/build.gradle')
s = build.read_text()
s = re.sub(r'(?m)^(\s*versionCode\s+)\d+', r'\g<1>6', s)
s = re.sub(r'(?m)^(\s*versionName\s+)["\'][^"\']+["\']', r'\g<1>"1.5.0"', s)
build.write_text(s)
# Apply immersive mode to the generated Capacitor activity.
for java in Path('android/app/src/main/java').rglob('MainActivity.java'):
    src=java.read_text()
    if 'motionPlayImmersive' not in src:
        pos=src.rfind('}')
        src=src[:pos]+'''
    private void motionPlayImmersive() {
        getWindow().addFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        getWindow().getDecorView().setSystemUiVisibility(5894);
    }
    @Override public void onWindowFocusChanged(boolean focused) {
        super.onWindowFocusChanged(focused);
        if (focused) motionPlayImmersive();
    }
'''+src[pos:]
        java.write_text(src)
