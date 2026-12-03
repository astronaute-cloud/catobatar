import * as THREE from "three";
import { catobatarUri, EXPRESSIONS } from "../src/index";

const WORDS = [
  "mochi", "tofu", "biscuit", "nala", "simba", "luna", "pixel", "noisette", "caramel", "praline",
  "minou", "félix", "ginger", "pepper", "sushi", "miso", "olive", "gribouille", "plume", "réglisse",
  "chaussette", "moustache", "pompon", "câlin", "gaufre", "cookie", "boba", "kiwi", "nugget", "loki",
  "yuki", "hana", "momo", "pudding", "crêpe", "frimousse", "zéphyr", "comète", "neko", "tigrou",
  "filou", "patou", "ronron", "bulle", "galette", "pistache",
];

interface Floater {
  sprite: THREE.Sprite;
  name: string;
  base: THREE.Vector3;
  speed: number;
  phase: number;
  scale: number;
  hover: number;
}

let themeHook: (dark: boolean) => void = () => {};
/** Retints fog and sparkles for the light/dark theme. */
export function setSceneTheme(dark: boolean): void {
  themeHook(dark);
}

/**
 * Landing background: cat avatars floating in 3D, slow upward drift,
 * pointer parallax, hover to grow, click to pick (onPick).
 */
export function startScene(canvas: HTMLCanvasElement, onPick: (name: string) => void): void {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: "low-power" });
  const small = innerWidth < 760;
  renderer.setPixelRatio(small ? 1 : Math.min(devicePixelRatio, 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xfff6ea, 26, 62);
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 200);
  camera.position.set(0, 0, 30);

  // --- floating cats ---
  const loader = new THREE.TextureLoader();
  const floaters: Floater[] = [];
  const H = 46; // vertical wrap span
  (small ? WORDS.slice(0, 22) : WORDS).forEach((name, i) => {
    const expression = EXPRESSIONS[i % 5 === 0 ? (i / 5) % EXPRESSIONS.length : 0];
    const tex = loader.load(catobatarUri(name, { size: 256, background: "circle", expression }));
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
    // golden-angle spiral spread → even distribution without randomness
    const a = i * 2.39996;
    const radius = 9 + ((i * 7) % 19);
    const base = new THREE.Vector3(Math.cos(a) * radius * 1.5, ((i * 13) % H) - H / 2, Math.sin(a) * radius - 20);
    const scale = 2.6 + ((i * 5) % 9) * 0.36;
    sprite.scale.setScalar(scale);
    sprite.userData.index = floaters.length;
    scene.add(sprite);
    floaters.push({ sprite, name, base, speed: 0.5 + ((i * 3) % 7) * 0.12, phase: a, scale, hover: 0 });
  });

  // --- pastel sparkle field ---
  const STARS = 500;
  const pos = new Float32Array(STARS * 3);
  const col = new Float32Array(STARS * 3);
  const palette = [0xff6f91, 0x8a6cf0, 0x5aa9e6, 0xffc145, 0x4cc9a0].map((c) => new THREE.Color(c));
  for (let i = 0; i < STARS; i++) {
    const r = (k: number) => {
      const x = Math.sin(i * k) * 43758.5453;
      return (x - Math.floor(x)) * 2 - 1; // deterministic pseudo-random in [-1, 1)
    };
    pos.set([r(12.9898) * 60, r(78.233) * 36, r(39.425) * 30 - 10], i * 3);
    const c = palette[i % palette.length];
    col.set([c.r, c.g, c.b], i * 3);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  starGeo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const stars = new THREE.Points(
    starGeo,
    new THREE.PointsMaterial({ size: 0.28, vertexColors: true, transparent: true, opacity: 0.7, depthWrite: false }),
  );
  scene.add(stars);

  themeHook = (dark) => {
    (scene.fog as THREE.Fog).color.set(dark ? 0x120e1c : 0xfff6ea);
    const m = stars.material as THREE.PointsMaterial;
    m.opacity = dark ? 0.9 : 0.7;
    m.size = dark ? 0.22 : 0.28;
  };

  // --- interaction ---
  const pointer = new THREE.Vector2(0, 0);
  const target = new THREE.Vector2(0, 0);
  const ray = new THREE.Raycaster();
  let hovered: Floater | null = null;
  let moved = false;

  const toNdc = (e: MouseEvent) => {
    pointer.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  };
  addEventListener("pointermove", (e) => {
    toNdc(e);
    target.copy(pointer);
    moved = true;
  });
  const pickAt = (): Floater | null => {
    ray.setFromCamera(pointer, camera);
    const hit = ray.intersectObjects(floaters.map((f) => f.sprite))[0];
    return hit ? floaters[hit.object.userData.index] : null;
  };
  canvas.addEventListener("click", (e) => {
    toNdc(e);
    const f = pickAt();
    if (f) {
      f.hover = 1.6;
      onPick(f.name);
    }
  });

  const resize = () => {
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
  };
  addEventListener("resize", resize);
  resize();

  // --- loop ---
  // Past the hero the scene freezes: no WebGL work and no repaint while the page scrolls.
  const clock = new THREE.Clock();
  let opacity = -1;
  let frozen = false;
  let time = 0;
  const tick = () => {
    requestAnimationFrame(tick);
    // the floating cats belong to the hero: they fade out as it scrolls away
    const past = scrollY > innerHeight * 0.95;
    const o = past ? 0 : Math.round(Math.max(0, 1 - (scrollY / innerHeight) * 1.1) * 50) / 50;
    if (o !== opacity) {
      opacity = o;
      canvas.style.opacity = String(o);
      canvas.style.visibility = o === 0 ? "hidden" : "visible";
    }
    if (past) {
      if (!frozen) clock.stop();
      frozen = true;
      return;
    }
    if (frozen) {
      frozen = false;
      clock.start();
    }
    const dt = Math.min(clock.getDelta(), 0.05) * (reduced ? 0.15 : 1);
    time += dt;
    const t = time;

    // parallax: camera follows the pointer, and sinks with scroll
    camera.position.x += (target.x * 4 - camera.position.x) * 0.04;
    camera.position.y += (target.y * 2.5 - scrollY * 0.012 - camera.position.y) * 0.06;
    camera.lookAt(0, -scrollY * 0.012, 0);

    if (moved) {
      moved = false;
      const h = pickAt();
      if (h !== hovered) canvas.style.cursor = h ? "pointer" : "";
      hovered = h;
    }

    for (const f of floaters) {
      f.base.y += f.speed * dt;
      if (f.base.y > H / 2) f.base.y -= H;
      const s = f.sprite;
      s.position.set(
        f.base.x + Math.sin(t * 0.6 + f.phase) * 1.2,
        f.base.y + Math.sin(t * 1.1 + f.phase) * 0.6,
        f.base.z + Math.cos(t * 0.5 + f.phase) * 1.5,
      );
      (s.material as THREE.SpriteMaterial).rotation = Math.sin(t * 0.8 + f.phase) * 0.18;
      f.hover += ((f === hovered ? 1.35 : 1) - f.hover) * 0.1; // click pops it to 1.6, then it eases back
      s.scale.setScalar(f.scale * f.hover);
    }
    stars.rotation.y = t * 0.02;
    stars.rotation.x = Math.sin(t * 0.1) * 0.05;

    renderer.render(scene, camera);
  };
  requestAnimationFrame(tick);
}
