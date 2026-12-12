"""Download public features near Fudan's three additional campuses."""
from pathlib import Path
import json
import time
import requests

bounds = {
    'jiangwan': ('31.331,121.492,31.346,121.512',68998719),
    'fenglin': ('31.193,121.440,31.202,121.450',294618101),
    'zhangjiang': ('31.186,121.587,31.196,121.601',333555885),
}
cache = Path('.work')
cache.mkdir(exist_ok=True)
for name, (bbox, boundary) in bounds.items():
    for i, features in enumerate([
        ['way[building]'],
        ['way[highway]', 'way[leisure]', 'way[natural=water]', 'way[landuse=grass]', 'way[waterway]', 'way[amenity=university]', 'node[historic][name]'],
    ]):
        dest = cache / f'{name}{i}.json'
        if dest.exists():
            continue
        boxes=[bbox]
        if not i and name=='jiangwan':
            boxes=['31.3325,121.495,31.339,121.509','31.3389,121.495,31.345,121.509']
        if i and name=='zhangjiang':
            boxes=['31.187,121.588,31.195,121.600']
        if i and name=='jiangwan':
            features[4]='way[waterway=stream]'
        elements={}
        try:
            for area in boxes:
                query='[out:json][timeout:35];(' + ''.join(f'{f}({area});' for f in features)
                query+=(f'way({boundary});' if i else '') + ');out geom;'
                r=requests.get('https://maps.mail.ru/osm/tools/overpass/api/interpreter',params={'data':query},timeout=(12,60))
                r.raise_for_status()
                obj=r.json()
                if obj.get('remark') or not obj['elements']:
                    raise ValueError(obj.get('remark'))
                elements.update({(e['type'],e['id']):e for e in obj['elements']})
                time.sleep(2)
            dest.write_text(json.dumps({'elements':list(elements.values())}),encoding='utf-8')
            print(name,i,len(elements),flush=True)
        except Exception as exc:
            raise RuntimeError(f'Could not refresh {name} layer {i}') from exc
