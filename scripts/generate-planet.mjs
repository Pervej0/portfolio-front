/**
 * Generates the planet textures in public/universe from src/content/modules.json.
 * Run only when the landmass layout or look changes:  node scripts/generate-planet.mjs
 *
 * Output (equirectangular, same mapping as THREE.SphereGeometry and latLonToVector3):
 *   planet-color[-sm].webp   surface colour, sRGB
 *   planet-height[-sm].webp  relief, greyscale (ocean = 0)
 *   planet-clouds.webp       cloud density, greyscale
 *   planet-lights.webp       night-side settlements, greyscale
 *   sky.webp                 Milky Way background, sRGB
 *   planet-coast.webp        distance to the coast, greyscale: 0.5 is the shoreline, brighter is inland
 *   planet-modules.png       nearest module per pixel (lossless): mapIndex * 32 on land, + 16 on water
 */
import { mkdirSync, readFileSync } from "node:fs";
import sharp from "sharp";

const OUT = new URL("../public/universe/", import.meta.url);
const file = (name) => new URL(name, OUT).pathname.replace(/^\/([A-Za-z]:)/, "$1").replaceAll("%20", " ");
const modules = JSON.parse(readFileSync(new URL("../src/content/modules.json", import.meta.url), "utf8"));

// PLANET_WIDTH=4096 gives sharper files for rendering stills. The site uses 2048.
const WIDTH = Number(process.env.PLANET_WIDTH) || 2048;
const HEIGHT = WIDTH / 2;
const LAND_COVERAGE = 0.38;
const STRAIT = 0.1; // radians of open water kept between two landmasses
const RAD = Math.PI / 180;

/* ---------- deterministic random and gradient noise ---------- */
function randomFrom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const perm = new Uint8Array(512);
{
  const rand = randomFrom(20261225);
  const p = Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [p[i], p[j]] = [p[j], p[i]];
  }
  for (let i = 0; i < 512; i++) perm[i] = p[i & 255];
}
const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);
function grad(h, x, y, z) {
  h &= 15;
  const u = h < 8 ? x : y;
  const v = h < 4 ? y : h === 12 || h === 14 ? x : z;
  return (h & 1 ? -u : u) + (h & 2 ? -v : v);
}
function noise(x, y, z) {
  const fx = Math.floor(x), fy = Math.floor(y), fz = Math.floor(z);
  const X = fx & 255, Y = fy & 255, Z = fz & 255;
  x -= fx; y -= fy; z -= fz;
  const u = fade(x), v = fade(y), w = fade(z);
  const A = perm[X] + Y, AA = perm[A] + Z, AB = perm[A + 1] + Z;
  const B = perm[X + 1] + Y, BA = perm[B] + Z, BB = perm[B + 1] + Z;
  const l = (a, b, t) => a + t * (b - a);
  return l(
    l(l(grad(perm[AA], x, y, z), grad(perm[BA], x - 1, y, z), u), l(grad(perm[AB], x, y - 1, z), grad(perm[BB], x - 1, y - 1, z), u), v),
    l(l(grad(perm[AA + 1], x, y, z - 1), grad(perm[BA + 1], x - 1, y, z - 1), u), l(grad(perm[AB + 1], x, y - 1, z - 1), grad(perm[BB + 1], x - 1, y - 1, z - 1), u), v),
    w
  );
}
function fbm(x, y, z, octaves, gain = 0.5) {
  let sum = 0, amp = 0.5;
  for (let i = 0; i < octaves; i++) {
    sum += amp * noise(x, y, z);
    x = x * 2.03 + 17.1; y = y * 2.03 + 9.2; z = z * 2.03 + 31.7;
    amp *= gain;
  }
  return sum;
}
function ridged(x, y, z, octaves) {
  let sum = 0, amp = 0.5, prev = 1;
  for (let i = 0; i < octaves; i++) {
    let n = 1 - Math.abs(noise(x, y, z) * 1.6);
    n = Math.max(0, n) ** 2;
    sum += n * amp * prev;
    prev = n;
    x = x * 2.1 + 5.3; y = y * 2.1 + 11.9; z = z * 2.1 + 23.4;
    amp *= 0.5;
  }
  return sum;
}
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

/* ---------- landmass outlines ---------- */
function direction(lat, lon) {
  const phi = (90 - lat) * RAD, theta = (lon + 180) * RAD;
  return [-Math.sin(phi) * Math.cos(theta), Math.cos(phi), Math.sin(phi) * Math.sin(theta)];
}
// Each landmass is a few overlapping discs, so no outline reads as a circle.
const lands = modules.map((m) => {
  const rand = randomFrom(m.mapIndex * 7919);
  const radius = Math.acos(1 - 2 * LAND_COVERAGE * (m.landShare / 100));
  const turn = rand() * Math.PI * 2;
  const discs = [{ dir: direction(m.lat, m.lon), r: radius * 0.72 }];
  for (let i = 0; i < 4; i++) {
    const a = turn + (i * Math.PI) / 2 + (rand() - 0.5) * 0.9;
    const d = (radius / RAD) * (0.5 + rand() * 0.24);
    const lat = m.lat + Math.sin(a) * d;
    discs.push({ dir: direction(lat, m.lon + (Math.cos(a) * d) / Math.cos(lat * RAD)), r: radius * (0.34 + rand() * 0.22) });
  }
  return { ...m, discs, bias: 0 };
});

/** Positive on land. Returns [height field, index of the owning landmass]. */
function landField(x, y, z) {
  const wx = x + 0.2 * fbm(x * 1.9 + 3, y * 1.9, z * 1.9, 4);
  const wy = y + 0.2 * fbm(x * 1.9, y * 1.9 + 7, z * 1.9, 4);
  const wz = z + 0.2 * fbm(x * 1.9, y * 1.9, z * 1.9 + 13, 4);
  const len = Math.hypot(wx, wy, wz);
  let best = -9, second = -9, owner = 0;
  for (let i = 0; i < lands.length; i++) {
    let sum = 0;
    for (const { dir, r } of lands[i].discs) {
      const angle = Math.acos(clamp((wx * dir[0] + wy * dir[1] + wz * dir[2]) / len, -1, 1));
      sum += Math.exp((r - angle) * 14);
    }
    const inside = Math.log(sum) / 14 + lands[i].bias;
    if (inside > best) { second = best; best = inside; owner = i; } else if (inside > second) second = inside;
  }
  const coast = 0.3 * fbm(x * 3.1 + 40, y * 3.1, z * 3.1, 7, 0.56);
  return [best + coast - Math.max(0, second + STRAIT) * 1.3, owner];
}

// Adjust each landmass until its area matches its landShare.
for (let pass = 0; pass < 9; pass++) {
  const area = new Float64Array(lands.length);
  let total = 0;
  for (let j = 0; j < 128; j++) {
    const lat = 90 - ((j + 0.5) * 180) / 128, w = Math.cos(lat * RAD);
    for (let i = 0; i < 256; i++) {
      const [h, o] = landField(...direction(lat, ((i + 0.5) * 360) / 256 - 180));
      total += w;
      if (h > 0) area[o] += w;
    }
  }
  lands.forEach((l, i) => {
    const target = Math.sqrt((LAND_COVERAGE * l.landShare) / 100), actual = Math.sqrt(area[i] / total);
    l.bias += (target - actual) * 1.5;
    if (pass === 8) console.log(`${l.id.padEnd(11)} ${((area[i] / total / LAND_COVERAGE) * 100).toFixed(1)}% of land (target ${l.landShare}%)`);
  });
}

/* ---------- surface ---------- */
const C = {
  abyss: [5, 20, 46], ocean: [9, 42, 82], shelf: [26, 98, 128], shallows: [64, 146, 156],
  beach: [186, 168, 126], jungle: [34, 66, 34], forest: [52, 82, 44], grass: [104, 112, 62],
  dry: [142, 130, 90], desert: [176, 150, 112], tundra: [118, 112, 92], rock: [106, 92, 78], snow: [232, 238, 243],
};
const n = WIDTH * HEIGHT;
const color = Buffer.alloc(n * 3), height = Buffer.alloc(n), clouds = Buffer.alloc(n), lights = Buffer.alloc(n), ids = Buffer.alloc(n), coast = Buffer.alloc(n);
const lightRand = randomFrom(99);

for (let j = 0; j < HEIGHT; j++) {
  const lat = 90 - ((j + 0.5) * 180) / HEIGHT;
  for (let i = 0; i < WIDTH; i++) {
    const k = j * WIDTH + i;
    const [x, y, z] = direction(lat, ((i + 0.5) * 360) / WIDTH - 180);
    const [h, owner] = landField(x, y, z);
    ids[k] = lands[owner].mapIndex * 32 + (h > 0 ? 0 : 16);
    coast[k] = clamp(0.5 + h * 6) * 255;
    const detail = fbm(x * 9, y * 9, z * 9, 6);
    const fine = fbm(x * 34, y * 34, z * 34, 4);
    const ice = smooth(75, 81, Math.abs(lat) + detail * 16);
    let rgb, elevation = 0;

    if (h > 0) {
      const range = smooth(-0.12, 0.28, fbm(x * 2.3 + 60, y * 2.3, z * 2.3, 3));
      const ridge = ridged(x * 5.2, y * 5.2, z * 5.2, 7);
      // Bent by the detail noise, otherwise the ridges read as water ripples.
      const hills = ridged(x * 15 + detail * 2.6, y * 15 + fine * 1.4, z * 15 - detail * 2.2, 6);
      elevation = clamp(smooth(0, 0.16, h) * (0.1 + 0.16 * (detail + 0.5) + ridge * (0.12 + range * 0.95) + (hills - 0.3) * (0.07 + range * 0.16)));
      const a = Math.abs(lat + detail * 14);
      // Moist near the equator, dry around 25 degrees, temperate beyond.
      let moisture = 0.7 - 0.5 * Math.exp(-(((a - 25) / 11) ** 2)) + 1.15 * fbm(x * 2.6 + 90, y * 2.6, z * 2.6, 5) - h * 0.55;
      moisture = clamp(moisture + 0.12 * smooth(0.08, 0, h));
      const wet = a < 22 ? C.jungle : C.forest;
      rgb = moisture < 0.3 ? mix(C.desert, C.dry, moisture / 0.3)
        : moisture < 0.5 ? mix(C.dry, C.grass, (moisture - 0.3) / 0.2)
        : mix(C.grass, wet, clamp((moisture - 0.5) / 0.22));
      rgb = mix(rgb, C.tundra, smooth(50, 64, a) * 0.8);
      rgb = mix(rgb, C.rock, smooth(0.3, 0.6, elevation) * 0.85);
      rgb = mix(rgb, C.snow, smooth(0.8, 1.02, elevation + a * 0.003 + fine * 0.2));
      rgb = mix(C.beach, rgb, smooth(0, 0.012, h));
      const shade = 0.9 + fine * 0.34 + detail * 0.24 + (hills - 0.3) * 0.16;
      rgb = rgb.map((c) => c * shade);

      // Settlements: clustered, denser near coasts, none in snow or deep desert.
      const cluster = smooth(0.08, 0.34, fbm(x * 7 + 200, y * 7, z * 7, 4)) * smooth(0.3, 0.02, h) * (1 - ice);
      const speck = smooth(0.2, 0.5, noise(x * 95, y * 95, z * 95));
      lights[k] = clamp(cluster * (0.18 + speck * 1.1) * (moisture > 0.12 ? 1 : 0.3) * (0.75 + lightRand() * 0.5)) * 255;
    } else {
      const d = -h;
      rgb = mix(C.shallows, C.shelf, smooth(0, 0.018, d));
      rgb = mix(rgb, C.ocean, smooth(0.012, 0.085, d));
      rgb = mix(rgb, C.abyss, smooth(0.08, 0.42, d + detail * 0.16));
    }
    if (ice > 0) {
      rgb = mix(rgb, C.snow.map((c) => c * (0.96 + fine * 0.2)), ice);
      elevation = Math.max(elevation, ice * (0.12 + detail * 0.12));
    }
    for (let c = 0; c < 3; c++) color[k * 3 + c] = clamp(rgb[c], 0, 255);
    height[k] = elevation * 255;

    // Clouds: swirled bands with clear skies between them.
    const sx = x + 0.34 * fbm(x * 2.2, y * 3.4 + 5, z * 2.2, 4), sz = z + 0.34 * fbm(x * 2.2 + 8, y * 3.4, z * 2.2, 4);
    const sy = y + 0.16 * fbm(x * 3, y * 3, z * 3 + 4, 4);
    const band = 0.05 * Math.cos(lat * RAD * 6) + 0.07 * smooth(35, 60, Math.abs(lat));
    const c = fbm(sx * 3.1 + 120, sy * 5.6, sz * 3.1, 7, 0.56) + band;
    clouds[k] = smooth(0.06, 0.42, c) * 255;
  }
}

/* ---------- night sky: the Milky Way with dust lanes, latitudes -SKY_LAT to SKY_LAT only ---------- */
const SKY_W = 3072, SKY_LAT = 33.75, SKY_H = 576;
const sky = Buffer.alloc(SKY_W * SKY_H * 3);
for (let j = 0; j < SKY_H; j++) {
  const lat = SKY_LAT - ((j + 0.5) * 2 * SKY_LAT) / SKY_H;
  const edge = smooth(SKY_LAT, SKY_LAT * 0.6, Math.abs(lat));
  for (let i = 0; i < SKY_W; i++) {
    const [x, y, z] = direction(lat, ((i + 0.5) * 360) / SKY_W - 180);
    const off = y + 0.07 * fbm(x * 3 + 70, y * 3, z * 3, 5);
    const band = Math.exp(-((off / 0.13) ** 2));
    const gas = clamp(0.52 + 1.15 * fbm(x * 8 + 300, y * 12, z * 8, 8, 0.6));
    const lanes = ridged(x * 7 + 50, y * 15, z * 7, 7) * Math.exp(-(((off + 0.012) / 0.06) ** 2));
    const dust = smooth(0.2, 0.62, lanes + 0.3 * fbm(x * 22, y * 34, z * 22, 6));
    const warm = clamp(0.5 + 1.4 * fbm(x * 3 + 410, y * 3, z * 3, 3)) * band;
    const tone = mix([96, 124, 190], [214, 176, 150], warm);
    const glow = band * (0.25 + gas * gas * 1.25) * (1 - dust * 0.9) * edge;
    for (let c = 0; c < 3; c++) sky[(j * SKY_W + i) * 3 + c] = clamp(tone[c] * glow, 0, 255);
  }
}

mkdirSync(file(""), { recursive: true });
const gray = (data) => sharp(data, { raw: { width: WIDTH, height: HEIGHT, channels: 1 } });
const rgb = sharp(color, { raw: { width: WIDTH, height: HEIGHT, channels: 3 } });
await Promise.all([
  rgb.clone().webp({ quality: 80, effort: 6 }).toFile(file("planet-color.webp")),
  rgb.clone().resize(1024).webp({ quality: 78, effort: 6 }).toFile(file("planet-color-sm.webp")),
  gray(height).webp({ quality: 72, effort: 6 }).toFile(file("planet-height.webp")),
  gray(height).resize(1024).webp({ quality: 72, effort: 6 }).toFile(file("planet-height-sm.webp")),
  sharp(sky, { raw: { width: SKY_W, height: SKY_H, channels: 3 } }).webp({ quality: 80, effort: 6 }).toFile(file("sky.webp")),
  gray(clouds).resize(1024).webp({ quality: 66, effort: 6 }).toFile(file("planet-clouds.webp")),
  gray(lights).resize(1024).webp({ quality: 66, effort: 6 }).toFile(file("planet-lights.webp")),
  gray(coast).resize(1024).webp({ quality: 86, effort: 6 }).toFile(file("planet-coast.webp")),
  gray(ids).resize(1024, 512, { kernel: "nearest" }).toColourspace("b-w").png({ compressionLevel: 9 }).toFile(file("planet-modules.png")),
]);
console.log("Textures written to public/universe");
