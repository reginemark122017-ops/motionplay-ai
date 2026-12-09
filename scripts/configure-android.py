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
