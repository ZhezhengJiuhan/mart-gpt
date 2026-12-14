import * as T from './engine.js';
import { pi, rand, scene, time } from './model.js';

// A particle stores its origin, height above the landing plane and fall speed.
// Update in the vertex shader; the roof and the awning interrupt the downpour.
export function rain() {
  const position = [],
    data = [],
    shape = [];
  function point(x, y, z, speed, span, seed, offset, kind, bright) {
    position.push(x, y, z);
    data.push(speed, span, seed);
    shape.push(offset, kind, bright);
  }
  for (let i = 0; i < 2450; i++) {
    const x = rand() * 15.39 - 7.82,
      z = rand() * 15.39 - 7.73;
    const roof = x > -6.132 && x < 3.195 && z > -6.132 && z < 1.82;
    const floor = roof ? 4.347 : x < 3.99 && z < 3.59 ? 0.254 : 0.019;
    const speed = 6.8 + rand() * 4.4,
      seed = rand();
    const size = 0.107 + rand() * 0.234,
      alpha = 0.137 + rand() * 0.36;
    for (const a of [0, size]) point(x, floor, z, speed, 9.1 - floor, seed, a, 0, alpha);
  }
  for (let i = 0; i < 117; i++) {
    const front = i < 63;
    const x = front ? -6 + rand() * 9 : 3.168,
      z = front ? 1.817 : -5.989 + rand() * 7.704;
    const seed = rand();
    for (const a of [0, 0.097]) point(x, 0.254, z, 1.192, 2.804, seed, a, 1, 0.74);
  }
  const g = new T.BufferGeometry();
  for (const [name, buffer] of Object.entries({ position, data, shape }))
    g.setAttribute(name, new T.Float32BufferAttribute(buffer, 3));
  const rain = new T.LineSegments(
    g,
    new T.ShaderMaterial({
      uniforms: { clock: time },
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `
      uniform float clock;
      attribute vec3 data,shape;
      varying float alpha;
      void main(){
        vec3 p=position;
        float cycle=fract(clock*data.x/data.y+data.z);
        float h=data.y*(1.-cycle);
        if(shape.y>.5)h=data.y*(1.-pow(cycle,4.));
        p.y+=h+shape.x;
        if(shape.y<.5)p.xz+=vec2(-.047,-.019)*(h+shape.x);
        float lit=1.-smoothstep(.0,2.75,distance(p,vec3(4.63,4.821,2.371)));
        float fade=1.-smoothstep(6.48,9.1,p.y);
        alpha=shape.z*(.61+.68*lit)*fade*(1.-min(.8,shape.x*2.38));
        if(shape.y>.5)alpha*=smoothstep(.29,.65,cycle);
        if(abs(p.x)>7.96||abs(p.z)>7.96)alpha=0.;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
      fragmentShader: `
      varying float alpha;
      void main(){gl_FragColor=vec4(.57,.79,1.,alpha);}`,
    }),
  );
  rain.frustumCulled = false;
  rain.renderOrder = 7;
  scene.add(rain);
  const centers = [],
    arcs = [];
  for (let i = 0; i < 236; i++) {
    const x = rand() * 15.6 - 7.8,
      z = rand() * 15.6 - 7.8;
    const roof = x > -6.034 && x < 3.049 && z > -5.985 && z < 1.698;
    const floor = roof ? 4.347 : x < 3.99 && z < 3.59 ? 0.258 : 0.025;
    const seed = rand(),
      size = 0.058 + 0.111 * rand();
    for (let j = 0; j < 12; j++) {
      if (rand() < 0.207) continue;
      for (const a of [j, j + 1]) {
        centers.push(x, floor, z);
        arcs.push((a * pi) / 6, size, seed);
      }
    }
  }
  const wave = new T.BufferGeometry();
  wave.setAttribute('position', new T.Float32BufferAttribute(centers, 3));
  wave.setAttribute('arc', new T.Float32BufferAttribute(arcs, 3));
  const rings = new T.LineSegments(
    wave,
    new T.ShaderMaterial({
      uniforms: { clock: time },
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `
      attribute vec3 arc;
      varying float alpha;
      uniform float clock;
      void main(){
        float age=fract(clock*1.246+arc.z);
        vec3 p=position;
        p.xz+=vec2(cos(arc.x),sin(arc.x))*arc.y*sqrt(age);
        alpha=.47*(1.-age)*(position.y>4.?.54:1.);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
      fragmentShader: `varying float alpha;
    void main(){gl_FragColor=vec4(.64,.84,1.,alpha);}`,
    }),
  );
  rings.renderOrder = 5;
  scene.add(rings);
}
