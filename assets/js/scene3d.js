import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';

/* ===== Reusable pre-allocated math objects (Zero-GC render loop) ===== */
const _vec3 = new THREE.Vector3();
const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();
const _box = new THREE.Box3();
const _center = new THREE.Vector3();

/* ===== Software WebGL Probe ===== */
const isSoftwareGl = (() => {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
})();

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let rectAreaInit = false;

/* ===== Dynamic Plan / Variant Finish System ===== */
const CATEGORY_DEFAULT_ACCENTS = {
  vpn: { body: 0x162447, trim: 0x38bdf8, accent: 0x3b82f6, metal: 0.85, rough: 0.22 },
  ai: { body: 0x1e1b4b, trim: 0xa78bfa, accent: 0x22d3ee, metal: 0.86, rough: 0.2 },
  telegram: { body: 0x132a46, trim: 0x38bdf8, accent: 0x2aabee, metal: 0.84, rough: 0.2 },
  stars: { body: 0x2a1f10, trim: 0xfbbf24, accent: 0xf59e0b, metal: 0.92, rough: 0.16 },
  apple: { body: 0x1e2538, trim: 0xcbd5e1, accent: 0x38bdf8, metal: 0.9, rough: 0.18 },
  steam: { body: 0x111e36, trim: 0x60a5fa, accent: 0x0ea5e9, metal: 0.88, rough: 0.22 },
};

const TIER_PALETTES = [
  { body: 0x162447, trim: 0x64748b, accent: 0x4f7cff, metal: 0.82, rough: 0.24 },
  { body: 0x132b4f, trim: 0x38bdf8, accent: 0x22d3ee, metal: 0.88, rough: 0.2 },
  { body: 0x241938, trim: 0xf59e0b, accent: 0xfbbf24, metal: 0.93, rough: 0.16 },
];

function getFinish(tierName, category, productObj) {
  const base = CATEGORY_DEFAULT_ACCENTS[category] || TIER_PALETTES[0];
  const colors = productObj?.colors;
  if (Array.isArray(colors) && tierName) {
    const idx = colors.indexOf(tierName);
    if (idx > 0) {
      return TIER_PALETTES[idx % TIER_PALETTES.length];
    }
  }
  if (/۱ ساله|سازمانی|۱۰۰۰۰|۵۰ دلاری|باندل|پکیج آی‌پی|۵ کاربره/.test(tierName || '')) {
    return TIER_PALETTES[2];
  }
  if (/۶ ماهه|پرو|۵۰۰ استارز|۵۰۰۰|۲۰ دلاری|ایمیل اختصاصی|۳ ماهه/.test(tierName || '')) {
    return TIER_PALETTES[1];
  }
  return base;
}

function safeRoundRect(ctx, x, y, w, h, r) {
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(x, y, w, h, r);
    return;
  }
  const rad = Math.min(r, w / 2, h / 2);
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
}

function roundedRectShape(w, h, r) {
  const s = new THREE.Shape();
  const hw = w / 2;
  const hh = h / 2;
  const rad = Math.min(r, hw, hh);
  s.moveTo(-hw + rad, -hh);
  s.lineTo(hw - rad, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + rad);
  s.lineTo(hw, hh - rad);
  s.quadraticCurveTo(hw, hh, hw - rad, hh);
  s.lineTo(-hw + rad, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - rad);
  s.lineTo(-hw, -hh + rad);
  s.quadraticCurveTo(-hw, -hh, -hw + rad, -hh);
  return s;
}

function createExtrudedRoundedBox(w, h, d, r = 0.08, bevel = 0.015) {
  const shape = roundedRectShape(w, h, r);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.01, d - bevel * 2),
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 4,
    curveSegments: 16,
  });
  geo.center();
  geo.computeVertexNormals();
  return geo;
}

/* ===== Procedural Digital Card / Telemetry Texture (sRGB + Anisotropy) ===== */
function makeDigitalCardTexture(category, titleText, subText, accentHex, maxAnisotropy) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;

  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, '#0a1020');
  grad.addColorStop(0.55, '#13203d');
  grad.addColorStop(1, '#080e1c');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Subtle circuit grid
  ctx.strokeStyle = 'rgba(255,255,255,0.05)';
  ctx.lineWidth = 1;
  for (let x = 32; x < W; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  for (let y = 32; y < H; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  // Accent top bar strip
  ctx.fillStyle = accentHex;
  ctx.fillRect(0, 0, W, 6);

  // Badge pill
  ctx.fillStyle = accentHex + '33';
  ctx.beginPath();
  safeRoundRect(ctx, 28, 28, 165, 36, 10);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 16px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(category.toUpperCase() + ' · OFFICIAL', 44, 52);

  // Main brand label
  ctx.fillStyle = '#f8fafc';
  ctx.font = '800 32px system-ui, sans-serif';
  ctx.fillText(titleText || 'TEKLAND DIGITAL', 28, 152);

  // Sub-label
  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 18px system-ui, sans-serif';
  ctx.fillText(subText || 'INSTANT DIGITAL DELIVERY', 28, 188);

  // Bottom bar
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.beginPath();
  safeRoundRect(ctx, 28, 232, W - 56, 56, 12);
  ctx.fill();

  ctx.fillStyle = '#22c55e';
  ctx.beginPath();
  ctx.arc(54, 260, 7, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '700 17px system-ui, sans-serif';
  ctx.fillText('VERIFIED · INSTANT ACTIVATION', 74, 266);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy || 4;
  return tex;
}

function makeContactShadowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(128, 128, 10, 128, 128, 124);
  g.addColorStop(0, 'rgba(0, 0, 0, 0.56)');
  g.addColorStop(0.5, 'rgba(0, 0, 0, 0.22)');
  g.addColorStop(1, 'rgba(0, 0, 0, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createMaterialSet(finish) {
  const primaryMetal = new THREE.MeshPhysicalMaterial({
    color: finish.body,
    metalness: finish.metal,
    roughness: finish.rough,
    clearcoat: 0.48,
    clearcoatRoughness: 0.16,
    anisotropy: 0.65,
  });

  const trimMetal = new THREE.MeshPhysicalMaterial({
    color: finish.trim,
    metalness: Math.min(0.95, finish.metal + 0.06),
    roughness: Math.max(0.14, finish.rough - 0.05),
    clearcoat: 0.6,
  });

  const matteDark = new THREE.MeshStandardMaterial({
    color: 0x101420,
    metalness: 0.32,
    roughness: 0.55,
  });

  const glass = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    metalness: 0.06,
    roughness: 0.08,
    clearcoat: 1.0,
    transparent: true,
    opacity: isSoftwareGl ? 0.25 : 0.28,
    ior: 1.52,
    depthWrite: false,
  });

  const accentEmissive = new THREE.MeshStandardMaterial({
    color: finish.accent,
    emissive: finish.accent,
    emissiveIntensity: 1.12,
    roughness: 0.22,
    metalness: 0.25,
  });

  const copper = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    metalness: 0.86,
    roughness: 0.22,
  });

  return { primaryMetal, trimMetal, matteDark, glass, accentEmissive, copper };
}

function tagExplode(obj, x, y, z) {
  obj.userData.basePos = obj.position.clone();
  obj.userData.explodeOffset = new THREE.Vector3(x, y, z);
  return obj;
}

/* ===== 6 Detailed Procedural 3D Models for Digital Subscriptions & Gift Cards ===== */

// 1. VPN Shield & Encrypted Tunnel (NordVPN / Windscribe)
function buildVpnModel(mats, product, maxAnisotropy) {
  const g = new THREE.Group();
  const accentHex = '#' + mats.accentEmissive.color.getHexString();

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.96, 0.14, 36), mats.matteDark);
  base.position.y = 0.08;
  base.receiveShadow = true;
  g.add(tagExplode(base, 0, -0.06, 0));

  // Armored VPN Shield
  const sh = new THREE.Shape();
  sh.moveTo(0, 0.95);
  sh.lineTo(0.76, 0.68);
  sh.quadraticCurveTo(0.76, -0.24, 0, -0.88);
  sh.quadraticCurveTo(-0.76, -0.24, -0.76, 0.68);
  sh.closePath();

  const shieldGeo = new THREE.ExtrudeGeometry(sh, {
    depth: 0.16,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.035,
    bevelSegments: 4,
  });
  shieldGeo.center();
  shieldGeo.computeVertexNormals();

  const shield = new THREE.Mesh(shieldGeo, mats.primaryMetal);
  shield.position.set(0, 1.18, -0.08);
  shield.castShadow = true;
  g.add(tagExplode(shield, 0, 0.12, -0.28));

  // Encrypted Core & Tunnel Rings
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.3, 0), mats.accentEmissive);
  core.position.set(0, 1.18, 0.12);
  g.add(tagExplode(core, 0, 0.16, 0.18));

  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.03, 16, 48), mats.trimMetal);
  ring1.position.set(0, 1.18, 0.15);
  g.add(tagExplode(ring1, 0, 0.16, 0.42));

  const tunnelRing = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.025, 12, 64), mats.copper);
  tunnelRing.rotation.x = Math.PI / 2 - 0.28;
  tunnelRing.position.set(0, 1.14, 0);
  g.add(tagExplode(tunnelRing, 0, 0.34, 0));

  // Floating Label Badge Plate
  const tex = makeDigitalCardTexture('VPN', product?.brand || 'NORDVPN / WINDSCRIBE', 'ENCRYPTED HIGH-SPEED TUNNEL', accentHex, maxAnisotropy);
  const badge = new THREE.Mesh(
    new THREE.PlaneGeometry(1.18, 0.72),
    new THREE.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.35, roughness: 0.2 }),
  );
  badge.position.set(0.42, 0.62, 0.48);
  badge.rotation.y = -0.22;
  g.add(tagExplode(badge, 0.32, -0.04, 0.54));

  return g;
}

// 2. AI Subscription Neural Core (ChatGPT Plus / Claude / Midjourney)
function buildAiModel(mats, product, maxAnisotropy) {
  const g = new THREE.Group();
  const accentHex = '#' + mats.accentEmissive.color.getHexString();

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.94, 0.14, 32), mats.matteDark);
  base.position.y = 0.08;
  g.add(tagExplode(base, 0, -0.06, 0));

  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 0), mats.accentEmissive);
  core.position.y = 1.24;
  core.castShadow = true;
  g.add(tagExplode(core, 0, 0.24, 0));

  const shell = new THREE.Mesh(new THREE.IcosahedronGeometry(0.56, 1), mats.glass);
  shell.position.y = 1.24;
  shell.renderOrder = 2;
  g.add(tagExplode(shell, 0, 0.24, 0));

  [
    [0.5, 0.2, 0],
    [-0.5, 0.8, 0.4],
    [1.1, -0.4, 0.8],
  ].forEach(([rx, ry, rz], idx) => {
    const r = new THREE.Mesh(
      new THREE.TorusGeometry(0.84 + idx * 0.11, 0.025, 14, 60),
      idx === 1 ? mats.copper : mats.trimMetal,
    );
    r.position.y = 1.24;
    r.rotation.set(rx, ry, rz);
    g.add(tagExplode(r, 0, 0.2 + idx * 0.12, 0));
  });

  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2;
    const node = new THREE.Mesh(new THREE.SphereGeometry(0.09, 20, 20), mats.primaryMetal);
    const nx = Math.cos(ang) * 0.95;
    const nz = Math.sin(ang) * 0.95;
    const ny = 1.24 + (i % 2 === 0 ? 0.22 : -0.22);
    node.position.set(nx, ny, nz);
    node.castShadow = true;
    g.add(tagExplode(node, nx * 0.45, i % 2 === 0 ? 0.25 : -0.15, nz * 0.45));
  }

  const tex = makeDigitalCardTexture('AI PRO', product?.brand || 'CHATGPT / CLAUDE', 'OFFICIAL PRIVATE SUBSCRIPTION', accentHex, maxAnisotropy);
  const card = new THREE.Mesh(
    new THREE.PlaneGeometry(1.1, 0.68),
    new THREE.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.35 }),
  );
  card.position.set(-0.48, 0.56, 0.55);
  card.rotation.y = 0.24;
  g.add(tagExplode(card, -0.35, -0.05, 0.52));

  return g;
}

// 3. Telegram Premium Paper-Plane & Emblem Sculpture
function buildTelegramModel(mats) {
  const g = new THREE.Group();

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.92, 0.14, 36), mats.matteDark);
  base.position.y = 0.08;
  g.add(tagExplode(base, 0, -0.06, 0));

  // Swept Paper-Plane Wing Extrusion
  const planeShape = new THREE.Shape();
  planeShape.moveTo(0, 0.86);
  planeShape.lineTo(0.84, -0.58);
  planeShape.lineTo(0.16, -0.34);
  planeShape.lineTo(0, -0.68);
  planeShape.lineTo(-0.16, -0.34);
  planeShape.lineTo(-0.84, -0.58);
  planeShape.closePath();

  const planeGeo = new THREE.ExtrudeGeometry(planeShape, {
    depth: 0.12,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.025,
    bevelSegments: 4,
  });
  planeGeo.center();
  planeGeo.computeVertexNormals();

  const plane = new THREE.Mesh(planeGeo, mats.primaryMetal);
  plane.position.set(0, 1.24, 0);
  plane.rotation.set(-0.35, 0.18, -0.22);
  plane.castShadow = true;
  g.add(tagExplode(plane, 0, 0.22, 0.25));

  // Glowing Inner Fold Fuselage
  const keel = new THREE.Mesh(createExtrudedRoundedBox(0.14, 1.18, 0.24, 0.04, 0.01), mats.accentEmissive);
  keel.position.set(0, 1.2, -0.04);
  keel.rotation.set(-0.35, 0.18, -0.22);
  g.add(tagExplode(keel, 0, 0.18, -0.2));

  // Premium Halo Rings
  const halo1 = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.028, 14, 64), mats.trimMetal);
  halo1.rotation.set(Math.PI / 2 - 0.38, 0.2, 0);
  halo1.position.y = 1.18;
  g.add(tagExplode(halo1, 0, 0.36, 0));

  const halo2 = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.022, 12, 48), mats.copper);
  halo2.rotation.set(0.55, -0.45, 0.3);
  halo2.position.y = 1.22;
  g.add(tagExplode(halo2, 0, -0.15, 0));

  return g;
}

// 4. Telegram Stars 3D Crystal Star Monument
function buildStarsModel(mats) {
  const g = new THREE.Group();

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.94, 0.14, 36), mats.matteDark);
  base.position.y = 0.08;
  g.add(tagExplode(base, 0, -0.06, 0));

  // 5-Pointed Extruded Star
  const star = new THREE.Shape();
  const outer = 0.86;
  const inner = 0.4;
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const x = Math.cos(a) * r;
    const y = -Math.sin(a) * r;
    if (i === 0) star.moveTo(x, y);
    else star.lineTo(x, y);
  }
  star.closePath();

  const starGeo = new THREE.ExtrudeGeometry(star, {
    depth: 0.2,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.05,
    bevelSegments: 5,
  });
  starGeo.center();
  starGeo.computeVertexNormals();

  const mainStar = new THREE.Mesh(starGeo, mats.trimMetal);
  mainStar.position.set(0, 1.22, 0);
  mainStar.castShadow = true;
  g.add(tagExplode(mainStar, 0, 0.2, 0.15));

  const innerCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), mats.accentEmissive);
  innerCore.position.set(0, 1.22, 0.18);
  g.add(tagExplode(innerCore, 0, 0.22, 0.42));

  // Orbiting Mini Star Gems
  for (let i = 0; i < 5; i++) {
    const ang = (i / 5) * Math.PI * 2;
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), mats.accentEmissive);
    const gx = Math.cos(ang) * 1.05;
    const gz = Math.sin(ang) * 1.05;
    const gy = 1.22 + (i % 2 === 0 ? 0.24 : -0.18);
    gem.position.set(gx, gy, gz);
    g.add(tagExplode(gem, gx * 0.42, 0.16, gz * 0.42));
  }

  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.022, 12, 64), mats.copper);
  ring.rotation.x = Math.PI / 2 - 0.24;
  ring.position.y = 1.15;
  g.add(tagExplode(ring, 0, 0.35, 0));

  return g;
}

// 5. Verified Apple ID Smart Digital Pass Card
function buildAppleIdModel(mats, product, maxAnisotropy) {
  const g = new THREE.Group();
  const accentHex = '#' + mats.accentEmissive.color.getHexString();

  const dock = new THREE.Mesh(createExtrudedRoundedBox(1.5, 0.14, 0.88, 0.12, 0.02), mats.matteDark);
  dock.position.y = 0.08;
  g.add(tagExplode(dock, 0, -0.06, 0));

  // Precision Metallic ID Card
  const cardBody = new THREE.Mesh(createExtrudedRoundedBox(1.88, 1.18, 0.09, 0.14, 0.015), mats.primaryMetal);
  cardBody.position.set(0, 1.1, 0);
  cardBody.rotation.y = -0.12;
  cardBody.castShadow = true;
  g.add(tagExplode(cardBody, 0, 0.15, -0.16));

  const tex = makeDigitalCardTexture('APPLE ID', product?.en || 'VERIFIED US APPLE ID', 'TAX-FREE USA · FULL ACCESS', accentHex, maxAnisotropy);
  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(1.74, 1.04),
    new THREE.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.42, roughness: 0.16 }),
  );
  face.position.set(0, 1.1, 0.052);
  face.rotation.y = -0.12;
  g.add(tagExplode(face, 0, 0.15, 0.18));

  // Biometric Concentric Ring Overlay
  const bioRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.025, 14, 48), mats.accentEmissive);
  bioRing.position.set(0.65, 1.48, 0.24);
  bioRing.rotation.y = -0.12;
  g.add(tagExplode(bioRing, 0.25, 0.28, 0.45));

  // Glass Security Layer
  const glass = new THREE.Mesh(createExtrudedRoundedBox(1.62, 0.92, 0.025, 0.1, 0.005), mats.glass);
  glass.position.set(0.08, 1.12, 0.2);
  glass.rotation.y = -0.12;
  glass.renderOrder = 2;
  g.add(tagExplode(glass, 0.12, 0.22, 0.42));

  return g;
}

// 6. Steam Wallet Gift Card Sculpture
function buildSteamModel(mats, product, maxAnisotropy) {
  const g = new THREE.Group();
  const accentHex = '#' + mats.accentEmissive.color.getHexString();

  const pedestal = new THREE.Mesh(createExtrudedRoundedBox(1.76, 0.14, 1.1, 0.12, 0.02), mats.matteDark);
  pedestal.position.y = 0.08;
  g.add(tagExplode(pedestal, 0, -0.06, 0));

  // Anodized Gift Card Chassis
  const card = new THREE.Mesh(createExtrudedRoundedBox(2.04, 1.28, 0.1, 0.12, 0.018), mats.primaryMetal);
  card.position.set(0, 1.12, 0);
  card.castShadow = true;
  g.add(tagExplode(card, 0, 0.14, -0.18));

  const tex = makeDigitalCardTexture('STEAM', product?.en || 'STEAM WALLET CARD', 'INSTANT DIGITAL CODE · GLOBAL / US', accentHex, maxAnisotropy);
  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(1.9, 1.14),
    new THREE.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.44, roughness: 0.15 }),
  );
  face.position.set(0, 1.12, 0.056);
  g.add(tagExplode(face, 0, 0.14, 0.16));

  // Embossed Steam Mechanical Piston Emblem
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.04, 16, 36), mats.trimMetal);
  wheel.position.set(0.68, 1.38, 0.24);
  g.add(tagExplode(wheel, 0.28, 0.25, 0.42));

  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 20), mats.accentEmissive);
  hub.rotation.x = Math.PI / 2;
  hub.position.set(0.68, 1.38, 0.24);
  g.add(tagExplode(hub, 0.28, 0.25, 0.48));

  const rod = new THREE.Mesh(createExtrudedRoundedBox(0.56, 0.08, 0.05, 0.03, 0.008), mats.copper);
  rod.position.set(0.42, 1.24, 0.26);
  rod.rotation.z = 0.45;
  g.add(tagExplode(rod, 0.18, 0.18, 0.45));

  return g;
}

function buildServiceModel(category, tierName, maxAnisotropy, product) {
  const finish = getFinish(tierName, category, product);
  const mats = createMaterialSet(finish);
  let model;
  if (category === 'vpn') model = buildVpnModel(mats, product, maxAnisotropy);
  else if (category === 'ai') model = buildAiModel(mats, product, maxAnisotropy);
  else if (category === 'telegram') model = buildTelegramModel(mats);
  else if (category === 'stars') model = buildStarsModel(mats);
  else if (category === 'apple') model = buildAppleIdModel(mats, product, maxAnisotropy);
  else model = buildSteamModel(mats, product, maxAnisotropy);

  model.userData.mats = mats;
  return model;
}

/* ===== Main Studio Viewport Controller ===== */
export function createProductStudio(container, options = {}) {
  if (!container) return null;

  try {
    const testCanvas = document.createElement('canvas');
    const testGl = testCanvas.getContext('webgl2') || testCanvas.getContext('webgl');
    if (!testGl) return null;
  } catch {
    return null;
  }

  const state = {
    category: options.category || 'vpn',
    color: options.color || '۱ ماهه اختصاصی',
    product: options.product || null,
    explode: 0,
    explodeTarget: 0,
    autoRotate: options.autoRotate !== false && !prefersReducedMotion(),
    disposed: false,
    camAnim: null,
    renderBusy: false,
    renderDirty: false,
    frameId: 0,
  };

  const scene = new THREE.Scene();

  const width = Math.max(container.clientWidth || 420, 240);
  const height = Math.max(container.clientHeight || 360, 240);
  const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 60);
  camera.position.set(2.35, 1.85, 3.65);

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height, false);
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.className = 'studio-canvas';
  renderer.domElement.setAttribute('aria-label', 'نمای سه‌بعدی تعاملی سرویس');

  container.innerHTML = '';
  container.appendChild(renderer.domElement);

  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  pmremGenerator.dispose();

  const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x161b2e, 0.85);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfff4e6, 2.1);
  keyLight.position.set(4.5, 6.5, 4.2);
  if (!isSoftwareGl) {
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 18;
    keyLight.shadow.camera.left = -3.2;
    keyLight.shadow.camera.right = 3.2;
    keyLight.shadow.camera.top = 3.2;
    keyLight.shadow.camera.bottom = -3.2;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
  }
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x93c5fd, 1.35);
  rimLight.position.set(-4.0, 3.8, -4.6);
  scene.add(rimLight);

  if (!isSoftwareGl) {
    if (!rectAreaInit) {
      RectAreaLightUniformsLib.init();
      rectAreaInit = true;
    }
    const softbox1 = new THREE.RectAreaLight(0xe0e7ff, 3.2, 4, 2.5);
    softbox1.position.set(-3.2, 2.8, 3.0);
    softbox1.lookAt(0, 1.0, 0);
    scene.add(softbox1);

    const softbox2 = new THREE.RectAreaLight(0xffffff, 2.4, 3.5, 2.0);
    softbox2.position.set(3.4, 2.2, -2.2);
    softbox2.lookAt(0, 1.0, 0);
    scene.add(softbox2);
  }

  const stageGroup = new THREE.Group();
  const shadowTex = makeContactShadowTexture();
  const contactShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 3.2),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.72 }),
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.004;
  stageGroup.add(contactShadow);

  const plinthMat = new THREE.MeshStandardMaterial({
    color: 0x161b2a,
    metalness: 0.6,
    roughness: 0.42,
  });
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.54, 0.08, 48), plinthMat);
  plinth.position.y = -0.04;
  plinth.receiveShadow = true;
  stageGroup.add(plinth);

  const plinthRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.42, 0.012, 12, 64),
    new THREE.MeshStandardMaterial({
      color: 0x4f7cff,
      emissive: 0x4f7cff,
      emissiveIntensity: 0.65,
      roughness: 0.3,
    }),
  );
  plinthRing.rotation.x = Math.PI / 2;
  plinthRing.position.y = 0.002;
  stageGroup.add(plinthRing);
  scene.add(stageGroup);

  function syncThemeColors() {
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    plinthMat.color.setHex(isLight ? 0xe6eaf5 : 0x141928);
    contactShadow.material.opacity = isLight ? 0.36 : 0.72;
  }
  syncThemeColors();

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.06;
  controls.enablePan = false;
  controls.minDistance = 2.0;
  controls.maxDistance = 7.2;
  controls.minPolarAngle = 0.2;
  controls.maxPolarAngle = Math.PI / 2 + 0.08;
  controls.target.set(0, 1.0, 0);
  controls.autoRotate = state.autoRotate && !isSoftwareGl;
  controls.autoRotateSpeed = 1.65;

  controls.addEventListener('start', () => {
    state.camAnim = null;
  });

  const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy() || 4);
  let productGroup = null;

  function disposeGroup(group) {
    if (!group) return;
    group.traverse((child) => {
      if (child.isMesh) {
        child.geometry?.dispose();
        const mats = Array.isArray(child.material) ? child.material : [child.material];
        mats.forEach((m) => {
          if (!m) return;
          m.map?.dispose();
          m.emissiveMap?.dispose();
          m.dispose();
        });
      }
    });
  }

  function frameModel(group) {
    _box.setFromObject(group);
    _box.getCenter(_center);
    const size = _box.getSize(_vec3);
    const maxDim = Math.max(size.x, size.y, size.z, 1.2);
    controls.target.set(0, Math.max(0.6, _center.y), 0);
    const dist = maxDim * 1.85;
    camera.position.set(dist * 0.62, Math.max(0.95, _center.y + dist * 0.36), dist * 0.85);
    controls.update();
  }

  function loadProduct(category, tierName, productObj) {
    state.category = category || state.category;
    state.color = tierName || state.color;
    state.product = productObj !== undefined ? productObj : state.product;
    state.explode = 0;
    state.explodeTarget = 0;

    if (productGroup) {
      scene.remove(productGroup);
      disposeGroup(productGroup);
    }
    productGroup = buildServiceModel(state.category, state.color, maxAnisotropy, state.product);
    scene.add(productGroup);
    frameModel(productGroup);

    if (!isSoftwareGl) {
      try {
        renderer.compile(scene, camera);
      } catch {
        // Safe ignore
      }
    }
    requestRender();
  }

  function setColor(tierName) {
    state.color = tierName;
    if (!productGroup?.userData?.mats) return;
    const f = getFinish(tierName, state.category, state.product);
    const mats = productGroup.userData.mats;
    mats.primaryMetal.color.setHex(f.body);
    mats.primaryMetal.metalness = f.metal;
    mats.primaryMetal.roughness = f.rough;
    mats.trimMetal.color.setHex(f.trim);
    mats.accentEmissive.color.setHex(f.accent);
    mats.accentEmissive.emissive.setHex(f.accent);
    requestRender();
  }

  function setExplode(amount) {
    state.explodeTarget = THREE.MathUtils.clamp(Number(amount) || 0, 0, 1);
    requestRender();
  }

  function setAutoRotate(enabled) {
    state.autoRotate = !!enabled && !prefersReducedMotion();
    controls.autoRotate = state.autoRotate && !isSoftwareGl;
    requestRender();
  }

  function setCameraPreset(preset) {
    const t = controls.target;
    const cy = t.y || 1.0;
    if (preset === 'front') _targetPos.set(0, cy + 0.15, 3.6);
    else if (preset === 'side') _targetPos.set(3.6, cy + 0.25, 0.2);
    else if (preset === 'top') _targetPos.set(0.15, cy + 3.4, 1.35);
    else _targetPos.set(2.35, cy + 0.78, 3.25);

    _targetLook.copy(t);
    state.camAnim = { active: true };
    requestRender();
  }

  let lastTime = performance.now();

  function afterDraw(cb) {
    try {
      const gl = renderer.getContext();
      if (!gl || typeof gl.fenceSync !== 'function') {
        state.frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (state.disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const st = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (st === gl.UNSIGNALED) {
          state.frameId = window.setTimeout(poll, 6);
        } else {
          if (sync) gl.deleteSync(sync);
          state.frameId = window.setTimeout(cb, 80);
        }
      };
      state.frameId = window.setTimeout(poll, 6);
    } catch {
      state.frameId = window.setTimeout(cb, 80);
    }
  }

  function stepScene(now) {
    const delta = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;
    let needsMore = false;

    if (Math.abs(state.explode - state.explodeTarget) > 0.002) {
      state.explode = THREE.MathUtils.damp(state.explode, state.explodeTarget, 7.5, delta);
      needsMore = true;
    } else {
      state.explode = state.explodeTarget;
    }

    if (productGroup) {
      productGroup.traverse((child) => {
        if (child.userData.basePos && child.userData.explodeOffset) {
          child.position.copy(child.userData.basePos).addScaledVector(child.userData.explodeOffset, state.explode);
        }
      });
    }

    if (state.camAnim?.active) {
      camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetPos.x, 6.5, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetPos.y, 6.5, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetPos.z, 6.5, delta);
      if (camera.position.distanceTo(_targetPos) < 0.015) {
        camera.position.copy(_targetPos);
        state.camAnim = null;
      } else {
        needsMore = true;
      }
    }

    const moved = controls.update();
    if (moved || (state.autoRotate && !isSoftwareGl)) {
      needsMore = true;
    }

    return needsMore;
  }

  function requestRender() {
    if (state.disposed) return;
    if (state.renderBusy) {
      state.renderDirty = true;
      return;
    }
    state.renderBusy = true;
    state.frameId = window.requestAnimationFrame((now) => {
      if (state.disposed) return;
      state.renderDirty = false;
      const keepGoing = stepScene(now);
      renderer.render(scene, camera);

      const done = () => {
        state.renderBusy = false;
        if (!state.disposed && (state.renderDirty || keepGoing)) {
          requestRender();
        }
      };
      if (isSoftwareGl) afterDraw(done);
      else done();
    });
  }

  controls.addEventListener('change', requestRender);

  const ro = new ResizeObserver(() => {
    if (state.disposed) return;
    const w = Math.max(container.clientWidth, 200);
    const h = Math.max(container.clientHeight, 200);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    requestRender();
  });
  ro.observe(container);

  const themeObs = new MutationObserver(() => {
    syncThemeColors();
    requestRender();
  });
  themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  renderer.domElement.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    window.cancelAnimationFrame(state.frameId);
    window.clearTimeout(state.frameId);
    state.renderBusy = false;
  });
  renderer.domElement.addEventListener('webglcontextrestored', () => {
    requestRender();
  });

  loadProduct(state.category, state.color, state.product);

  return {
    loadProduct,
    setColor,
    setExplode,
    setAutoRotate,
    setCameraPreset,
    requestRender,
    destroy() {
      state.disposed = true;
      window.cancelAnimationFrame(state.frameId);
      window.clearTimeout(state.frameId);
      ro.disconnect();
      themeObs.disconnect();
      controls.dispose();
      disposeGroup(productGroup);
      disposeGroup(stageGroup);
      envTex?.dispose();
      shadowTex?.dispose();
      renderer.dispose();
    },
  };
}

window.Tekland3D = { createProductStudio, isSoftwareGl };
document.dispatchEvent(new CustomEvent('tekland3d:ready'));
