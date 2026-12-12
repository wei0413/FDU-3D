"""Convert cached OSM exports to the same local metre grid as Handan. Requires shapely."""
from pathlib import Path
from shapely.geometry import Polygon, LineString, box
import json

CENTERS={'jiangwan':(121.50209,31.3387,68998719),'fenglin':(121.44523,31.19785,294618101),'zhangjiang':(121.59381,31.19122,333555885)}
def points(coords):
    return [[round(x,1), round(y,1)] for x,y in coords]

def build(key,lon,lat,boundary):
    def path(e):
        return [((v['lon']-lon)*95200,(lat-v['lat'])*110880) for v in e['geometry']]
    buildings,ground=[json.loads(Path(f'.work/{key}{i}.json').read_bytes())['elements'] for i in [0,1]]
    zone=Polygon(path(next(e for e in ground if e['id']==boundary))).buffer(0)
    zones=[points(zone.exterior.coords)]
    if key=='fenglin':
        east=[[69,-214],[200,-335],[262,-289],[344,-41],[282,-8],[113,-58]]
        zones.append(east)
        zone=zone.union(Polygon(east))
    clip=box(-970,-850,970,1090)
    B,R,A=[],[],[]
    heights={'东一号楼':15,'李兆基图书馆':21,'廖凯原法学楼':22,'康泉图书馆':68,'智华楼':23,'复旦大学枫林综合体育馆':16}
    for e in buildings:
        t=e['tags']
        if t.get('location')=='underground' or t['building'] in ['roof','no']:continue
        rings=[e] if e.get('geometry') else [r for r in e['members'] if r['role']=='outer' and r.get('geometry')]
        for r in rings:
            p=path(r)
            if len(p)<4 or p[0]!=p[-1]:continue
            shape=Polygon(p).buffer(0)
            if not shape.area:continue
            x,z=map(lambda v:round(v,1),shape.centroid.coords[0])
            n=t.get('name','')
            if not zone.buffer(14).contains(shape.centroid) and n not in heights:n=''
            if n=='东1号楼':n='东一号楼'
            if n=='4号楼' and key=='fenglin':n=''
            if any(s in n for s in ['危险品','变配电','库房','派出所']):n=''
            try:h=float(t.get('height',0)) or float(t.get('building:levels',0))*3.7
            except ValueError:h=0
            h=heights.get(n,h or (5 if shape.area<180 else 12+e['id']%4*3.6))
            B.append(dict(p=points(p[:-1]),x=x,z=z,n=n,h=round(h,1)))
    for e in ground:
        t=e.get('tags',{})
        if 'geometry' not in e or len(e['geometry'])<2 or t.get('building'):continue
        p=path(e)
        n=t.get('name','')
        if t.get('highway'):
            if t.get('tunnel') or t['highway'] in ['construction','motorway','trunk','proposed']:continue
            w={'primary':10,'secondary':9,'tertiary':8,'residential':6,'service':5,'pedestrian':4,'unclassified':6}.get(t['highway'],2.6)
            R.append(dict(p=points(p),w=w,n=n,bridge=bool(t.get('bridge'))))
            continue
        k=t.get('natural') or t.get('landuse') or t.get('leisure')
        if n=='三星河':
            poly=LineString(p).buffer(10)
            k='water'
        elif k in ['water','grass','pitch','track','park','garden'] and len(p)>3 and p[0]==p[-1]:
            poly=Polygon(p).buffer(0)
        else:continue
        poly=poly.intersection(clip)
        for a in getattr(poly,'geoms',[poly]):
            if a.geom_type!='Polygon' or a.area<4:continue
            x,z=map(lambda v:round(v,1),a.centroid.coords[0])
            A.append(dict(p=points(a.exterior.coords),x=x,z=z,n=n if n in ['三星河','日湖','月湖','颜福庆草坪','田径场','篮球场','网球场'] else '',k=k,s=t.get('sport','')))
    if key=='jiangwan':
        lawn=min((a for a in A if a['k']=='grass'),key=lambda a:abs(a['x']-39)+abs(a['z']-88))
        lawn['n']='江湾大草坪'
    if key=='zhangjiang':
        A.append(dict(n='彩虹桥',x=-90,z=-177.5,k='bridge',s='',p=[[-112,-173],[-70,-186],[-68,-182],[-110,-169]]))
    out=dict(credit='© OpenStreetMap contributors, ODbL 1.0',zones=zones,B=B,R=R,A=A)
    Path(f'src/{key}.json').write_text(json.dumps(out,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
    print(key,len(B),len(R),len(A),[(b['n'],b['x'],b['z']) for b in B if b['n']])

for key,params in CENTERS.items():
    build(key,*params)
