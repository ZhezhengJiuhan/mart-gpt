import * as T from './engine.js';

const vertexShader = `
varying vec2 st;
void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}
`;
const diffuse = `
varying vec2 st;
uniform sampler2D src;
uniform vec2 stepUV;
uniform bool extract;
vec3 sampleGlow(vec2 p){
  vec3 c=texture2D(src,p).rgb;
  if(!extract)return c;
  float b=max(c.r,max(c.g,c.b));
  return smoothstep(.66,1.,b)*c*c;
}
void main(){
  vec3 c=sampleGlow(st)*.204164;
  for(int i=1;i<=4;i++){
    vec2 q=stepUV*float(i);
    c+=(sampleGlow(st+q)+sampleGlow(st-q))*.204164*exp(-.125*float(i*i));
  }
  gl_FragColor=vec4(c,1.);
}`;
const composite = `
varying vec2 st;
uniform sampler2D src,glow,wide,depth;
uniform vec2 px,range;
float z(vec2 q){
  float d=texture2D(depth,q).r;
  return range.x*range.y/(range.y-d*(range.y-range.x));
}
float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
void main(){
  vec4 sample0=texture2D(src,st);
  vec3 c=sample0.rgb;
  vec2 v=(st-.5)*vec2(1.,.96);
  float light=exp(-dot(v,v)*5.6);
  vec3 bg=mix(vec3(.026,.038,.11),vec3(.193,.269,.42),light);
  bg+=vec3(.043,.02,.052)*smoothstep(.41,.9,st.y);
  c+=bg*(1.-sample0.a);
  float center=z(st);
  if(center<range.y-.1){
    // Depth crease and local ambient occlusion in view-space units.
    float edge=0.,ao=0.;
    for(int i=0;i<4;i++){
      float a=float(i)*.7854;
      vec2 dir=vec2(cos(a),sin(a));
      float d1=z(st+dir*px*1.08),d2=z(st-dir*px*1.08);
      edge+=smoothstep(.004,.021,(d1+d2-2.*center)/center);
    }
    float spin=hash(gl_FragCoord.xy)*6.283;
    for(int i=0;i<12;i++){
      float a=float(i)*2.4+spin;
      float radius=(.038+.025*float(i));
      vec2 offset=vec2(cos(a),sin(a))*px*radius/(px.y*center*.498);
      float dz=center-z(st+offset);
      ao+=smoothstep(.01,.093,dz)*(1.-smoothstep(.16,.75,dz));
    }
    c*=1.-min(.39,ao*.047);
    c=mix(c,vec3(.029,.034,.098),min(.6,edge*.229));
  }
  vec3 halo=texture2D(glow,st).rgb;
  vec3 sky=texture2D(wide,st).rgb;
  c=pow(max(c,vec3(0.)),vec3(1.085,1.093,1.04));
  c+=(halo*vec3(.261,.168,.111)+sky*vec3(.401,.227,.147))*(1.-.84*c);
  c+=vec3(.016,.003,.011);
  c+=.018*(hash(gl_FragCoord.xy)-.5);
  gl_FragColor=vec4(c,1.);
}`;

// Draw the model once at full resolution. Both glow scales are separable,
// downsampled filters, and the ink pass reuses the model's depth buffer.
export function finishPass(renderer, camera) {
  const main = new T.WebGLRenderTarget(1, 1, {
    depthTexture: new T.DepthTexture(1, 1),
    samples: Math.min(4, renderer.capabilities.maxSamples),
  });
  const levels = Array.from({ length: 4 }, () => new T.WebGLRenderTarget(1, 1, { depthBuffer: false }));
  const scr = new T.Scene(),
    ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const geometry = new T.PlaneGeometry(2, 2);
  function material(fragmentShader, uniforms) {
    return new T.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms,
      depthTest: false,
      depthWrite: false,
    });
  }
  const blur = material(diffuse, {
    src: { value: null },
    stepUV: { value: new T.Vector2() },
    extract: { value: false },
  });
  const output = material(composite, {
    src: { value: main.texture },
    glow: { value: levels[1].texture },
    wide: { value: levels[3].texture },
    depth: { value: main.depthTexture },
    px: { value: new T.Vector2() },
    range: { value: new T.Vector2() },
  });
  const mesh = new T.Mesh(geometry, output);
  mesh.frustumCulled = false;
  scr.add(mesh);
  return {
    resize(w, h) {
      main.setSize(w, h);
      levels.forEach((target, i) => {
        const k = i < 2 ? 4 : 12;
        target.setSize(Math.max(1, Math.floor(w / k)), Math.max(1, Math.floor(h / k)));
      });
      output.uniforms.px.value.set(1 / w, 1 / h);
      output.uniforms.range.value.set(camera.near, camera.far);
    },
    render(scene) {
      renderer.setRenderTarget(main);
      renderer.render(scene, camera);
      mesh.material = blur;
      for (let i = 0; i < 4; i++) {
        const target = levels[i],
          u = blur.uniforms;
        u.src.value = i === 0 ? main.texture : levels[i - 1].texture;
        u.extract.value = i === 0;
        u.stepUV.value.set(i % 2 ? 0 : 1 / target.width, i % 2 ? 1 / target.height : 0);
        renderer.setRenderTarget(target);
        renderer.render(scr, ortho);
      }
      mesh.material = output;
      renderer.setRenderTarget(null);
      renderer.render(scr, ortho);
    },
  };
}
