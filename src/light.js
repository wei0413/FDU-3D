import * as T from 'three'
export function lighting(scene,renderer,world){
 const sun=new T.DirectionalLight(),ambient=new T.HemisphereLight(0xffffff,0xbcc5d5,1.85)
 scene.add(sun,sun.target,ambient)
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFSoftShadowMap
 renderer.shadowMap.autoUpdate=false
 sun.castShadow=true
 sun.shadow.mapSize.set(2048,2048)
 Object.assign(sun.shadow.camera,{left:-560,right:560,top:560,bottom:-560,near:5,far:2200})
 sun.shadow.normalBias=.64;sun.shadow.bias=-.00036
 scene.fog=new T.FogExp2(0xd8eaff,.00117)
 const skyColor=new T.Color()
 const sky=new T.Mesh(new T.SphereGeometry(4100,32,20),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,
  uniforms:{top:{value:skyColor},bottom:{value:scene.fog.color}},
  vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 v;uniform vec3 top,bottom;
    float hash(vec2 p){return fract(sin(dot(p,vec2(13.75,72.51)))*4321.235);}
    float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
    void main(){vec3 d=normalize(v);float h=max(0.,d.y);
      vec2 p=d.xz/(h+.07)*1.3;
      float cloud=noise(p)*.54+noise(p*2.)*.24+noise(p*4.)*.15+noise(p*10.)*.07;
      vec3 color=mix(bottom,top,1.-exp(-4.5*h));
      gl_FragColor=vec4(mix(color,bottom*1.18,smoothstep(.50,.78,cloud)*smoothstep(.02,.2,h)*.7),1.);
      #include <colorspace_fragment>
    }`
 }))
 scene.add(sky)
 let night
 function setHour(hour){
  const day=T.MathUtils.smoothstep(Math.min(hour-5,19.5-hour),0,2.3)
  const warm=1-T.MathUtils.smoothstep(Math.min(hour-5,19.5-hour),1.8,4.4)
  skyColor.set('#4aa4eb').lerp(new T.Color('#9b8fcb'),warm).lerp(new T.Color('#091331'),1-day)
  scene.fog.color.set('#d2e9fc').lerp(new T.Color('#ffc3a0'),warm).lerp(new T.Color('#1a3055'),1-day)
  sun.color.set('#fff0d7').lerp(new T.Color('#ff9952'),warm).lerp(new T.Color('#a4baff'),1-day)
  ambient.color.set('#e5f1ff').lerp(new T.Color('#ffcab7'),warm).lerp(new T.Color('#7d9ad4'),1-day)
  sun.intensity=.35+day*2.58;ambient.intensity=.48+day*1.04
  sun.position.set((12-hour)*164,Math.max(190,830-100*Math.abs(12-hour)),395).setLength(1100)
  sun.target.position.set(-100,0,130);sun.position.add(sun.target.position)
  renderer.shadowMap.needsUpdate=true
  if(night!==(day<.55)){night=day<.55;world.night(night)}
 }
 return {sky,setHour}
}
