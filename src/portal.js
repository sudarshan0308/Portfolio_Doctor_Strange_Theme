/* ============================================================================
 *  PROCEDURAL ELDRITCH PORTAL — Three.js scene, shaders, camera journey
 *
 *  Everything is generated in code: no textures, no .glb, no images.
 *  World layout along -Z (the camera flies toward -Z):
 *    Portal plane Z = 0        — the golden mandala (static, rotating rings)
 *    Warp tunnel Z = 0 … -170  — golden particle streaks (speed-lines in the plunge)
 *    Cosmic gallery Z = -170 … -320 — dust, orbital rings, starfield, mini exit ring at -305
 * ========================================================================== */

import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

/* Scroll-progress boundaries shared with the HUD */
export const STAGES = {
  spellEnd: 0.2,      // Stage 1 → Stage 2
  universeStart: 0.4, // Stage 2 → Stage 3
  universeEnd: 0.9,   // Stage 3 → Stage 4
};

const PALETTE = {
  void: 0x030305,
  gold: 0xffb300,
  amber: 0xff6d00,
  core: 0xfff4d2,
};

/* ============================================================================
 *  MATH HELPERS
 * ========================================================================== */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smoothstep = (a, b, v) => {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
const easeInCubic = (t) => t * t * t;
const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);



/* ============================================================================
 *  GEOMETRY BUILDERS
 * ========================================================================== */

/** Circle sampled in 2D, returned as an array of THREE.Vector2 */
function circlePoints(radius, segments, phase = 0) {
  const pts = [];
  for (let i = 0; i < segments; i++) {
    const a = (i / segments) * Math.PI * 2 + phase;
    pts.push(new THREE.Vector2(Math.cos(a) * radius, Math.sin(a) * radius));
  }
  return pts;
}

/** Straight rune glyphs made of short strokes; returns a flat array of [x0,y0,x1,y1] line pairs */
function makeRuneStrokes(count, inner, outer, seed = 1) {
  const lines = [];
  let s = seed * 9301 + 49297;
  const rnd = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const cx = Math.cos(a);
    const cy = Math.sin(a);
    const tx = -cy;
    const ty = cx;
    const rMid = (inner + outer) * 0.5;
    const h = (outer - inner) * 0.42;
    const w = (outer - inner) * 0.24;
    const px = cx * rMid;
    const py = cy * rMid;
    const style = Math.floor(rnd() * 4);
    const segs = [];
    if (style === 0) {
      segs.push([-w, -h, w, h], [w, -h, -w, h]);
    } else if (style === 1) {
      segs.push([0, -h, 0, h], [-w, h * 0.35, 0, -h], [w, h * 0.35, 0, -h]);
    } else if (style === 2) {
      segs.push([-w, -h, 0, h], [0, h, w, -h], [-w * 0.6, 0, w * 0.6, 0]);
    } else {
      segs.push([-w, -h, w, -h], [-w, -h, -w, h], [-w, h, w, h], [w, -h, w, h]);
    }
    for (const [ax, ay, bx, by] of segs) {
      const x0 = px + tx * ax + cx * ay;
      const y0 = py + ty * ax + cy * ay;
      const x1 = px + tx * bx + cx * by;
      const y1 = py + ty * bx + cy * by;
      lines.push([x0, y0, x1, y1]);
    }
  }
  return lines;
}

/** Build a LineSegments geometry from an array of [x0,y0,x1,y1] pairs */
function strokesToGeometry(strokes, z = 0) {
  const positions = new Float32Array(strokes.length * 6);
  strokes.forEach(([x0, y0, x1, y1], i) => {
    positions.set([x0, y0, z, x1, y1, z], i * 6);
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  return geo;
}

function circleGeometry(radius, segments = 256) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute(
    'position',
    new THREE.BufferAttribute(
      new Float32Array(circlePoints(radius, segments).flatMap((p) => [p.x, p.y, 0])),
      3
    )
  );
  return geo;
}

function polylineGeometry(points) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute(
    'position',
    new THREE.BufferAttribute(new Float32Array(points.flatMap((p) => [p.x, p.y, 0])), 3)
  );
  return geo;
}

/* ============================================================================
 *  CORE GLOW SPRITE (canvas radial gradient — generated in code, zero assets)
 * ========================================================================== */
function makeGlowTexture(size = 256) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.16, 'rgba(255,244,210,0.95)');
  g.addColorStop(0.34, 'rgba(255,179,0,0.55)');
  g.addColorStop(0.6, 'rgba(255,109,0,0.18)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/* ============================================================================
 *  PARTICLES — Points with additive blending + procedural circular falloff
 * ========================================================================== */
function makePointsMaterial({ size = 1, opacity = 1 } = {}) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uSize: { value: size },
      uOpacity: { value: opacity },
      uPixelRatio: { value: 1 },
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      attribute float aSize;
      attribute vec3 aColor;
      varying vec3 vColor;
      varying float vFade;
      uniform float uSize;
      uniform float uPixelRatio;
      void main() {
        vColor = aColor;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        float dist = -mv.z;
        /* perspective size attenuation, capped so near particles never
           balloon into screen-filling blobs */
        float sizeAtten = clamp(110.0 / max(dist, 1.0), 0.0, 14.0);
        gl_PointSize = aSize * uSize * uPixelRatio * sizeAtten;
        /* fade particles as they approach the lens and far away */
        float nearFade = clamp((dist - 1.5) / 5.0, 0.0, 1.0);
        float farFade = clamp(1.0 - (dist - 260.0) / 120.0, 0.0, 1.0);
        vFade = nearFade * farFade;
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vColor;
      varying float vFade;
      uniform float uOpacity;
      void main() {
        vec2 uv = gl_PointCoord - 0.5;
        float d = length(uv);
        if (d > 0.5) discard;
        float core = smoothstep(0.5, 0.0, d);
        float a = pow(core, 2.6) * uOpacity * vFade;
        gl_FragColor = vec4(vColor * (0.85 + core * 0.6), a);
      }
    `,
  });
}

/* ============================================================================
 *  WARP STREAKS — camera-facing speed lines during the portal plunge
 * ========================================================================== */
function buildWarpStreaks(count, tunnelLength) {
  const positions = new Float32Array(count * 2 * 3);
  const colors = new Float32Array(count * 2 * 3);
  const meta = new Float32Array(count * 3); // angle, radius, base z
  const c1 = new THREE.Color(PALETTE.core);
  const c2 = new THREE.Color(PALETTE.gold);
  const c3 = new THREE.Color(PALETTE.amber);

  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const radius = 1.6 + Math.pow(Math.random(), 0.7) * 13;
    const z = -Math.random() * tunnelLength;
    meta[i * 3] = angle;
    meta[i * 3 + 1] = radius;
    meta[i * 3 + 2] = z;

    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    positions.set([x, y, z, x, y, z], i * 6);

    const mix = Math.random();
    const col = mix < 0.5 ? c1.clone().lerp(c2, Math.random()) : c2.clone().lerp(c3, Math.random());
    colors.set([col.r, col.g, col.b, col.r, col.g, col.b], i * 6);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const mat = new THREE.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const lines = new THREE.LineSegments(geo, mat);
  lines.frustumCulled = false;
  return { lines, geo, mat, meta, count, tunnelLength };
}

/** Recompute streak vertices relative to the current scroll progress.
 *  Uses a normalized travel distance (0..1) so it works at any tunnel length. */
function updateWarpStreaks(warp, travel, stretch, opacity) {
  const pos = warp.geo.attributes.position.array;
  const L = warp.tunnelLength;
  for (let i = 0; i < warp.count; i++) {
    const angle = warp.meta[i * 3];
    const radius = warp.meta[i * 3 + 1];
    const baseZ = warp.meta[i * 3 + 2];

    /* Advance the streak toward the camera by travel * L; wrap seamlessly */
    let z = baseZ + travel * L;
    z = -(((-z % L) + L) % L); // wrap into [-L, 0)

    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    const len = stretch * (1 + radius * 0.06);

    pos[i * 6] = x;
    pos[i * 6 + 1] = y;
    pos[i * 6 + 2] = z;
    pos[i * 6 + 3] = x;
    pos[i * 6 + 4] = y;
    pos[i * 6 + 5] = z + len;
  }
  warp.geo.attributes.position.needsUpdate = true;
  warp.mat.opacity = opacity;
}

/* ============================================================================
 *  MAIN SCENE BUILDER
 * ========================================================================== */
export function buildPortalScene(canvas, options = {}) {
  const { isMobile = false, prefersReduced = false } = options;

  /* ---------- Renderer ---------- */
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
    stencil: false,
  });
  renderer.setClearColor(PALETTE.void, 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  /* Shared DPR cap: mobile / reduced-motion renders at 1.25x, desktop at 1.5x.
     Used by the renderer, the composer AND resize() so they never disagree. */
  const dprCap = isMobile || prefersReduced ? 1.25 : 1.5;
  const getDpr = () => Math.min(window.devicePixelRatio || 1, dprCap);
  renderer.setPixelRatio(getDpr());

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(PALETTE.void, 0.0028);

  const camera = new THREE.PerspectiveCamera(54, 1, 0.1, 700);
  camera.position.set(0, 0, 16);

  /* ---------- Layout constants ---------- */
  const TUNNEL_LENGTH = 170;
  const UNIVERSE_Z = -TUNNEL_LENGTH;       // where the gallery starts (camera target)
  const GALLERY_LENGTH = 150;              // depth of the gallery
  const GALLERY_END_Z = UNIVERSE_Z - GALLERY_LENGTH;
  const CONTENT_STOPS = 4;                 // about, skills, experience, projects
  const EXIT_RING_Z = GALLERY_END_Z - 12;
  const FOG_DENSITY_START = 0.0028;
  const FOG_DENSITY_GALLERY = 0.0036;

  /* ---------- Group: PORTAL (all rings rotate around world Z) ---------- */
  const portalGroup = new THREE.Group();
  portalGroup.position.z = 0;
  scene.add(portalGroup);

  const additive = (color, opacity = 1, linewidth = 1) =>
    new THREE.LineBasicMaterial({
      color,
      transparent: true,
      opacity,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      linewidth,
    });

  /* Each "layer" = Group of lines we can spin + scale independently */
  const layers = [];
  const registerLayer = (root, dir, speed, role) => {
    layers.push({ root, dir, speed, role });
    portalGroup.add(root);
  };

  /* --- Layer A: outer gate rings --- */
  {
    const root = new THREE.Group();
    const specs = [
      [8.4, 1, 0.95],   // radius, opacity (outer gate)
      [8.75, 0.6, 1],
      [9.35, 0.35, 1],
      [4.1, 0.95, 1],
      [3.75, 0.55, 1],
    ];
    specs.forEach(([r, op]) => {
      const line = new THREE.LineLoop(circleGeometry(r, r > 5 ? 320 : 220), additive(PALETTE.gold, op));
      root.add(line);
    });
    /* Dotted rune outer ring (small dashes) */
    const dashPts = [];
    const dashCount = isMobile ? 120 : 180;
    for (let i = 0; i < dashCount; i++) {
      const a = (i / dashCount) * Math.PI * 2;
      const r0 = 7.45;
      const r1 = 7.78;
      dashPts.push(new THREE.Vector2(Math.cos(a) * r0, Math.sin(a) * r0));
      dashPts.push(new THREE.Vector2(Math.cos(a) * r1, Math.sin(a) * r1));
    }
    const dashGeo = new THREE.BufferGeometry();
    dashGeo.setAttribute(
      'position',
      new THREE.BufferAttribute(new Float32Array(dashPts.flatMap((p) => [p.x, p.y, 0])), 3)
    );
    root.add(new THREE.LineSegments(dashGeo, additive(PALETTE.amber, 0.7)));
    registerLayer(root, 1, 0.045, 'outer');
  }

  /* --- Layer B: rune glyph ring (counter-rotating) --- */
  {
    const root = new THREE.Group();
    const runeCount = isMobile ? 32 : 48;
    const strokes = makeRuneStrokes(runeCount, 6.35, 6.95, 7);
    root.add(new THREE.LineSegments(strokesToGeometry(strokes), additive(PALETTE.gold, 0.85)));
    root.add(new THREE.LineLoop(circleGeometry(6.2, 200), additive(PALETTE.amber, 0.45)));
    registerLayer(root, -1, 0.07, 'runes');
  }

  /* --- Layer C: sacred geometry — two interlocked squares (octagram) --- */
  {
    const root = new THREE.Group();
    const sq = (radius, rot, op) => {
      const pts = [];
      for (let i = 0; i < 4; i++) {
        const a = rot + (i / 4) * Math.PI * 2 + Math.PI / 4;
        pts.push(new THREE.Vector2(Math.cos(a) * radius, Math.sin(a) * radius));
      }
      pts.push(pts[0].clone());
      return new THREE.Line(polylineGeometry(pts), additive(PALETTE.gold, op));
    };
    root.add(sq(5.9, 0, 0.8), sq(5.9, Math.PI / 4, 0.8));
    /* Inner rotated square + star lines */
    root.add(sq(4.25, Math.PI / 8, 0.5));
    registerLayer(root, 1, 0.09, 'geometry');
  }

  /* --- Layer D: inner star ring --- */
  {
    const root = new THREE.Group();
    const verts = [];
    const starN = 8;
    const rOuter = 3.45;
    const rInner = 1.55;
    for (let i = 0; i < starN * 2; i++) {
      const r = i % 2 === 0 ? rOuter : rInner;
      const a = (i / (starN * 2)) * Math.PI * 2 + Math.PI / 2;
      verts.push(new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r));
    }
    verts.push(verts[0].clone());
    root.add(new THREE.Line(polylineGeometry(verts), additive(PALETTE.gold, 0.9)));
    /* Cross connections for the mandala look */
    for (let i = 0; i < starN; i++) {
      const a = (i / starN) * Math.PI * 2 + Math.PI / 2;
      const seg = [
        new THREE.Vector2(Math.cos(a) * rInner, Math.sin(a) * rInner),
        new THREE.Vector2(Math.cos(a + Math.PI) * rInner, Math.sin(a + Math.PI) * rInner),
      ];
      root.add(new THREE.Line(polylineGeometry(seg, false), additive(PALETTE.amber, 0.35)));
    }
    registerLayer(root, -1, 0.13, 'star');
  }

  /* --- Layer E: inner sigil ring (faster counter-spin) --- */
  {
    const root = new THREE.Group();
    root.add(new THREE.LineLoop(circleGeometry(1.5, 128), additive(PALETTE.core, 0.9)));
    root.add(new THREE.LineLoop(circleGeometry(1.05, 96), additive(PALETTE.gold, 0.6)));
    const tri = (r, rot, op) => {
      const pts = [];
      for (let i = 0; i < 3; i++) {
        const a = rot + (i / 3) * Math.PI * 2 - Math.PI / 2;
        pts.push(new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r));
      }
      pts.push(pts[0].clone());
      return new THREE.Line(polylineGeometry(pts), additive(PALETTE.gold, op));
    };
    root.add(tri(1.38, 0, 0.75), tri(1.38, Math.PI, 0.75));
    registerLayer(root, 1, 0.2, 'sigil');
  }

  /* --- Layer F: counter-spinning dotted arcs between gates --- */
  {
    const root = new THREE.Group();
    const arcPts = [];
    const segs = isMobile ? 60 : 90;
    const arcCount = 8;
    const rArc = 5.25;
    for (let k = 0; k < arcCount; k++) {
      const a0 = (k / arcCount) * Math.PI * 2;
      const span = (Math.PI * 2) / arcCount * 0.55;
      for (let i = 0; i < segs; i++) {
        const t = i / segs;
        const a = a0 + t * span;
        const r = rArc + Math.sin(t * Math.PI) * 0.22;
        arcPts.push(new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r));
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(arcPts.flatMap((p) => [p.x, p.y, 0])), 3));
    root.add(new THREE.Line(geo, additive(PALETTE.gold, 0.55)));
    registerLayer(root, -1, 0.11, 'arcs');
  }

  /* --- Core glow (always faces camera) --- */
  const glowTex = makeGlowTexture(isMobile ? 128 : 256);
  const coreMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0xffc95e,
    transparent: true,
    opacity: 0.0, // driven by scroll
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    depthTest: true,
  });
  const coreGlow = new THREE.Sprite(coreMat);
  coreGlow.scale.setScalar(7.5);
  coreGlow.position.z = 0.12;
  portalGroup.add(coreGlow);

  /* Soft secondary halo */
  const haloMat = coreMat.clone();
  haloMat.opacity = 0;
  const haloGlow = new THREE.Sprite(haloMat);
  haloGlow.scale.setScalar(13);
  haloGlow.position.z = -0.1;
  portalGroup.add(haloGlow);

  /* --- Portal embers orbiting in the portal plane --- */
  const emberCount = isMobile ? 900 : 2200;
  const emberGeo = new THREE.BufferGeometry();
  {
    const pos = new Float32Array(emberCount * 3);
    const col = new Float32Array(emberCount * 3);
    const size = new Float32Array(emberCount);
    const cA = new THREE.Color(PALETTE.core);
    const cB = new THREE.Color(PALETTE.gold);
    const cC = new THREE.Color(PALETTE.amber);
    for (let i = 0; i < emberCount; i++) {
      const a = Math.random() * Math.PI * 2;
      /* bias particles toward the outer rings so the core stays incandescent,
         not a solid white disc */
      const r = 2.6 + Math.pow(Math.random(), 0.85) * 7.4;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = Math.sin(a) * r;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 0.9;
      const c = Math.random() < 0.2 ? cA.clone().lerp(cB, Math.random()) : cB.clone().lerp(cC, Math.random());
      const dim = 0.55 + Math.random() * 0.35;
      col[i * 3] = c.r * dim;
      col[i * 3 + 1] = c.g * dim;
      col[i * 3 + 2] = c.b * dim;
      size[i] = 0.35 + Math.random() * 1.5;
    }
    emberGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    emberGeo.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
    emberGeo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
  }
  const emberMat = makePointsMaterial({ size: 0.95, opacity: 0.55 });
  const embers = new THREE.Points(emberGeo, emberMat);
  portalGroup.add(embers);

  /* ==========================================================================
   *  STAGE 1 DEPTH — floating ambient embers around the landing camera
   * ========================================================================== */
  const ambientCount = isMobile ? 500 : 1500;
  const ambientGeo = new THREE.BufferGeometry();
  {
    const pos = new Float32Array(ambientCount * 3);
    const col = new Float32Array(ambientCount * 3);
    const size = new Float32Array(ambientCount);
    const cA = new THREE.Color(PALETTE.gold);
    const cB = new THREE.Color(PALETTE.amber);
    const cC = new THREE.Color(PALETTE.core);
    for (let i = 0; i < ambientCount; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 64;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 44;
      pos[i * 3 + 2] = -26 + Math.random() * 38; // a curtain between camera and portal (z 0)
      const r = Math.random();
      const c = r < 0.2 ? cC.clone() : r < 0.6 ? cA.clone() : cB.clone();
      col[i * 3] = c.r * 0.75;
      col[i * 3 + 1] = c.g * 0.75;
      col[i * 3 + 2] = c.b * 0.75;
      size[i] = 0.4 + Math.random() * 1.6;
    }
    ambientGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    ambientGeo.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
    ambientGeo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
  }
  const ambientMat = makePointsMaterial({ size: 0.9, opacity: 0.5 });
  const ambientPoints = new THREE.Points(ambientGeo, ambientMat);
  scene.add(ambientPoints);

  /* ==========================================================================
   *  STAGE 2 — WARP STREAKS through the tunnel
   * ========================================================================== */
  const warp = buildWarpStreaks(isMobile ? 520 : 1500, TUNNEL_LENGTH);
  scene.add(warp.lines);

  /* ==========================================================================
   *  STAGE 3 — COSMIC GALLERY
   * ========================================================================== */

  /* --- Starfield (wide, sparse, deep) --- */
  const starCount = isMobile ? 1600 : 5200;
  const starGeo = new THREE.BufferGeometry();
  {
    const pos = new Float32Array(starCount * 3);
    const col = new Float32Array(starCount * 3);
    const size = new Float32Array(starCount);
    for (let i = 0; i < starCount; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 24 + Math.pow(Math.random(), 0.6) * 150;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = Math.sin(a) * r;
      pos[i * 3 + 2] = 30 - Math.random() * 420;
      const t = Math.random();
      const c =
        t < 0.55
          ? new THREE.Color(0xcfe0ff)
          : t < 0.8
            ? new THREE.Color(0xfff4d2)
            : new THREE.Color(0xffb300);
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
      size[i] = 0.5 + Math.random() * 2.6;
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    starGeo.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
    starGeo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
  }
  const starMat = makePointsMaterial({ size: 1.45, opacity: 0.9 });
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  /* --- Gallery dust (soft glowing particles framing the HUD cards) --- */
  const dustCount = isMobile ? 900 : 2600;
  const dustGeo = new THREE.BufferGeometry();
  {
    const pos = new Float32Array(dustCount * 3);
    const col = new Float32Array(dustCount * 3);
    const size = new Float32Array(dustCount);
    const cA = new THREE.Color(PALETTE.gold);
    const cB = new THREE.Color(PALETTE.amber);
    const cC = new THREE.Color(PALETTE.core);
    for (let i = 0; i < dustCount; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 5 + Math.pow(Math.random(), 0.8) * 26;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = Math.sin(a) * r;
      pos[i * 3 + 2] = UNIVERSE_Z + 20 - Math.random() * (GALLERY_LENGTH + 40);
      const t = Math.random();
      const c = t < 0.25 ? cC.clone() : t < 0.65 ? cA.clone() : cB.clone();
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
      size[i] = 0.5 + Math.random() * 2.8;
    }
    dustGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    dustGeo.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
    dustGeo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
  }
  const dustMat = makePointsMaterial({ size: 1.25, opacity: 0.8 });
  const dust = new THREE.Points(dustGeo, dustMat);
  scene.add(dust);

  /* --- Orbital rings / lines that weave through the gallery --- */
  const galleryGroup = new THREE.Group();
  scene.add(galleryGroup);
  const galleryDecor = [];
  {
    const stopZs = [];
    for (let i = 0; i <= CONTENT_STOPS; i++) {
      stopZs.push(UNIVERSE_Z - (i / CONTENT_STOPS) * GALLERY_LENGTH);
    }

    /* Large tilted ellipses at each content stop */
    stopZs.forEach((z, i) => {
      const ring = new THREE.Group();
      const ellipse = new THREE.EllipseCurve(0, 0, 15 + (i % 2) * 3, 9 + (i % 2) * 2, 0, Math.PI * 2, false, 0);
      const pts = ellipse.getPoints(isMobile ? 120 : 220).map((p) => new THREE.Vector3(p.x, p.y, 0));
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      const mat = additive(i % 2 === 0 ? PALETTE.gold : PALETTE.amber, 0.11);
      const line = new THREE.LineLoop(geo, mat);
      ring.add(line);

      /* Counter-ring */
      const ellipse2 = new THREE.EllipseCurve(0, 0, 18, 11, 0, Math.PI * 2, false, 0);
      const geo2 = new THREE.BufferGeometry().setFromPoints(
        ellipse2.getPoints(isMobile ? 100 : 200).map((p) => new THREE.Vector3(p.x, p.y, 0))
      );
      ring.add(new THREE.LineLoop(geo2, additive(PALETTE.gold, 0.06)));

      ring.position.z = z;
      ring.rotation.x = 0.92 + (i % 3) * 0.12;
      ring.rotation.y = (i % 2 === 0 ? 1 : -1) * 0.32;
      ring.rotation.z = i * 0.7;
      galleryGroup.add(ring);
      galleryDecor.push({ ring, speed: (i % 2 === 0 ? 1 : -1) * 0.05, phase: i });
    });

    /* Vertical orbital thread linking the stops (visual depth cue) */
    const threadPts = [];
    const total = 160;
    for (let i = 0; i <= total; i++) {
      const t = i / total;
      const z = UNIVERSE_Z + 12 - t * (GALLERY_LENGTH + 14);
      threadPts.push(new THREE.Vector3(Math.sin(t * Math.PI * 6) * 5.2, Math.cos(t * Math.PI * 4) * 3.6, z));
    }
    const threadGeo = new THREE.BufferGeometry().setFromPoints(threadPts);
    const thread = new THREE.Line(threadGeo, additive(PALETTE.gold, 0.1));
    galleryGroup.add(thread);

    /* Push every gallery decor line behind the HUD layer's visual plane:
       they still provide parallax depth but never cross in front of cards. */
    galleryDecor.forEach(({ ring }) => {
      ring.traverse((o) => {
        if (o.material && o.material.isLineBasicMaterial) o.renderOrder = -1;
      });
    });
  }

  /* ==========================================================================
   *  STAGE 4 — MINIATURE EXIT PORTAL (a portal you can actually pass through)
   * ========================================================================== */
  const exitGroup = new THREE.Group();
  exitGroup.position.z = EXIT_RING_Z;
  scene.add(exitGroup);
  const exitLayers = [];
  {
    const mk = (geo, mat) => new THREE.LineLoop(geo, mat);
    const outer = new THREE.Group();
    outer.add(mk(circleGeometry(2.6, 160), additive(PALETTE.gold, 0.95)));
    outer.add(mk(circleGeometry(2.85, 160), additive(PALETTE.amber, 0.5)));
    exitGroup.add(outer);
    exitLayers.push({ root: outer, dir: 1, speed: 0.16 });

    const runes = new THREE.Group();
    const strokes = makeRuneStrokes(isMobile ? 12 : 18, 2.05, 2.4, 21);
    runes.add(new THREE.LineSegments(strokesToGeometry(strokes), additive(PALETTE.gold, 0.9)));
    exitGroup.add(runes);
    exitLayers.push({ root: runes, dir: -1, speed: 0.24 });

    const star = new THREE.Group();
    const verts = [];
    for (let i = 0; i < 12; i++) {
      const r = i % 2 === 0 ? 1.7 : 0.75;
      const a = (i / 12) * Math.PI * 2 + Math.PI / 2;
      verts.push(new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r));
    }
    verts.push(verts[0].clone());
    star.add(new THREE.Line(polylineGeometry(verts), additive(PALETTE.gold, 0.9)));
    exitGroup.add(star);
    exitLayers.push({ root: star, dir: 1, speed: 0.32 });

    /* Exit core glow */
    const exitGlowMat = new THREE.SpriteMaterial({
      map: glowTex,
      color: 0xffc95e,
      transparent: true,
      opacity: 0.36,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const exitGlow = new THREE.Sprite(exitGlowMat);
    exitGlow.scale.setScalar(6.5);
    exitGlow.position.z = -0.05;
    exitGroup.add(exitGlow);
  }

  /* ==========================================================================
   *  POST-PROCESSING — crisp additive glow, no blur artifacts
   *  EffectComposer inherits the renderer's capped DPR and pushes its own size
   *  down to every pass (bloom + OutputPass). Do NOT call setPixelRatio() on a
   *  pass — OutputPass has no such method and it aborted boot().
   * ========================================================================== */
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));

  const bloomStrength = isMobile || prefersReduced ? 0.35 : 0.5;
  const bloomRadius = isMobile || prefersReduced ? 0.25 : 0.38;
  const bloomThreshold = isMobile || prefersReduced ? 0.25 : 0.38;
  const bloomPass = new UnrealBloomPass(new THREE.Vector2(1, 1), bloomStrength, bloomRadius, bloomThreshold);
  composer.addPass(bloomPass);

  /* OutputPass handles tone mapping + sRGB so the image stays razor sharp */
  const outputPass = new OutputPass();
  composer.addPass(outputPass);

  /* ==========================================================================
   *  STATE + SCROLL TARGETS
   * ========================================================================== */
  let progressTarget = 0;
  let progress = 0;
  let viewportW = window.innerWidth;
  let viewportH = window.innerHeight;

  const tmpCam = new THREE.Vector3();
  const lookTarget = new THREE.Vector3();

  const state = {
    cameraZ: 16,
    fov: 54,
    portalScale: 0.55,
    portalOpacity: 1,
    coreIntensity: 0,
    haloIntensity: 0,
    warpOpacity: 0,
    warpStretch: 0,
    warpTravel: 0,
    galleryOpacity: 0,
    exitScale: 1,
    bloom: bloomStrength,
  };

  /* ---------- Camera path as a pure function of progress ----------
   * 0 → 0.2 : hold at z=16, portal scales in, mandala fully cast
   * 0.2 → 0.4 : plunge z 16 → UNIVERSE_Z, FOV bumps to 78 mid-plunge
   * 0.4 → 0.9 : glide through the gallery stop by stop
   * 0.9 → 1.0 : approach + pass through the mini exit ring
   */
  function applyProgress(p) {
    /* --- Stage bands --- */
    const spell = clamp(p / STAGES.spellEnd, 0, 1);
    const warpT = clamp((p - STAGES.spellEnd) / (STAGES.universeStart - STAGES.spellEnd), 0, 1);
    const universeT = clamp((p - STAGES.universeStart) / (STAGES.universeEnd - STAGES.universeStart), 0, 1);
    const exitT = clamp((p - STAGES.universeEnd) / (1 - STAGES.universeEnd), 0, 1);

    /* ---------- Camera ---------- */
    let z;
    if (p < STAGES.spellEnd) {
      /* slow, breathing push-in while the spell is cast */
      const t = spell;
      z = 16 - easeInOutCubic(t) * 2.6; // 16 → 13.4
    } else if (p < STAGES.universeStart) {
      /* high-speed plunge straight through the portal plane */
      const t = warpT;
      z = 13.4 - easeInCubic(t) * (13.4 - UNIVERSE_Z); // → Z = -170
    } else if (p < STAGES.universeEnd) {
      /* glide through the gallery, stop-by-stop with eased bursts */
      const seg = universeT * CONTENT_STOPS;
      const whole = Math.floor(seg);
      const frac = seg - whole;
      const easedFrac = easeInOutCubic(frac);
      /* easing is clustered at the ends of each segment → "settle" at each card */
      const startZ = UNIVERSE_Z;
      const endZ = GALLERY_END_Z;
      const per = (endZ - startZ) / CONTENT_STOPS;
      z = startZ - per * (whole + easedFrac);
    } else {
      /* exit: slide toward and through the miniature ring */
      const t = exitT;
      const fromZ = GALLERY_END_Z;
      z = fromZ - easeInCubic(t) * (fromZ - (EXIT_RING_Z - 26));
    }

    /* Dynamic FOV: cinematic surge during the plunge, gentle settle in gallery */
    const plungeFov = Math.sin(Math.PI * clamp(warpT, 0, 1)) * 24; // +24 at mid plunge
    const galleryFov = -2 * universeT;
    state.fov = 54 + plungeFov + galleryFov;
    state.cameraZ = z;

    /* Lateral drift: subtle side-to-side glide while in the gallery so the
       cards read like floating in 3D space (opposite the card side). */
    let driftX = 0;
    let driftY = 0;
    if (p >= STAGES.universeStart && p < STAGES.universeEnd) {
      const seg = universeT * CONTENT_STOPS;
      const frac = seg - Math.floor(seg);
      const side = Math.floor(seg) % 2 === 0 ? 1 : -1; // about(left) → +x, skills(right) → -x...
      const bob = Math.sin(Math.floor(seg) * 1.7) * 0.9;
      driftX = side * Math.sin(frac * Math.PI) * 1.6;
      driftY = bob + Math.sin(frac * Math.PI * 2 + Math.floor(seg)) * 0.35;
    } else if (p >= STAGES.universeEnd) {
      driftY = Math.sin(exitT * Math.PI) * 0.4;
    } else if (p < STAGES.spellEnd) {
      driftY = Math.sin(spell * Math.PI * 0.5) * 0.2;
    }

    /* ---------- Portal transform ---------- */
    /* Casting: expand from tiny core out to full gate; during warp: rush past camera */
    let portalScale;
    if (p < STAGES.spellEnd) {
      /* starts as a compact, recognisable mandala and blooms to the full gate */
      portalScale = lerp(0.52, 1.0, easeOutCubic(spell));
    } else if (p < STAGES.universeStart) {
      const t = warpT;
      /* rings rush toward the camera; they grow huge then fall behind */
      portalScale = lerp(1.0, 2.2, t * t);
      /* extra scatter: rings fly outward as we pass through */
      portalScale += t * t * 2.4;
    } else {
      portalScale = 3.6;
    }
    state.portalScale = portalScale;

    /* portal fades out once we're deep inside the tunnel (it's behind the camera) */
    const portalFade = 1 - smoothstep(STAGES.spellEnd + 0.07, STAGES.spellEnd + 0.14, p);
    state.portalOpacity = portalFade;

    /* At the very top (hero copy visible) dial the hub embers back so the text
       stays crisp; they bloom to full brightness as the user starts to scroll. */
    state.emberDim = lerp(0.32, 1.0, smoothstep(0.0, 0.16, p));

    /* core glow: pulses with casting, flares during the crossing, dies after */
    const castPulse = 0.2 + 0.3 * smoothstep(0.0, STAGES.spellEnd, p);
    const crossFlare = Math.exp(-Math.pow((p - (STAGES.spellEnd + 0.11)) / 0.055, 2));
    state.coreIntensity = (castPulse * (p < STAGES.universeStart ? 1 : 0) + crossFlare * 0.8) * portalFade;
    state.haloIntensity = state.coreIntensity * 0.3;

    /* ---------- Warp streaks ---------- */
    /* sin envelope: strictly 0 at both ends of the plunge so no streaks leak
       into the spell-casting or gallery bands */
    const warpEnv = Math.pow(Math.sin(Math.PI * clamp(warpT, 0, 1)), 0.85);
    state.warpOpacity = clamp(warpEnv * 1.15, 0, 1);
    state.warpStretch = 0.6 + warpT * 16 + warpEnv * 10;
    /* Camera travels 183.4 world units across the plunge; streaks wrap every 170 */
    state.warpTravel = easeInCubic(warpT) * 1.079;

    /* Lateral camera drift (set here, consumed in update) */
    state.driftX = driftX;
    state.driftY = driftY;

    /* ---------- Gallery visuals ---------- */
    state.galleryOpacity = smoothstep(STAGES.universeStart + 0.02, STAGES.universeStart + 0.12, p);
    /* after crossing the exit ring, dial the gallery glow slightly down so the exit portal pops */
    state.exitScale = 1;

    /* ---------- Bloom: keep it crisp; flare during the plunge ---------- */
    const bloomBoost = 0.24 * Math.exp(-Math.pow((p - (STAGES.spellEnd + 0.1)) / 0.085, 2));
    const bloomCalm = p > STAGES.universeStart ? 0.8 : 1.0;
    state.bloom = bloomStrength * bloomCalm + bloomBoost;

    /* ---------- Fog: slightly denser in the gallery for depth separation ---------- */
    const fogMix = smoothstep(STAGES.universeStart - 0.08, STAGES.universeStart + 0.06, p);
    scene.fog.density = lerp(FOG_DENSITY_START, FOG_DENSITY_GALLERY, fogMix);
  }

  /* ==========================================================================
   *  RESIZE
   * ========================================================================== */
  function resize() {
    viewportW = window.innerWidth;
    viewportH = window.innerHeight;
    /* Keep the capped DPR (calling setPixelRatio with 2 here would undo the
       mobile / low-power cap and blow up the framebuffer on HiDPI screens). */
    const dpr = getDpr();
    renderer.setPixelRatio(dpr);
    renderer.setSize(viewportW, viewportH, false);
    composer.setPixelRatio(dpr);
    composer.setSize(viewportW, viewportH);

    const aspect = viewportW / Math.max(viewportH, 1);
    camera.aspect = aspect;

    /* On portrait screens widen the FOV so the full mandala (radius ~9.5)
       fits inside the viewport width. */
    state.fovFit = aspect < 1 ? clamp(1 / aspect, 1, 1.95) : 1;

    /* Point sizes scale with pixel ratio (capped for mobile perf) */
    const pr = Math.min(dpr, isMobile ? 1.6 : 2);
    emberMat.uniforms.uPixelRatio.value = pr;
    ambientMat.uniforms.uPixelRatio.value = pr;
    starMat.uniforms.uPixelRatio.value = pr;
    dustMat.uniforms.uPixelRatio.value = pr;
    emberMat.uniforms.uSize.value = isMobile ? 1.35 : 1.6;
    ambientMat.uniforms.uSize.value = isMobile ? 1.3 : 1.5;
    starMat.uniforms.uSize.value = isMobile ? 1.7 : 1.9;
    dustMat.uniforms.uSize.value = isMobile ? 1.5 : 1.7;

    applyProgress(progress);
  }

  /* ==========================================================================
   *  UPDATE
   * ========================================================================== */
  function updateScene(dt, time, pointerX, pointerY) {
    /* Smooth progress toward the scroll target (extra frame-level lerp for
       silky camera transitions on top of the page's scroll damping) */
    const k = 1 - Math.exp(-dt * 14);
    progress += (progressTarget - progress) * k;
    if (Math.abs(progressTarget - progress) < 0.00005) progress = progressTarget;

    applyProgress(progress);

    const motion = prefersReduced ? 0.25 : 1;

    /* ---------- Camera ---------- */
    const fovFit = state.fovFit || 1;
    /* Parallax: gentle tilt + shift, stronger while orbiting in the gallery */
    const parallaxAmp = progress > STAGES.universeStart ? 1.35 : 0.75;
    const px = pointerX * parallaxAmp;
    const py = pointerY * parallaxAmp;

    camera.position.set(
      px * 1.6 + (state.driftX || 0),
      -py * 1.05 + (state.driftY || 0),
      state.cameraZ
    );
    /* Portrait screens widen the vertical FOV so the horizontal framing matches */
    camera.fov = fovFit > 1 ? THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(state.fov) / 2) * fovFit)) : state.fov;
    camera.updateProjectionMatrix();

    /* Look slightly ahead along the path; portal feels centered but alive */
    lookTarget.set(
      px * 0.35,
      -py * 0.25,
      state.cameraZ - 30
    );
    tmpCam.copy(camera.position);
    camera.lookAt(lookTarget);

    /* Roll tilt tied to pointer for the "spell bends" feel */
    camera.rotation.z += px * 0.022 * motion;

    /* ---------- Portal layers ---------- */
    const pulse = 1 + Math.sin(time * 1.4) * 0.012 * motion;
    portalGroup.scale.setScalar(state.portalScale * pulse);
    portalGroup.visible = state.portalOpacity > 0.002;

    layers.forEach((layer, i) => {
      layer.root.rotation.z += layer.dir * layer.speed * dt * motion;
      /* Slight per-layer procedural breathing */
      const s = 1 + Math.sin(time * 0.9 + i * 1.3) * 0.008 * motion;
      layer.root.scale.setScalar(s);
      /* Fade all child materials with the portal fade */
      layer.root.traverse((obj) => {
        if (obj.material && obj.material.transparent) {
          if (obj.userData.baseOpacity === undefined) {
            obj.userData.baseOpacity = obj.material.opacity;
          }
          obj.material.opacity = obj.userData.baseOpacity * state.portalOpacity;
        }
      });
    });

    /* Portal embers: slow counter-rotation + twinkle */
    embers.rotation.z -= 0.08 * dt * motion;
    const eDim = state.emberDim ?? 1;
    emberMat.uniforms.uOpacity.value = 0.95 * eDim * state.portalOpacity * (0.85 + 0.15 * Math.sin(time * 2.1));
    embers.visible = state.portalOpacity > 0.002;

    /* Core glow */
    coreMat.opacity = clamp(state.coreIntensity, 0, 1.6);
    haloMat.opacity = clamp(state.haloIntensity, 0, 1);
    const corePulse = 1 + Math.sin(time * 2.4) * 0.05 * motion;
    coreGlow.scale.setScalar(6.2 * corePulse);
    haloGlow.scale.setScalar(11.5 * (1 + Math.sin(time * 1.1) * 0.04 * motion));
    coreGlow.visible = state.coreIntensity > 0.004;
    haloGlow.visible = state.haloIntensity > 0.004;

    /* ---------- Ambient embers (Stage 1 depth) ---------- */
    ambientPoints.rotation.y += 0.008 * dt * motion;
    ambientPoints.position.y = Math.sin(time * 0.35) * 0.4 * motion;
    /* Fade ambient embers once we're deep inside the tunnel */
    ambientMat.uniforms.uOpacity.value =
      0.85 * (state.emberDim ?? 1) * (1 - smoothstep(STAGES.spellEnd, STAGES.spellEnd + 0.18, progress));

    /* ---------- Warp streaks ---------- */
    warp.lines.visible = state.warpOpacity > 0.004;
    if (warp.lines.visible) {
      updateWarpStreaks(warp, state.warpTravel, state.warpStretch, state.warpOpacity);
    }

    /* ---------- Gallery ---------- */
    const gOp = state.galleryOpacity;
    galleryGroup.visible = gOp > 0.004;
    galleryDecor.forEach(({ ring, speed, phase }) => {
      ring.rotation.z += speed * dt * motion;
      ring.rotation.y += Math.sin(time * 0.25 + phase) * 0.0008 * motion;
    });
    stars.visible = gOp > 0.004;
    dust.visible = gOp > 0.004;
    starMat.uniforms.uOpacity.value = 0.9 * gOp;
    dustMat.uniforms.uOpacity.value = 0.85 * gOp * (0.9 + 0.1 * Math.sin(time * 1.6));
    dust.rotation.z += 0.014 * dt * motion;
    stars.rotation.z -= 0.004 * dt * motion;

    /* ---------- Exit portal ---------- */
    const exitVisible = progress > STAGES.universeEnd - 0.06;
    exitGroup.visible = exitVisible;
    if (exitVisible) {
      const exitAppear = smoothstep(STAGES.universeEnd - 0.045, STAGES.universeEnd + 0.06, progress);
      exitGroup.scale.setScalar(lerp(0.35, 1.0, easeOutCubic(exitAppear)));
      exitLayers.forEach((l) => {
        l.root.rotation.z += l.dir * l.speed * dt * motion;
      });
      /* Pulse the exit ring as we approach it */
      const exitBoost = 0.6 + 0.4 * Math.sin(time * 2.2) * motion + exitAppear * 0.4;
      exitGroup.traverse((obj) => {
        if (obj.material && obj.material.transparent && obj.material.isLineBasicMaterial) {
          if (obj.userData.baseOpacity === undefined) obj.userData.baseOpacity = obj.material.opacity;
          obj.material.opacity = obj.userData.baseOpacity * clamp(exitBoost, 0, 1.2);
        }
      });
    }

    /* ---------- Bloom ---------- */
    bloomPass.strength = state.bloom;
  }

  function render() {
    composer.render();
  }

  /* ---------- Cleanup ---------- */
  function dispose() {
    scene.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => {
          if (m.map) m.map.dispose();
          m.dispose();
        });
      }
    });
    glowTex.dispose();
    bloomPass.dispose();
    composer.dispose();
    renderer.dispose();
  }

  /* ---------- Initial sizing ---------- */
  resize();

  /* ---------- Adaptive quality watchdog ----------
     If the machine cannot hold a usable frame rate (integrated GPU, phone,
     remote desktop, software GL), step the render resolution down instead of
     letting every scroll frame take hundreds of milliseconds. Averages over
     ~1.5 s so a single slow frame (tab switch, GC) never triggers it. Once
     the framerate is comfortable again the level relaxes back down, so a
     temporary hiccup (other tabs, a background compile) does not leave the
     scene permanently blurry. */
  let qualityLevel = 0; // 0 = full cap, 1 = 1.0x, 2 = 0.75x
  let sampleFrames = 0;
  let sampleTime = 0;
  let goodWindows = 0;
  let lastQualityChange = 0;
  const applyQuality = (level) => {
    qualityLevel = level;
    const scale = level >= 2 ? 0.75 : 1.0;
    const dpr = Math.min(window.devicePixelRatio || 1, dprCap) * scale;
    renderer.setPixelRatio(dpr);
    renderer.setSize(viewportW, viewportH, false);
    composer.setPixelRatio(dpr);
    composer.setSize(viewportW, viewportH);
    lastQualityChange = performance.now();
    document.documentElement.dataset.perf = String(qualityLevel);
  };
  const watchFrame = (dt) => {
    if (prefersReduced) return;
    /* ignore huge gaps (hidden tab, long task) and the first moments */
    if (dt > 0.4) {
      sampleFrames = 0;
      sampleTime = 0;
      return;
    }
    sampleFrames += 1;
    sampleTime += dt;
    /* A single bad frame is enough evidence on slow GPUs; wait for 25 frames
       or 2 s of wall time, whichever comes first. */
    if (sampleFrames < 25 && sampleTime < 2.0) return;
    const avg = sampleTime / sampleFrames;
    sampleFrames = 0;
    sampleTime = 0;
    const now = performance.now();
    if (avg > 0.040) {
      /* under ~25 fps — drop resolution one notch */
      goodWindows = 0;
      if (qualityLevel < 2) applyQuality(qualityLevel + 1);
    } else if (avg < 0.022 && qualityLevel > 0) {
      /* comfortably above ~45 fps for two windows in a row — recover */
      goodWindows += 1;
      if (goodWindows >= 2 && now - lastQualityChange > 8000) {
        goodWindows = 0;
        applyQuality(qualityLevel - 1);
      }
    } else {
      goodWindows = 0;
    }
  };

  return {
    setProgressTarget: (p) => {
      progressTarget = clamp(p, 0, 1);
    },
    update: (dt, time, px, py) => {
      watchFrame(dt);
      updateScene(dt, time, px, py);
    },
    render,
    resize,
    dispose,
    getProgress: () => progress,
    debug: { camera, scene, renderer, composer, bloomPass, state, layers },
  };
}
