import * as T from 'three'
export function landmarks(scene,box,panes,hits,find){
 const stone='#ecdbc0',trim='#f8eddb',shadow='#ad9070',blue='#3e6987',dark='#24475b'
 function frame(x,z,a){
  const c=Math.cos(a),s=Math.sin(a)
  function local(fn){return (u,y,v,w,h,d,color,angle=0)=>fn(x+u*c+v*s,y,z-u*s+v*c,w,h,d,color,a+angle)}
  function hit(name,u,y,v,w,h,d){
   const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({visible:false}))
   m.rotation.y=a;m.position.set(x+u*c+v*s,y,z-u*s+v*c)
   m.userData.place=find(name);hits.push(m);scene.add(m)
  }
  function sign(name,u,y,v,w,h,color){
   const c2=document.createElement('canvas');c2.width=512;c2.height=128
   const ctx=c2.getContext('2d');ctx.textAlign='center';ctx.fillStyle=color;ctx.font='bold 98px KaiTi, STKaiti, serif'
   ;[...name].forEach((l,i)=>ctx.fillText(l,512*(i+.5)/name.length,99))
   const map=new T.CanvasTexture(c2);map.colorSpace=T.SRGBColorSpace
   const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true}))
   m.rotation.y=a;m.position.set(x+u*c+v*s,y,z-u*s+v*c);scene.add(m)
  }
  return [local(box),local(panes),hit,sign]
 }
 const [b,g,hit]=frame(0,0,.334)
 function columns(x,z,base,h,w,n,thick){
  for(let i=0;i<n;i++){
   const u=x+(i/(n-1)-.5)*w
   b(u,base+h/2,z,thick,h,thick,stone)
   for(let y of [base+.38,base+h-.38])b(u,y,z,thick+.48,.76,thick+.48,trim)
  }
 }
 function cornice(x,y,z,w,d){
  b(x,y-.65,z,w-.45,.5,d-.45,shadow)
  b(x,y,z,w,.95,d,trim)
  b(x,y+.66,z,w-.6,.4,d-.6,stone)
 }
 for(let side of [-1,1]){
  const x=side*23.5
  hit('光华楼',x,68,-1,31,136,34)
  b(x,66,-1,30,126,31,stone)
  b(x,72,0,22,111,39,stone)
  for(let f of [-1,1]){
   g(x,72,f*19.58,21,108,.33,blue)
   for(let i=-4;i<=4;i++)b(x+i*2.62,74,f*19.97,.48,104,.72,trim)
   for(let i=0;i<=23;i++){
    b(x,30+4.14*i,f*19.85,21.6,1.18,.6,stone)
    b(x,29.36+4.14*i,f*19.99,21.6,.22,.68,shadow)
    if(i<23)for(let j=0;j<8;j++)g(x+(j-3.5)*2.62,32+4.14*i,f*19.77,2.12,2.84,.14,['#386180','#56839f','#487a9b','#416b87'][(j*23+i*13+j*i)%4])
   }
   if(f===1)for(let i of [-1,1]){
    g(x+i*15.12,72,-1,.4,107,24,dark)
    for(let j=-4;j<=4;j++)b(x+i*15.31,72,-1+2.8*j,.32,109,.47,stone)
    for(let j=0;j<25;j++)b(x+i*15.29,21+4.3*j,-1,.25,.95,25,stone)
   }
   columns(x,f*20.6,15,14,20,6,1.42)
   columns(x,f*19.5,126,9,21,6,1.05)
   for(let j of [-1,1])b(x+10.4*j,73,f*19.8,1.1,107,1.1,trim)
  }
  cornice(x,29.6,0,24,43)
  cornice(x,125.8,0,23.5,41)
  g(x,130,-1,21,9,36,dark)
  cornice(x,135,0,24.5,41.4)
  b(x,136.4,-2,17,2,26,stone);b(x,138,-4,10,1.6,12,'#998e7c')
  b(x,140,-4,.28,4,.28,'#586976')
  for(const [offset,w,h,d,z] of [[52,30,33,24,0],[81,29,23,45,2]]){
   const u=side*offset
   hit('光华楼',u,h/2,z,w,h,d)
   b(u,h/2,z,w,h,d,stone)
   for(let f of [-1,1]){
    g(u,h/2,z+d/2*f+.12*f,w-2,h-3,.32,blue)
    g(u+w/2*f+.12*f,h/2,z,.32,h-3,d-2,blue)
    for(let j=1;j<8;j++){
     b(u+w*(j/8-.5),h/2,z+f*(d/2+.41),j%2?.18:.88,h,.6,stone)
     b(u+f*(w/2+.41),h/2,z+d*(j/8-.5),.6,h,j%2?.18:.88,stone)
    }
   }
   for(let j=1;j<h/4;j++)b(u,j*4,z,w+1.1,j%2?.26:1.05,d+1.1,stone)
   cornice(u,h,z,w+1.7,d+1.7)
   b(u,h+1,z,w*.73,1.1,d*.74,'#cabda8')
   for(let j=0;j<5;j++)g(u,h+2+j*.65,z,9-1.38*j,.7,9-1.38*j,blue)
   b(u,h+5.9,z,.14,2,.14,shadow)
  }
 }
 hit('光华楼',0,40,0,17,80,24)
 g(0,39,0,17,78,24,blue)
 for(let j=-4;j<=4;j++)b(j*1.9,37,12.21,j%2?.23:.65,74,.55,stone)
 for(let i=1;i<17;i++)b(0,4*i,12.19,16,.2,.3,'#abc1c6')
 columns(0,13,65,12,15,5,.84)
 cornice(0,65,0,17,28);cornice(0,77,0,17,28)
 g(0,8,7,79,14,28,dark)
 for(let i=-18;i<=18;i++)b(i*2.14,8,21.15,.13,11,.27,stone)
 for(let i of [6.4,8,12.5])b(0,i,21.18,79,.27,.28,stone)
 for(let i=-3;i<=3;i++)b(i*4.28,4.73,21.24,3.98,3.2,.23,'#526f74')
 columns(0,23,3,11,78,19,1.44)
 cornice(0,14,7,84,37)
 for(let j=0;j<15;j++)b(0,3-j*.2,24+j*.65,76+j*.47,.32,1.2,j%2?'#cfbca6':'#e3d4c1')
 for(let side of [-1,1])for(let i=0;i<12;i++){
  const u=side*49,v=68+i*5.8
  b(u,2.35,v,.14,4.7,.14,'#354851');b(u,4.75,v,.66,.38,.66,'#ffedbf')
 }
 // Small groups give the lawn a sense of scale. Positions are illustrative.
 const shirts=['#984338','#f7e7c7','#254b80','#d2af64','#ebeff7','#61868b']
 function visitor(u,v,i){
  const height=1.62+i%4*.065
  for(const s of [-1,1]){
   b(u+s*.099,.39,v,.145,.77,.18,'#33445b')
   b(u+s*.099,.07,v+.035,.16,.14,.26,'#f3ebe1')
   b(u+s*.24,1.09,v,.12,.57,.18,shirts[i%6])
  }
  b(u,(height+.44)/2,v,.4,height-1.07,.25,shirts[i%6])
  b(u,height-.17,v,.247,.285,.24,'#c79472')
  b(u,height-.045,v-.015,.26,.13,.268,'#322d31')
 }
 ;[[-28,76],[-27,76.4],[22,81],[21.4,82.1],[24,80.5],[37,102],[38.1,101.6],[-41,104],[-39.6,105],[8,54],[9,53],[-49,74],[5,121],[-12,61],[31,46],[-24,39],[-23,39.8]].forEach(([x,z],i)=>visitor(x,z,i))
 for(let s of [-1,1]){
  for(let j=0;j<6;j++){
   const u=s*(46+j*.45),v=40+j*2
   b(u,.34,v,9,.65,2,'#968d76')
   b(u,.95,v,8.9,.78,1.86,j%2?'#5b892e':'#426f2c')
  }
  for(let j=0;j<4;j++){
   const z=75+13*j
   for(let y of [0.48,.82])b(51*s,y,z,y>.5?.14:.63,.17,2.6,'#9d6338')
   for(let d of [-1,1])b(51*s,.21,z+d,.5,.42,.16,'#464947')
  }
 }
 const [hall,, ,name]=frame(-554.5,270.5,.529)
 hall(0,6,10,22,12,2,'#dbc09a')
 hall(0,6,11.1,17,6,.4,'#933e29')
 for(let j=-2.5;j<=2.5;j++){
  hall(j*3.12,5,11.38,2.6,7.2,.24,'#87372a')
  for(let i of [-.64,.64]){
   hall(j*3.12+i,6,11.55,1.05,4.8,.12,'#486475')
   for(let y of [4.8,6.1,7.4])hall(j*3.12+i,y,11.64,1.05,.08,.09,'#b25d40')
  }
 }
 for(let i=-3;i<=3;i++)hall(i*3.12,5.65,12,.96,10,1.1,'#f6dfbd')
 hall(0,10.9,11,23,2.7,4,'#ead2ab')
 hall(0,12.4,11,24,.5,4.5,'#783f34')
 name('相辉堂',0,11,13.1,7,2,'#9b251d')
 for(let i=0;i<8;i++)hall(0,1.2-i*.15,13+i*.45,21,.2,.64,'#c7b8a5')
 const [gate,,pick,write]=frame(-433.2,410.4,.5)
 pick('老校门',0,3,0,11,6,3)
 for(let i of [-1,1]){
  gate(i*3.8,2.9,0,1.55,5.8,2,'#99735a')
  gate(i*3.8,5.8,0,2.1,.5,2.2,stone)
  gate(i*3.8,.52,0,2.1,1,2.2,'#706250')
 }
 gate(0,5.1,0,7.5,1.65,1.5,stone);gate(0,6,0,8.6,.32,2,'#665246')
 write('复旦大学',0,5.1,.77,5,1.35,'#352e2c')
}
