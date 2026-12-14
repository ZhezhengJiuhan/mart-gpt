import { at, box, cyl, rod, ball, shade, pi, rand, pick } from './model.js';

const leaf = [0x176463, 0x1c7774, 0x28696b, 0x346c5a, 0x488754, 0x4b9867];
function bush(x, y, z, r, flowers) {
  ball(x, y, z, r, r * 0.704, r, 0x124854);
  for (let j = 0; j < 19; j++) {
    const a = j * 2.4,
      h = rand(),
      k = r * Math.sqrt(1 - h * h);
    const dx = Math.cos(a) * k,
      dz = Math.sin(a) * k;
    at(
      x + dx * 0.92,
      y + h * r * 0.595,
      z + dz * 0.92,
      -a,
      () => {
        ball(0, 0, 0, r * 0.451, r * 0.23, r * 0.344, pick(leaf));
      },
      0,
      rand() * 0.8,
    );
    if (flowers && j % 4 === 0) {
      const col = pick([0x888beb, 0xb187db, 0x758cec, 0x599ee3, 0xcb91c2]);
      for (let s = 0; s < 7; s++) {
        const t = s * 2.41;
        ball(
          x + dx + Math.cos(t) * 0.063,
          y + h * r * 0.65 + 0.095 + rand() * 0.071,
          z + dz + Math.sin(t) * 0.062,
          0.063,
          0.061,
          0.063,
          col,
          6,
        );
      }
    }
  }
}
function pot(x, z, r) {
  shade(x, 0.251, z, 2.98 * r, 2.542 * r);
  cyl(x, 0.241 + r * 0.591, z, r * 0.681, r * 1.163, 0xaf6548, 0, 10, r * 0.911);
  cyl(x, 0.241 + r * 1.032, z, r * 0.978, r * 0.267, 0xcd8063, 0, 10);
  bush(x, 0.241 + r * 1.368, z, r * 0.943, true);
}
function tree(x, z, height, r) {
  const bark = 0x443649;
  shade(x, 0.25, z, r * 3.78, r * 3.3);
  cyl(x, height * 0.396, z, 0.152, height * 0.78, bark, 0, 8, 0.089);
  for (let i = 0; i < 8; i++) {
    const d = i * 2.4,
      dx = Math.sin(d) * r * 0.586,
      dz = Math.cos(d) * r * 0.586;
    const a = height * (0.68 + i * 0.041);
    rod([x, a * 0.704, z], [x + dx, a, z + dz], 0.061, bark);
    bush(x + dx, a, z + dz, r * (0.484 + rand() * 0.249), false);
  }
  bush(x, height * 1.079, z, r * 0.608, false);
}
export function garden() {
  // Narrow stone fence follows both back edges of the alley.
  for (let i = 0; i < 12; i++) {
    for (let j = 0; j < 4; j++) {
      box(-7.903, 0.371 + 0.246 * j, -7.51 + i * 0.716, 0.176, 0.239, 0.709, 0x525d79);
      if (i < 11) box(-7.382 + i * 0.974, 0.371 + 0.246 * j, -7.877, 0.966, 0.239, 0.226, 0x606e86);
    }
    box(-7.862, 1.312, -7.51 + i * 0.716, 0.261, 0.135, 0.714, 0x727f92);
    if (i < 11) box(-7.382 + i * 0.974, 1.312, -7.867, 0.971, 0.125, 0.26, 0x7789a5);
  }
  tree(-6.831, -2.023, 3.747, 0.803);
  tree(-6.796, -4.716, 2.923, 0.801);
  tree(2.146, -6.942, 3.513, 0.767);
  for (let i = 0; i < 8; i++) bush(-7.421, 0.556, -5.951 + i * 0.746, 0.401, i % 2 === 0);
  for (let i = 0; i < 5; i++) bush(-6.883 + i * 0.621, 0.565, -7.31, 0.398, false);
  pot(-6.592, 1.573, 0.358);
  pot(-6.872, 2.107, 0.232);
  pot(-1.863, 1.5, 0.265);
  pot(2.222, 1.498, 0.338);
  pot(2.76, 1.415, 0.245);
  pot(3.096, -5.525, 0.268);
  pot(-3.826, -6.651, 0.309);
  pot(-4.576, -6.671, 0.235);
}
