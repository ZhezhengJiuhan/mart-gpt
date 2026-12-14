import * as T from './engine.js';
import tiles from './tiles.js';

export const pi = Math.PI,
  half = pi / 2,
  scene = new T.Scene(),
  time = { value: 0 };
let seed = 7016;
export const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
export const pick = (a) => a[Math.floor(rand() * a.length)];
export const atlas = { value: null };
const V = T.Vector3,
  boxGeo = new T.BoxGeometry(),
  quad = new T.PlaneGeometry(),
  disc = new T.CircleGeometry(0.5, 36);
const orb = new T.SphereGeometry(1, 9, 6),
  cylinders = new Map(),
  rings = new Map();
const pos = new V(),
  normal = new V(),
  sc = new V();
let world = new T.Matrix4(),
  current = 'solid';
const buffers = new Map(),
  groups = {};
function batch(name) {
  if (!buffers.has(name))
    buffers.set(name, { position: [], normal: [], tint: [], info: [], uv: [], idx: [] });
  return buffers.get(name);
}
// Flatten static geometry by material. Only the panes of the sliding door need pivots.
export function layer(name, draw) {
  const old = current;
  current = name;
  draw();
  current = old;
}
export function at(x, y, z, ry, draw, rx = 0, rz = 0) {
  const old = world;
  const m = new T.Matrix4().makeRotationFromEuler(new T.Euler(rx, ry, rz, 'YXZ'));
  m.setPosition(x, y, z);
  world = old.clone().multiply(m);
  draw();
  world = old;
}
function emit(g, x, y, z, w, h, d, col, mode, tile, edge = 0) {
  const b = batch(current),
    start = b.position.length / 3;
  const a = g.attributes,
    ind = g.index.array;
  const r = (col >> 16) / 255,
    gr = ((col >> 8) & 255) / 255,
    bl = (col & 255) / 255;
  let u = 0,
    v = 0,
    s = 1,
    t = 1;
  if (tile) {
    const [left, top, width, height] = tiles[tile];
    u = (left + 1) / 2048;
    v = 1 - (top + height - 1) / 2048;
    s = (width - 2) / 2048;
    t = (height - 2) / 2048;
  }
  sc.set(w, h, d);
  for (let i = 0; i < a.position.count; i++) {
    if (current === 'glow') pos.set(0, 0, 0);
    else pos.fromBufferAttribute(a.position, i).multiply(sc);
    pos.x += x;
    pos.y += y;
    pos.z += z;
    pos.applyMatrix4(world);
    normal.fromBufferAttribute(a.normal, i).divide(sc).transformDirection(world);
    b.position.push(pos.x, pos.y, pos.z);
    b.normal.push(normal.x, normal.y, normal.z);
    b.tint.push(r, gr, bl);
    b.info.push(mode, current === 'glow' ? w : tile ? 1 : 0, current === 'glow' ? h : edge);
    b.uv.push(u + a.uv.getX(i) * s, v + a.uv.getY(i) * t);
  }
  for (let i = 0; i < ind.length; i++) b.idx.push(ind[i] + start);
}
// Material modes: street, interior, luminous, pulsing, traffic (red/green), canopy.
export function box(x, y, z, w, h, d, col, m = 0, e = 1) {
  emit(boxGeo, x, y, z, w, h, d, col, m, null, e);
}
export function ball(x, y, z, w, h, d, col, m = 0) {
  emit(orb, x, y, z, w, h, d, col, m);
}
export function cyl(x, y, z, r, h, col, m = 0, n = 12, top = r) {
  const k = n + ':' + (top / r).toFixed(3);
  if (!cylinders.has(k)) cylinders.set(k, new T.CylinderGeometry(top / r, 1, 1, n));
  emit(cylinders.get(k), x, y, z, r, h, r, col, m);
}
export function ring(x, y, z, r, t, col, m = 0, n = 28) {
  const k = n + ':' + (t / r).toFixed(3);
  if (!rings.has(k)) rings.set(k, new T.TorusGeometry(1, t / r, 6, n));
  emit(rings.get(k), x, y, z, r, r, r, col, m);
}
export function rod(a, b, r, col, m = 0, n = 8) {
  const dir = new V(...b).sub(new V(...a)),
    len = dir.length();
  if (len < 0.0001) return;
  at(...a, Math.atan2(dir.x, dir.z), () => cyl(0, len / 2, 0, r, len, col, m, n), Math.acos(dir.y / len));
}
export function path(points, r, col, m = 0, n = 8) {
  for (let i = 1; i < points.length; i++) rod(points[i - 1], points[i], r, col, m, n);
}
export function sign(tile, x, y, z, w, h, ry = 0, m = 2, rx = 0) {
  at(
    x,
    y,
    z,
    ry,
    () => emit(tile === 'speed' || tile === 'manhole' ? disc : quad, 0, 0, 0, w, h, 1, 0xffffff, m, tile),
    rx,
  );
}
export function flat(tile, x, y, z, w, d, ry = 0, m = 0) {
  sign(tile, x, y, z, w, d, ry, m, -half);
}
function effect(name, x, y, z, w, h, col, alpha, ry, rx) {
  layer(name, () => at(x, y, z, ry, () => emit(quad, 0, 0, 0, w, h, 1, col, alpha), rx));
}
export function shade(x, y, z, w, d, a = 0.65) {
  effect('shade', x, y, z, w, d, 0x080e23, a, 0, -half);
}
export function pool(x, y, z, w, d, col, a = 0.5) {
  effect('pool', x, y, z, w, d, col, a, 0, -half);
}
export function glass(x, y, z, w, h, ry = 0, wet = true) {
  effect(current.startsWith('door') ? current + 'Pane' : 'pane', x, y, z, w, h, 0x78cfff, wet ? 1 : 0, ry, 0);
}
export function glow(x, y, z, w, h, col, a = 0.55) {
  effect('glow', x, y, z, w, h, col, a, 0, 0);
}

const vertexShader = `
attribute vec3 tint,info;
varying vec3 color,n,p,f;
varying vec2 st;
void main(){
  st=uv;f=info;color=tint;n=normal;
  p=(modelMatrix*vec4(position,1.)).xyz;
  #ifdef HALO
    gl_Position=projectionMatrix*(viewMatrix*vec4(p,1.)+vec4((uv-.5)*info.yz,0.,0.));
  #else
    gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
  #endif
}`;
const fragmentShader = `
uniform sampler2D art;
uniform float clock;
varying vec3 color,n,p,f;
varying vec2 st;

float lightAt(vec3 pt,vec3 extent){
  vec3 d=(p-pt)/extent;
  return max(0.,1.-dot(d,d));
}
void main(){
  vec3 b=color;
  if(f.y>.5)b*=texture2D(art,st).rgb;
  float m=f.x;
  vec3 a=normalize(n);
  vec3 c=b;
  float top=max(a.y,0.);
  if(m<.5){
    float lit=dot(a,normalize(vec3(.4,.8,.43)));
    float band=lit>.72?1.:lit>.15?.78:.54;
    c=b*band*vec3(.62,.72,.95)+vec3(.011,.019,.05);
    c+=vec3(.033,.056,.091)*top;
    float shop=lightAt(vec3(-1.66,1.62,1.44),vec3(5.53,3.,2.68))
              +lightAt(vec3(2.81,1.62,-2.25),vec3(2.56,3.,4.64));
    float lamp=lightAt(vec3(3.61,2.96,2.94),vec3(1.98,3.62,2.17));
    float vend=lightAt(vec3(-5.06,1.36,2.12),vec3(2.1,2.05,1.81));
    c+=(.13+b*.48)*(shop*vec3(1.,.57,.18)+lamp*vec3(1.,.63,.19)+vend*vec3(.85,.26,.2));
    c+=vec3(.07,.31,.32)*lightAt(vec3(3.1,2.,-5.86),vec3(2.9,3.1,3.23));
    c+=vec3(.13,.11,.26)*lightAt(vec3(-6.,2.,-4.),vec3(3.9,3.3,4.3));
    c+=max(0.,1.-abs(dot(a,normalize(cameraPosition-p))))*.065*vec3(.56,.77,1.);
  }else if(m<1.5){
    float k=a.y>.6?1.09:a.z>.5?.97:.83;
    c=b*vec3(1.09,.96,.76)*k+vec3(.11,.063,.047);
    c*=mix(.78,1.,smoothstep(.24,.58,p.y));
  }else if(m>2.5&&m<3.5){
    c*=.99+.018*sin(clock*3.4)-.105*pow(max(0.,sin(clock*1.09)),82.)*abs(sin(clock*34.));
  }else if(m>3.5&&m<5.5){
    float green=smoothstep(-.08,.08,sin(clock*.47));
    c*=.19+.81*(m<4.5?1.-green:green);
  }else if(m>5.5){
    c=b*(.97+.02*top+.04*a.z)+vec3(.02,.03,.04);
  }
  if(f.z>.0){
    vec2 delta=min(st,1.-st)/max(fwidth(st),vec2(.00001));
    float dist=min(delta.x,delta.y);
    float edge=1.-smoothstep(.0,1.08,dist);
    c=mix(c,vec3(.042,.063,.133),edge*f.z*min(.76,.032/max(fwidth(st.x),fwidth(st.y))));
    if(m<1.5)c+=vec3(.035,.042,.047)*(1.-smoothstep(.0,.8,abs(dist-1.22)))*top;
  }
  gl_FragColor=vec4(c,1.);
}`;
const paneShader = `
varying vec3 p,n,f;
varying vec2 st;
uniform float clock;
float hash(vec2 k){return fract(sin(dot(k,vec2(15.13,72.43)))*4517.438);}
void main(){
  vec3 eye=normalize(cameraPosition-p);
  float fresnel=pow(1.-abs(dot(eye,n)),3.);
  float streak=fract(dot(reflect(-eye,n),vec3(.85,1.12,1.37))*2.4+p.y*.22);
  float shine=step(.87,streak)*.068+step(.98,streak)*.085;
  vec2 uv=st*vec2(17.,3.4);
  float r=hash(vec2(floor(uv.x),7.));
  uv.y+=clock*(.15+r*.72)+r*11.;
  vec2 q=fract(uv)-.5;
  q.x+=.058*sin(p.y*21.+r*16.);
  float trail=(1.-smoothstep(.009,.043,abs(q.x)))*smoothstep(.0,.035,q.y)*(1.-smoothstep(.035,.49,q.y));
  float drop=1.-smoothstep(.046,.122,length(q*vec2(1.,4.)));
  float water=f.x*(drop+.61*trail)*step(.46,r);
  gl_FragColor=vec4(mix(vec3(.28,.65,.92),vec3(.96,1.,1.),min(1.,water+shine*4.)),.055+fresnel*.31+shine+water*.64);
}`;
export function finish() {
  const uniforms = { art: atlas, clock: time };
  for (const [name, b] of buffers) {
    const g = new T.BufferGeometry();
    for (const k of ['position', 'normal', 'tint', 'info', 'uv'])
      g.setAttribute(k, new T.Float32BufferAttribute(b[k], k === 'uv' ? 2 : 3));
    g.setIndex(b.idx);
    const isPane = name.toLowerCase().includes('pane'),
      halo = name === 'glow';
    const soft = halo || name === 'shade' || name === 'pool';
    const material = new T.ShaderMaterial({
      uniforms,
      vertexShader,
      defines: halo ? { HALO: 1 } : {},
      fragmentShader: isPane
        ? paneShader
        : soft
          ? `
        varying vec2 st;
        varying vec3 color,f,p;
        void main(){
          if(p.y>0.&&max(abs(p.x),abs(p.z))>8.)discard;
          float d=length(st-.5)*2.;
          float k=max(0.,1.-d*d);
          gl_FragColor=vec4(color,f.x*${halo ? 'pow(max(0.,1.-d),3.)' : 'k*k*k'});
        }`
          : fragmentShader,
      side: T.DoubleSide,
      transparent: soft || isPane,
      depthWrite: !soft && !isPane,
      ...(halo || name === 'pool' ? { blending: T.AdditiveBlending } : {}),
    });
    const mesh = new T.Mesh(g, material);
    mesh.renderOrder = halo ? 6 : isPane ? 4 : soft ? 2 : 0;
    groups[name] = mesh;
    scene.add(mesh);
  }
  buffers.clear();
  return groups;
}
