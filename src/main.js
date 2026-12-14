import * as T from './engine.js';
import { scene, time, atlas, finish, half } from './model.js';
import { shop } from './shop.js';
import { pavement, street } from './water.js';

import { props } from './props.js';
import { streetFurniture } from './street.js';
import { garden } from './garden.js';
import { rain } from './weather.js';
import { finishPass } from './finish.js';
async function run() {
  const renderer = new T.WebGLRenderer({ antialias: false, alpha: true });
  renderer.setClearColor(0x000000, 0);
  document.body.appendChild(renderer.domElement);
  const camera = new T.PerspectiveCamera(28, 1, 0.16, 130);
  const controls = new T.OrbitControls(camera, renderer.domElement);
  const home = new T.Vector3(0, 1.33, 0);
  const view = new T.Vector3(0.66, 0.345, 0.751).normalize();
  controls.target.copy(home);
  controls.enableDamping = true;
  controls.dampingFactor = 0.115;
  controls.maxPolarAngle = half - 0.032;
  controls.minPolarAngle = 0.091;
  controls.minDistance = 4.5;
  controls.maxTargetRadius = 9;
  controls.zoomSpeed = 1.04;
  atlas.value = await new T.TextureLoader().loadAsync(
    typeof INLINE_ART === 'undefined' ? './art.png' : INLINE_ART,
  );
  atlas.value.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  pavement();
  shop();
  props();
  streetFurniture();
  garden();
  const groups = finish();
  rain();
  const road = street(renderer, camera, groups);
  const final = finishPass(renderer, camera);
  let distance = 0;
  function resize() {
    const w = Math.max(1, innerWidth),
      h = Math.max(1, innerHeight);
    const pixels = matchMedia('(pointer: coarse)').matches ? 1450000 : 3200000;
    const k = Math.min(devicePixelRatio, 2, Math.sqrt(pixels / (w * h)));
    renderer.setPixelRatio(k);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const next = Math.max(34.7, 48.9 / camera.aspect);
    controls.maxDistance = Math.max(72, next * 1.6);
    camera.far = controls.maxDistance + 42;
    camera.updateProjectionMatrix();
    if (distance)
      camera.position
        .sub(controls.target)
        .multiplyScalar(next / distance)
        .add(controls.target);
    else camera.position.copy(view).multiplyScalar(next).add(home);
    controls.target0.copy(home);
    controls.position0.copy(view).multiplyScalar(next).add(home);
    distance = next;
    controls.update();
    road.resize(renderer.domElement.width, renderer.domElement.height);
    final.resize(renderer.domElement.width, renderer.domElement.height);
  }
  resize();
  addEventListener('resize', resize);
  function reset() {
    controls.enableDamping = false;
    controls.update();
    controls.reset();
    controls.enableDamping = true;
  }
  const canvas = renderer.domElement;
  canvas.addEventListener('dblclick', reset);
  let tap = null,
    last = null;
  canvas.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch') tap = e.isPrimary ? e : null;
  });
  canvas.addEventListener('pointercancel', () => {
    tap = last = null;
  });
  canvas.addEventListener('pointerup', (e) => {
    const near = (prev) =>
      prev &&
      e.timeStamp - prev.timeStamp < 325 &&
      Math.hypot(e.clientX - prev.clientX, e.clientY - prev.clientY) < 20;
    if (e.pointerType !== 'touch') return;
    if (near(tap) && near(last)) {
      reset();
      last = null;
    } else last = near(tap) ? e : null;
    tap = null;
  });
  const clock = new T.Clock();
  function animate() {
    time.value += Math.min(0.12, clock.getDelta());
    const t = time.value;
    const f = Math.max(0, Math.min(1, (2.12 - Math.abs((t % 14) - 6)) / 0.98));
    const open = 0.89 * f * f * (3 - 2 * f);
    groups.doorR.position.x = groups.doorRPane.position.x = open;
    groups.doorL.position.x = groups.doorLPane.position.x = -open;
    controls.update();
    road.reflect(controls.target);
    final.render(scene);
    requestAnimationFrame(animate);
  }
  animate();
}
run();
