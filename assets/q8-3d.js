// Figure-8 in real 3D (WebGL). Progressive enhancement: the SVG version stays
// in place and is only hidden once this scene has started. Visitors who ask
// for reduced motion, or whose browser has no WebGL, keep the SVG.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const host = document.querySelector('.q8');
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (host && !reduce && getComputedStyle(host).display !== 'none' && hasWebGL()) start(host);

function hasWebGL() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); }
  catch (e) { return false; }
}

function start(host) {
  const BLUE = 0x2899f5, GREEN = 0x6ccb5f, CYAN = 0x3fd0ff, LIME = 0xc6e85a;

  // ---------- stage ----------
  const stage = document.createElement('div');
  stage.className = 'q8-3d';
  const svg = host.querySelector('.q8-svg');
  host.insertBefore(stage, svg);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.95;
  renderer.setClearColor(0x000000, 0);
  stage.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 2, 0.1, 100);
  const camBase = new THREE.Vector3(0, 6.9, 10.6);
  const look = new THREE.Vector3(0, -0.2, 0.25);

  scene.add(new THREE.HemisphereLight(0x9fc8ff, 0x0b0d12, 0.35));
  const key = new THREE.DirectionalLight(0xffffff, 1.1); key.position.set(-4, 9, 6); scene.add(key);
  const rim = new THREE.DirectionalLight(0x6ccb5f, 0.6); rim.position.set(6, 3, -6); scene.add(rim);
  const rim2 = new THREE.DirectionalLight(0x2899f5, 0.7); rim2.position.set(-7, 3, -5); scene.add(rim2);

  // ---------- floor: soft glow, rings and contact shadows ----------
  const glowTex = radialTexture([[0, 'rgba(40,153,245,0.34)'], [0.45, 'rgba(40,153,245,0.08)'], [1, 'rgba(40,153,245,0)']]);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(16, 9), new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -0.66; scene.add(floor);
  [2.2, 3.6, 5.0, 6.4].forEach((r, i) => {
    const ring = new THREE.Mesh(new THREE.RingGeometry(r, r + 0.012, 160),
      new THREE.MeshBasicMaterial({ color: BLUE, transparent: true, opacity: 0.16 - i * 0.03, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2; ring.scale.set(1, 0.62, 1); ring.position.y = -0.65; scene.add(ring);
  });
  const shadowTex = radialTexture([[0, 'rgba(0,0,0,0.75)'], [1, 'rgba(0,0,0,0)']]);
  function contactShadow(x, z, s) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.position.set(x, -0.64, z); scene.add(m); return m;
  }

  // ---------- the two loops ----------
  const RX = 2.5, RZ = 1.75;
  const leftAt = (t) => { const a = -t * Math.PI * 2; return new THREE.Vector3(-RX + RX * Math.cos(a), 0, RZ * Math.sin(a)); };
  const rightAt = (t) => { const a = t * Math.PI * 2; return new THREE.Vector3(RX - RX * Math.cos(a), 0, -RZ * Math.sin(a)); };
  // a gentle lift so the loops cross over each other at the centre
  const lift = (fn, s) => (t) => { const p = fn(t); p.y = s * 0.28 * Math.sin(t * Math.PI * 2); return p; };
  const L = lift(leftAt, 1), R = lift(rightAt, -1);

  function curve(fn, t0, t1, n = 240) {
    const pts = []; for (let i = 0; i <= n; i++) pts.push(fn(t0 + (t1 - t0) * i / n));
    return new THREE.CatmullRomCurve3(pts);
  }
  function tube(fn, t0, t1, color, opacity, radius) {
    const mat = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.35, roughness: 0.35, metalness: 0.1, transparent: true, opacity });
    const m = new THREE.Mesh(new THREE.TubeGeometry(curve(fn, t0, t1), 260, radius, 16, false), mat);
    scene.add(m); return m;
  }
  tube(L, 0, 0.5, BLUE, 0.55, 0.075); tube(L, 0.5, 1, CYAN, 0.75, 0.085);
  tube(R, 0, 0.5, GREEN, 0.55, 0.075); tube(R, 0.5, 1, LIME, 0.75, 0.085);

  // ---------- nodes: glossy spheres with a glowing equator ----------
  const sphereGeo = new THREE.SphereGeometry(0.6, 64, 48);
  const glass = new THREE.MeshPhysicalMaterial({ color: 0x141922, roughness: 0.18, metalness: 0.25, clearcoat: 1, clearcoatRoughness: 0.4, sheen: 0.15, sheenColor: new THREE.Color(0x4aa9f7) });
  const NODES = [
    { fn: L, t: 0.25, color: BLUE, title: 'Change one thing', sub: 'prompt, tool, knowledge' },
    { fn: L, t: 0.5, color: BLUE, title: 'Rerun the evals' },
    { fn: L, t: 0.75, color: CYAN, title: 'Validate', sub: 'apply only if it passes' },
    { fn: R, t: 0.25, color: GREEN, title: 'Ship', sub: 'a person approves' },
    { fn: R, t: 0.5, color: GREEN, title: 'Analyze real conversations and traces' },
    { fn: R, t: 0.75, color: LIME, title: 'Turn findings into tests' },
  ];
  const labels = document.createElement('div'); labels.className = 'q8-3d__labels'; stage.appendChild(labels);
  const nodes = NODES.map((n, i) => {
    const p = n.fn(n.t);
    const g = new THREE.Group(); g.position.copy(p); scene.add(g);
    g.add(new THREE.Mesh(sphereGeo, glass));
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.63, 0.032, 16, 120),
      new THREE.MeshStandardMaterial({ color: n.color, emissive: n.color, emissiveIntensity: 1.6 }));
    ring.rotation.x = Math.PI / 2; g.add(ring);
    const shadow = contactShadow(p.x, p.z, 2.0);
    const el = document.createElement('div'); el.className = 'q8-3d__label';
    el.innerHTML = '<b>' + n.title + '</b>' + (n.sub ? '<span>' + n.sub + '</span>' : '');
    labels.appendChild(el);
    return { g, base: p.clone(), el, shadow, phase: i * 1.1, ring };
  });

  // ---------- core: "Your evals" ----------
  const core = new THREE.Group(); scene.add(core);
  core.add(new THREE.Mesh(new THREE.SphereGeometry(1.0, 64, 48),
    new THREE.MeshPhysicalMaterial({ color: 0x0d1118, roughness: 0.12, metalness: 0.3, clearcoat: 1, clearcoatRoughness: 0.35 })));
  const half = (color, start) => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.075, 20, 120, Math.PI),
      new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 1.8 }));
    m.rotation.x = Math.PI / 2; m.rotation.z = start; core.add(m);
  };
  half(BLUE, Math.PI / 2); half(GREEN, -Math.PI / 2);
  const orbit = new THREE.Mesh(new THREE.TorusGeometry(1.32, 0.012, 8, 200),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35 }));
  orbit.rotation.set(Math.PI / 2.6, 0.3, 0); core.add(orbit);
  const orbit2 = orbit.clone(); orbit2.material = orbit.material.clone(); orbit2.material.opacity = 0.2;
  orbit2.rotation.set(Math.PI / 1.8, -0.5, 0); core.add(orbit2);
  const pulse = new THREE.Mesh(new THREE.RingGeometry(1.0, 1.04, 160),
    new THREE.MeshBasicMaterial({ color: 0x4aa9f7, transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false }));
  pulse.rotation.x = -Math.PI / 2; pulse.position.y = -0.62; scene.add(pulse);
  const corePl = new THREE.PointLight(0x4aa9f7, 1.5, 4); corePl.position.set(0, 1.4, 0.6); scene.add(corePl);
  contactShadow(0, 0, 3.0);
  const coreEl = document.createElement('div'); coreEl.className = 'q8-3d__label q8-3d__label--core';
  coreEl.innerHTML = '<b>Your evals</b><span>the tests every change must pass</span>';
  labels.appendChild(coreEl);

  // ---------- lights with comet trails ----------
  const TRAIL = 14, PERIOD = 7;
  const dotGeo = new THREE.SphereGeometry(1, 16, 12);
  const glowSprite = radialTexture([[0, 'rgba(255,255,255,1)'], [0.25, 'rgba(255,255,255,0.45)'], [1, 'rgba(255,255,255,0)']]);
  const comets = [];
  [[L, BLUE, CYAN], [R, GREEN, LIME]].forEach(([fn, c1, c2]) => {
    for (let k = 0; k < 3; k++) {
      const parts = [];
      for (let j = 0; j < TRAIL; j++) {
        const m = new THREE.Mesh(dotGeo, new THREE.MeshBasicMaterial({ color: j === 0 ? 0xffffff : c1, transparent: true, opacity: 1 - j / TRAIL }));
        const s = j === 0 ? 0.075 : 0.06 * (1 - j / TRAIL) + 0.01; m.scale.setScalar(s); scene.add(m); parts.push(m);
      }
      const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowSprite, color: c1, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
      halo.scale.setScalar(0.7); scene.add(halo);
      comets.push({ fn, c1: new THREE.Color(c1), c2: new THREE.Color(c2), offset: k / 3, parts, halo });
    }
  });

  // ---------- post: bloom ----------
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.55, 0.4, 0.55);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  // ---------- size, pointer, visibility ----------
  let W = 1, H = 1;
  function resize() {
    W = stage.clientWidth; H = Math.round(W * 0.5);
    stage.style.height = H + 'px';
    renderer.setSize(W, H, false); composer.setSize(W, H);
    camera.aspect = W / H; camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(stage); resize();

  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  host.addEventListener('pointermove', (e) => {
    const r = stage.getBoundingClientRect();
    pointer.tx = (e.clientX - r.left) / r.width - 0.5; pointer.ty = (e.clientY - r.top) / r.height - 0.5;
  });
  host.addEventListener('pointerleave', () => { pointer.tx = 0; pointer.ty = 0; });

  let visible = true;
  new IntersectionObserver((es) => { visible = es[0].isIntersecting; }).observe(stage);

  host.classList.add('q8--3d');

  // ---------- frame ----------
  const v = new THREE.Vector3(), clock = new THREE.Clock();
  function placeLabel(el, pos) {
    v.copy(pos).project(camera);
    el.style.transform = 'translate(-50%,-50%) translate(' + ((v.x + 1) / 2 * W).toFixed(1) + 'px,' + ((1 - v.y) / 2 * H).toFixed(1) + 'px)';
  }
  function frame() {
    requestAnimationFrame(frame);
    if (!visible) return;
    const t = clock.getElapsedTime();
    pointer.x += (pointer.tx - pointer.x) * 0.05; pointer.y += (pointer.ty - pointer.y) * 0.05;
    camera.position.set(camBase.x + Math.sin(t * 0.18) * 0.6 + pointer.x * 3.2, camBase.y - pointer.y * 2.2, camBase.z);
    camera.lookAt(look);

    nodes.forEach((n) => {
      const bob = Math.sin(t * 1.1 + n.phase) * 0.07;
      n.g.position.y = n.base.y + 0.12 + bob;
      n.shadow.scale.setScalar(1 - bob * 1.5);
      n.ring.material.emissiveIntensity = 1.4 + Math.sin(t * 2 + n.phase) * 0.25;
      placeLabel(n.el, n.g.position);
    });
    core.position.y = 0.15 + Math.sin(t * 0.9) * 0.05;
    orbit.rotation.z = t * 0.35; orbit2.rotation.z = -t * 0.22;
    const pp = (t % 3.5) / 3.5; pulse.scale.setScalar(1 + pp * 1.4); pulse.material.opacity = 0.55 * (1 - pp);
    placeLabel(coreEl, core.position);

    comets.forEach((c) => {
      const head = ((t / PERIOD) + c.offset) % 1;
      const col = head < 0.5 ? c.c1 : c.c2;
      c.parts.forEach((m, j) => {
        const tt = (head - j * 0.006 + 1) % 1;
        m.position.copy(c.fn(tt)); m.position.y += 0.02;
        if (j > 0) m.material.color.copy(tt < 0.5 ? c.c1 : c.c2);
      });
      c.halo.position.copy(c.parts[0].position); c.halo.material.color.copy(col);
    });
    composer.render();
  }
  frame();
}

function radialTexture(stops) {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d'); const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  stops.forEach(([o, col]) => gr.addColorStop(o, col));
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
