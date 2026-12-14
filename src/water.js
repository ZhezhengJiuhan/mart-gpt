import * as T from './engine.js';
import { scene, time, half, layer, box, flat, shade, cyl, pick } from './model.js';

export function pavement() {
  layer('plinth', () => {
    box(0, -0.449, 0, 15.56, 0.32, 15.56, 0x121932);
    box(0, -0.343, 0, 15.896, 0.172, 15.896, 0x1a2849);
    box(0, -0.271, 0, 15.96, 0.045, 15.96, 0x6785a6);
    box(0, -0.136, 0, 15.995, 0.271, 15.995, 0x263650);
    box(0, -0.051, 0, 16, 0.042, 16, 0x4f6684);
  });
  shade(0, -0.641, 0, 25.7, 25.7, 0.84);
  box(-2.014, 0.092, -2.19, 11.965, 0.18, 11.614, 0x444d6c);
  for (let i = 0; i < 20; i++)
    for (let j = 0; j < 19; j++) {
      const x = -7.707 + i * 0.584,
        z = -7.703 + j * 0.595;
      if (x > -5.23 && x < 2.078 && z > -5.25 && z < 0.652) continue;
      box(x, 0.21, z, 0.582, 0.06, 0.593, pick([0x3e4d68, 0x394563, 0x3b4561, 0x424964, 0x414d66]), 0, 0.36);
    }
  for (let i = 0; i < 16; i++) {
    box(-7.625 + i * 0.75, 0.126, 3.452, 0.742, 0.252, 0.283, 0x93a1b4);
    if (i < 15) box(3.835, 0.126, -7.622 + i * 0.752, 0.309, 0.252, 0.744, 0x93a1b4);
    if (i % 4 === 0) {
      flat('drain', -7.375 + i * 0.75, 0.014, 3.793, 0.755, 0.294);
      flat('drain', 4.2, 0.014, -7.376 + i * 0.75, 0.764, 0.304, half);
    }
  }
  for (let i = 0; i < 10; i++) flat('dots', -1.118 + i * 0.469, 0.246, 2.842, 0.454, 0.447, 0, 6);
  for (let i = 0; i < 4; i++) flat('dots', 3.103, 0.246, 2.388 - i * 0.469, 0.454, 0.447, 0, 6);
  for (const [x, z] of [
    [-2.664, 5.476],
    [5.34, -2.41],
    [6.951, 6.624],
  ]) {
    cyl(x, 0.006, z, 0.485, 0.013, 0x232b44, 0, 36);
    flat('manhole', x, 0.016, z, 0.949, 0.949, 0, 6);
  }
}

const wetFragment = `
uniform sampler2D mirror;
uniform float clock;
varying vec3 world;
varying vec4 clip;
float hash(vec2 v){
  vec3 p=fract(v.xyx*vec3(.1031,.103,.0973));p+=dot(p,p.yzx+33.33);
  return fract((p.x+p.y)*p.z);
}
float noise(vec2 v){
  vec2 i=floor(v),u=fract(v);u=u*u*(3.-2.*u);
  return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);
}
float band(float v,float w){return 1.-smoothstep(w-.013,w+.013,abs(v));}
float stripe(float v){return band(fract(v*1.57)-.5,.297);}
float roadPaint(vec2 q){
  float x=q.x,z=q.y;
  float k=0.;
  if(z>3.99&&z<7.92)k+=stripe(z-.185)*band(x-1.87,1.27);
  if(x>4.36&&x<7.9)k+=stripe(x-.145)*band(z-1.793,1.179);
  if(x<.219)k+=band(z-4.143,.055);
  if(z<.201)k+=band(x-4.498,.055);
  k+=band(x-.07,.131)*band(z-6.084,1.724);
  k+=band(z-.047,.13)*band(x-6.234,1.703);
  if(z>4.411&&z<7.74)k+=band(x+7.487,.053)+band(x+5.01,.053);
  k+=band(x+6.248,1.28)*band(z-7.741,.052);
  return min(1.,k);
}
void main(){
  vec2 q=world.xz;
  vec2 uv=clip.xy/clip.w*.5+.5;
  uv.x=1.-uv.x;
  float coarse=noise(q*1.64)+noise(q*3.43)*.41;
  float wet=smoothstep(.49,.62,coarse);
  float asphalt=hash(floor(q*138.));
  float wind=noise(vec2(q.x*23.,q.y*77.+clock*.83));
  vec2 grids=q*1.76, id=floor(grids);
  float phase=fract(clock*1.34+hash(id)*16.);
  vec2 delta=fract(grids)-.2-.6*vec2(hash(id),hash(id+4.));
  float radius=length(delta);
  float wave=sin((radius-phase*.33)*132.)*(1.-smoothstep(0.,.067,abs(radius-phase*.33)))*(1.-phase);
  vec2 ripple=delta/(radius+.01)*wave*step(.39,hash(id+7.));
  vec2 offset=vec2(noise(q*vec2(11.,43.)+clock*.34),wind)-.5;
  offset+=vec2(noise(q*2.1),noise(q*3.97))*.21-.105;
  offset*=mix(.026,.009,wet);
  offset+=ripple*.022;
  float blur=.0014+.004*(1.-wet);
  vec3 r=texture2D(mirror,uv+offset).rgb*.4;
  r+=texture2D(mirror,uv+offset+vec2(blur,blur*1.91)).rgb*.15;
  r+=texture2D(mirror,uv+offset-vec2(blur,blur*1.91)).rgb*.15;
  r+=texture2D(mirror,uv+offset+vec2(-blur,blur*3.6)).rgb*.15;
  r+=texture2D(mirror,uv+offset-vec2(-blur,blur*3.6)).rgb*.15;
  vec3 c=vec3(.092,.144,.256)+.035*asphalt+vec3(.041,.069,.102)*coarse;
  float paint=roadPaint(q);
  float border=band(q.x-4.339,.009)*step(q.y,3.962)+band(q.y-3.983,.009)*step(q.x,4.34);
  c*=1.-.42*border;
  c+=vec3(.49,.51,.5)*paint*(.65+.34*asphalt);
  c+=vec3(.114,.155,.206)*wet*.27;
  // Preserve the chroma of neon tubes through the wet surface.
  r=mix(vec3(dot(r,vec3(.26,.62,.12))),r,1.32);
  c+=r*mix(.34,.77,wet)*(.75+wind*.39)*mix(1.,.61,paint);
  c+=vec3(.19,.29,.34)*abs(wave)*step(.39,hash(id+7.));
  c+=vec3(.16,.085,.047)*max(0.,1.-length((q-vec2(-1.,3.54))/vec2(5.,2.74)));
  c+=vec3(.034,.075,.091)*max(0.,1.-length((q-vec2(4.3,-2.))/vec2(2.,5.21)));
  float signalGreen=smoothstep(-.08,.08,sin(clock*.47));
  vec3 signalColor=mix(vec3(1.,.06,.09),vec3(.02,1.,.66),signalGreen);
  vec2 signalPos=mix(vec2(6.61,.37),vec2(5.63,.37),signalGreen);
  float lampFalloff=max(0.,1.-length((q-signalPos+offset*4.)/vec2(1.04,2.99)));
  c+=signalColor*lampFalloff*lampFalloff*(.05+.24*wet)*(.28+wind);
  gl_FragColor=vec4(c,1.);
}`;
export function street(renderer, camera, groups) {
  const mirrorCam = new T.PerspectiveCamera();
  const buffer = new T.WebGLRenderTarget(1, 1, { minFilter: T.LinearFilter });
  const surface = new T.Mesh(
    new T.PlaneGeometry(16, 16),
    new T.ShaderMaterial({
      uniforms: { mirror: { value: buffer.texture }, clock: time },
      vertexShader: `varying vec3 world;varying vec4 clip;
    void main(){world=(modelMatrix*vec4(position,1.)).xyz;
      clip=projectionMatrix*viewMatrix*vec4(world,1.);gl_Position=clip;}`,
      fragmentShader: wetFragment,
    }),
  );
  surface.rotation.x = -half;
  scene.add(surface);
  const ref = new T.Vector3();
  // Mirror both the eye and the aim point in the asphalt plane. Reject the
  // underside of the plinth and all surfaces wholly below it.
  return {
    resize(w, h) {
      const k = Math.min(0.68, 1152 / Math.max(w, h));
      buffer.setSize(Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k)));
    },
    reflect(target) {
      mirrorCam.copy(camera);
      mirrorCam.position.y *= -1;
      ref.copy(target);
      ref.y *= -1;
      mirrorCam.up.set(0, -1, 0);
      mirrorCam.lookAt(ref);
      groups.plinth.visible = surface.visible = groups.shade.visible = false;
      renderer.setRenderTarget(buffer);
      renderer.render(scene, mirrorCam);
      renderer.setRenderTarget(null);
      groups.plinth.visible = surface.visible = groups.shade.visible = true;
    },
  };
}
