import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import './PaperCrumple.css';

export type PaperCrumpleState = 'flat' | 'holding' | 'crumpled' | 'creased';

export interface PaperCrumpleProps {
  src: string;
  alt?: string;
  backSrc?: string;
  width?: number;
  height?: number;
  sceneHeight?: number;
  imageFit?: 'cover' | 'contain';
  releaseBehavior?: 'stay' | 'restore' | 'creased';
  crumpleAmount?: number;
  crumpleDuration?: number;
  releaseDuration?: number;
  foldCount?: number;
  foldSharpness?: number;
  wrinkleDepth?: number;
  creaseStrength?: number;
  paperColor?: string;
  roughness?: number;
  paperTexture?: number;
  lightIntensity?: number;
  lightAngle?: number;
  shadow?: boolean;
  shadowOpacity?: number;
  draggable?: boolean;
  dragRotation?: number;
  dragRadius?: number;
  returnToOrigin?: boolean;
  rotation?: number;
  seed?: number;
  detail?: number;
  disabled?: boolean;
  resetKey?: number | string;
  onStateChange?: (state: PaperCrumpleState) => void;
  onError?: (error: Error) => void;
  className?: string;
  style?: React.CSSProperties;
}

interface SpringState {
  value: number;
  target: number;
  velocity: number;
}

const spring = (value = 0): SpringState => ({ value, target: value, velocity: 0 });
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const finite = (value: number, fallback: number) => (Number.isFinite(value) ? value : fallback);

function advance(s: SpringState, dt: number, duration: number, instant: boolean) {
  if (instant || duration <= 0) {
    s.value = s.target;
    s.velocity = 0;
    return false;
  }
  const omega = 8 / Math.max(0.06, duration);
  const offset = s.value - s.target;
  const term = s.velocity + omega * offset;
  const decay = Math.exp(-omega * dt);
  s.value = s.target + (offset + term * dt) * decay;
  s.velocity = (s.velocity - omega * term * dt) * decay;
  if (Math.abs(s.value - s.target) < 0.0001 && Math.abs(s.velocity) < 0.001) {
    s.value = s.target;
    s.velocity = 0;
    return false;
  }
  return true;
}

function randomSource(seed: number) {
  let value = seed | 0;
  return () => {
    value |= 0;
    value = (value + 0x6d2b79f5) | 0;
    let n = Math.imul(value ^ (value >>> 15), 1 | value);
    n = (n + Math.imul(n ^ (n >>> 7), 61 | n)) ^ n;
    return ((n ^ (n >>> 14)) >>> 0) / 4294967296;
  };
}

function createPaperPath(
  rest: Float32Array,
  triangles: number[],
  shortSide: number,
  density: number,
  sharpness: number,
  depth: number,
  seed: number
) {
  const count = rest.length / 3;
  const points = Float64Array.from(rest);
  const previous = Float64Array.from(rest);
  const before = Float64Array.from(rest);
  const edges: number[] = [];
  const hinges: number[] = [];
  const adjacency = new Map<number, { a: number; b: number; opposite: number }>();
  const random = randomSource(seed);
  const guides = Array.from({ length: density }, () => {
    const angle = random() * Math.PI * 2;
    return {
      x: Math.cos(angle),
      y: Math.sin(angle),
      phase: random() * Math.PI * 2,
      weight: random() * 0.6 + 0.4,
    };
  });

  for (let t = 0; t < triangles.length; t += 3) {
    for (let k = 0; k < 3; k++) {
      const a = triangles[t + k];
      const b = triangles[t + ((k + 1) % 3)];
      const opposite = triangles[t + ((k + 2) % 3)];
      const key = Math.min(a, b) * count + Math.max(a, b);
      const other = adjacency.get(key);
      if (!other) {
        adjacency.set(key, { a, b, opposite });
        const length = Math.hypot(rest[a * 3] - rest[b * 3], rest[a * 3 + 1] - rest[b * 3 + 1]);
        edges.push(a * 3, b * 3, length);
      } else {
        const c = other.opposite * 3;
        const d = opposite * 3;
        const length = Math.hypot(rest[c] - rest[d], rest[c + 1] - rest[d + 1]);
        const mx = (rest[c] + rest[d]) * 0.5;
        const my = (rest[c + 1] + rest[d + 1]) * 0.5;
        let weakness = 0;
        for (const guide of guides) {
          const distance = Math.abs(Math.sin(((mx * guide.x + my * guide.y) / shortSide) * 4 + guide.phase));
          weakness = Math.max(weakness, Math.exp(-distance * distance * 80) * guide.weight);
        }
        hinges.push(c, d, length, 0.12 + (1 - weakness) * 0.75);
      }
    }
  }

  const spacing = Math.sqrt((shortSide * shortSide) / count);
  const thickness = shortSide * 0.008;
  const samples: Float32Array[] = [rest.slice()];
  const frameCount = 48;
  const stepsPerFrame = 3;
  const totalSteps = frameCount * stepsPerFrame;

  let initialRadius = 0;
  for (let i = 0; i < rest.length; i += 3) {
    initialRadius = Math.max(initialRadius, Math.hypot(rest[i] / 0.94, rest[i + 1] / 1.02));
  }
  initialRadius *= 1.02;

  function constrain(list: number[], stride: number, stiffness: number, reverse: boolean) {
    for (let n = 0; n < list.length; n += stride) {
      const edge = reverse ? list.length - stride - n : n;
      const a = list[edge];
      const b = list[edge + 1];
      const dx = points[b] - points[a];
      const dy = points[b + 1] - points[a + 1];
      const dz = points[b + 2] - points[a + 2];
      const length = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (length < 0.000001) continue;
      const weight = stride === 4 ? list[edge + 3] : 1;
      const amount = (1 - list[edge + 2] / length) * 0.5 * stiffness * weight;
      points[a] += dx * amount;
      points[b] -= dx * amount;
      points[a + 1] += dy * amount;
      points[b + 1] -= dy * amount;
      points[a + 2] += dz * amount;
      points[b + 2] -= dz * amount;
    }
  }

  function separateLayers() {
    const margin = thickness * 2;
    for (let t = 0; t < triangles.length; t += 3) {
      const a = triangles[t] * 3;
      const b = triangles[t + 1] * 3;
      const c = triangles[t + 2] * 3;
      const ax = points[a],
        ay = points[a + 1],
        az = points[a + 2];
      const bx = points[b] - ax,
        by = points[b + 1] - ay,
        bz = points[b + 2] - az;
      const cx = points[c] - ax,
        cy = points[c + 1] - ay,
        cz = points[c + 2] - az;
      let nx = by * cz - bz * cy,
        ny = bz * cx - bx * cz,
        nz = bx * cy - by * cx;
      const length = Math.hypot(nx, ny, nz);
      if (length < 0.0000001) continue;
      nx /= length;
      ny /= length;
      nz /= length;
      const minX = Math.min(ax, points[b], points[c]) - margin;
      const maxX = Math.max(ax, points[b], points[c]) + margin;
      const minY = Math.min(ay, points[b + 1], points[c + 1]) - margin;
      const maxY = Math.max(ay, points[b + 1], points[c + 1]) + margin;
      const minZ = Math.min(az, points[b + 2], points[c + 2]) - margin;
      const maxZ = Math.max(az, points[b + 2], points[c + 2]) + margin;
      const bb = bx * bx + by * by + bz * bz;
      const cc = cx * cx + cy * cy + cz * cz;
      const bc = bx * cx + by * cy + bz * cz;
      const determinant = bb * cc - bc * bc;
      if (determinant < 0.0000000001) continue;
      for (let p = 0; p < points.length; p += 3) {
        if (p === a || p === b || p === c) continue;
        if (
          points[p] < minX ||
          points[p] > maxX ||
          points[p + 1] < minY ||
          points[p + 1] > maxY ||
          points[p + 2] < minZ ||
          points[p + 2] > maxZ
        ) {
          continue;
        }
        const rx = rest[p] - (rest[a] + rest[b] + rest[c]) / 3;
        const ry = rest[p + 1] - (rest[a + 1] + rest[b + 1] + rest[c + 1]) / 3;
        if (rx * rx + ry * ry < spacing * spacing * 6) continue;
        const dx = points[p] - ax,
          dy = points[p + 1] - ay,
          dz = points[p + 2] - az;
        const distance = dx * nx + dy * ny + dz * nz;
        const previousDistance =
          (before[p] - before[a]) * nx + (before[p + 1] - before[a + 1]) * ny + (before[p + 2] - before[a + 2]) * nz;
        const side = previousDistance >= 0 ? 1 : -1;
        if (distance * side >= thickness || Math.abs(distance) > margin) continue;
        const pb = dx * bx + dy * by + dz * bz;
        const pc = dx * cx + dy * cy + dz * cz;
        const u = (cc * pb - bc * pc) / determinant;
        const v = (bb * pc - bc * pb) / determinant;
        if (u < 0 || v < 0 || u + v > 1) continue;
        const w = 1 - u - v;
        const correction = (thickness * side - distance) / (1 + w * w + u * u + v * v);
        for (let axis = 0; axis < 3; axis++) {
          const normal = axis === 0 ? nx : axis === 1 ? ny : nz;
          const movement = normal * correction;
          points[p + axis] += movement;
          points[a + axis] -= movement * w;
          points[b + axis] -= movement * u;
          points[c + axis] -= movement * v;
        }
      }
    }
  }

  for (let step = 1; step <= totalSteps; step++) {
    const progress = step / totalSteps;
    const compression = progress * progress * (3 - 2 * progress);
    const radius = initialRadius * (1 - compression) + shortSide * (0.21 - depth * 0.03) * compression;
    before.set(points);
    for (let i = 0; i < points.length; i += 3) {
      const x = rest[i] / shortSide;
      const y = rest[i + 1] / shortSide;
      let buckle = 0;
      for (const guide of guides) {
        buckle += Math.sin((x * guide.x + y * guide.y) * 5 + guide.phase) * guide.weight;
      }
      for (let axis = 0; axis < 3; axis++) {
        const velocity = (points[i + axis] - previous[i + axis]) * 0.55;
        previous[i + axis] = points[i + axis];
        points[i + axis] += clamp(velocity, -spacing * 0.15, spacing * 0.15);
      }
      points[i + 2] += (buckle / density) * shortSide * 0.0011 * Math.sin(progress * Math.PI);
    }

    for (let pass = 0; pass < 14; pass++) {
      constrain(hinges, 4, 0.45 * (1 - sharpness * 0.4), pass % 2 === 0);
      for (let i = 0; i < points.length; i += 3) {
        const x = points[i] / 0.94;
        const y = points[i + 1] / 1.02;
        const z = points[i + 2] / 0.86;
        const distance = Math.hypot(x, y, z);
        if (distance > radius) {
          const push = (1 - radius / distance) * 0.55;
          points[i] -= points[i] * push;
          points[i + 1] -= points[i + 1] * push;
          points[i + 2] -= points[i + 2] * push;
        }
      }
      constrain(edges, 3, 1, pass % 2 !== 0);
      if (pass === 7 || pass === 13) separateLayers();
    }

    for (let h = 0; h < hinges.length; h += 4) {
      const a = hinges[h];
      const b = hinges[h + 1];
      const length = Math.hypot(points[a] - points[b], points[a + 1] - points[b + 1], points[a + 2] - points[b + 2]);
      if (length < hinges[h + 2] * 0.86) hinges[h + 2] += (length - hinges[h + 2]) * 0.12;
    }

    if (step % stepsPerFrame === 0) samples.push(Float32Array.from(points));
  }

  const folded = Float64Array.from(points);
  for (let step = 1; step <= 60; step++) {
    const t = step / 60;
    const unfold = t * t * (3 - 2 * t);
    for (let pass = 0; pass < 10; pass++) {
      for (let i = 0; i < points.length; i++) {
        const target = folded[i] + (rest[i] - folded[i]) * unfold;
        points[i] += (target - points[i]) * (i % 3 === 2 ? 0.04 : 0.22);
      }
      constrain(hinges, 4, 0.7, pass % 2 === 0);
      constrain(edges, 3, 1, pass % 2 !== 0);
    }
  }
  const creased = Float32Array.from(points);
  return { samples, creased };
}

function buildGrainCanvas(strength: number, baseHex: string, seed: number): HTMLCanvasElement {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  if (!ctx) return c;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);
  const rng = randomSource(seed + 101);
  const img = ctx.getImageData(0, 0, size, size);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (rng() - 0.5) * 42 * strength;
    d[i] = clamp(d[i] + n, 0, 255);
    d[i + 1] = clamp(d[i + 1] + n, 0, 255);
    d[i + 2] = clamp(d[i + 2] + n, 0, 255);
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

function composeImageTexture(
  img: HTMLImageElement,
  targetW: number,
  targetH: number,
  imageFit: 'cover' | 'contain',
  grainStrength: number,
  paperColor: string,
  seed: number
): THREE.CanvasTexture {
  const cw = 768;
  const ch = Math.max(256, Math.round(cw * (targetH / targetW)));
  const c = document.createElement('canvas');
  c.width = cw;
  c.height = ch;
  const ctx = c.getContext('2d');
  if (ctx) {
    if (imageFit === 'cover') {
      const ir = img.naturalWidth / img.naturalHeight;
      const tr = cw / ch;
      let sx = 0,
        sy = 0,
        sw = img.naturalWidth,
        sh = img.naturalHeight;
      if (ir > tr) {
        sw = sh * tr;
        sx = (img.naturalWidth - sw) / 2;
      } else {
        sh = sw / tr;
        sy = (img.naturalHeight - sh) / 2;
      }
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, cw, ch);
    } else {
      ctx.fillStyle = paperColor;
      ctx.fillRect(0, 0, cw, ch);
      const scale = Math.min(cw / img.naturalWidth, ch / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      ctx.drawImage(img, (cw - dw) / 2, (ch - dh) / 2, dw, dh);
    }
    if (grainStrength > 0.005) {
      const grain = buildGrainCanvas(grainStrength, '#808080', seed);
      ctx.save();
      ctx.globalAlpha = Math.min(0.28, grainStrength * 1.4);
      ctx.globalCompositeOperation = 'overlay';
      ctx.drawImage(grain, 0, 0, cw, ch);
      ctx.restore();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export const PaperCrumple: React.FC<PaperCrumpleProps> = ({
  src,
  alt = 'Crumplable image',
  backSrc = '',
  width = 320,
  height = 400,
  sceneHeight = 560,
  imageFit = 'cover',
  releaseBehavior = 'restore',
  crumpleAmount = 0.85,
  crumpleDuration = 0.55,
  releaseDuration = 0.4,
  foldCount = 6,
  foldSharpness = 0.6,
  wrinkleDepth = 0.65,
  creaseStrength = 0.18,
  paperColor = '#f4f0e8',
  roughness = 0.92,
  paperTexture = 0.08,
  lightIntensity = 1.8,
  lightAngle = -35,
  shadow = true,
  shadowOpacity = 0.08,
  draggable = true,
  dragRotation = 10,
  dragRadius = 180,
  returnToOrigin = true,
  rotation = 0,
  seed = 7,
  detail = 64,
  disabled = false,
  resetKey = 0,
  onStateChange,
  onError,
  className = '',
  style,
}) => {
  const pathCache = useRef<{
    key: string;
    value: { samples: Float32Array[]; creased: Float32Array };
  } | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hitRef = useRef<HTMLButtonElement>(null);
  const resetRef = useRef<() => void>(() => {});
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  const options = useRef({
    releaseBehavior,
    crumpleAmount,
    crumpleDuration,
    releaseDuration,
    creaseStrength,
    draggable,
    dragRotation,
    dragRadius,
    returnToOrigin,
    disabled,
    onStateChange,
    onError,
  });
  options.current = {
    releaseBehavior,
    crumpleAmount,
    crumpleDuration,
    releaseDuration,
    creaseStrength,
    draggable,
    dragRotation,
    dragRadius,
    returnToOrigin,
    disabled,
    onStateChange,
    onError,
  };

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    const hit = hitRef.current;
    if (!root || !canvas || !hit) return undefined;

    setStatus('loading');
    hit.disabled = true;
    hit.dataset.held = 'false';
    hit.setAttribute('aria-pressed', 'false');

    const initialRect = root.getBoundingClientRect();
    const initialWidth = Math.max(1, finite(width, 320));
    const initialHeight = Math.max(1, finite(height, 400));
    const initialScale = Math.min(
      1,
      Math.max(1, initialRect.width - 48) / initialWidth,
      Math.max(1, initialRect.height - 48) / initialHeight
    );
    root.style.setProperty('--pc-image-width', `${initialWidth * initialScale}px`);
    root.style.setProperty('--pc-image-height', `${initialHeight * initialScale}px`);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'low-power',
      });
    } catch (error) {
      setStatus('error');
      options.current.onError?.(error instanceof Error ? error : new Error('WebGL is unavailable.'));
      return undefined;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = shadow;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 20);
    camera.position.set(0, 0, 4.2);

    const hemiLight = new THREE.HemisphereLight(0xf6f8fc, 0x262932, 0.95);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, finite(lightIntensity, 1.8));
    const angleRad = (finite(lightAngle, -35) * Math.PI) / 180;
    keyLight.position.set(Math.sin(angleRad) * 3.5, Math.cos(angleRad) * 3.5, 4.0);
    if (shadow) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(512, 512);
      keyLight.shadow.radius = 4;
      keyLight.shadow.bias = -0.0005;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xcbd5e1, 0.55);
    rimLight.position.set(-2.5, -1.8, 2.2);
    scene.add(rimLight);

    const paperWidth = Math.max(1, finite(width, 320));
    const paperHeight = Math.max(1, finite(height, 400));
    const aspect = paperHeight / paperWidth;
    const shortSide = Math.min(1, aspect);
    const resolution = Math.round(clamp(finite(detail, 64) / 4, 8, 20));
    const columns = Math.max(8, Math.round(resolution / Math.max(1, aspect)));
    const rows = Math.max(8, Math.round(resolution * Math.min(1, aspect)));
    const rng = randomSource(finite(seed, 7));
    const sharpness = clamp(finite(foldSharpness, 0.6), 0, 1);
    const foldTotal = Math.round(clamp(finite(foldCount, 6), 3, 16));
    const depth = clamp(finite(wrinkleDepth, 0.65), 0, 2);
    const count = (columns + 1) * (rows + 1);
    const original = new Float32Array(count * 3);
    const positions = new Float32Array(count * 3);
    const uvs = new Float32Array(count * 2);
    const curl = new Float32Array(count);
    const textureStrength = clamp(finite(paperTexture, 0.08), 0, 1);
    const indices: number[] = [];

    for (let row = 0; row <= rows; row++) {
      for (let col = 0; col <= columns; col++) {
        const index = row * (columns + 1) + col;
        const u = (col + (col > 0 && col < columns ? (rng() - 0.5) * 0.5 : 0)) / columns;
        const v = (row + (row > 0 && row < rows ? (rng() - 0.5) * 0.5 : 0)) / rows;
        const x = u - 0.5;
        const y = (v - 0.5) * aspect;
        original[index * 3] = x;
        original[index * 3 + 1] = y;
        uvs[index * 2] = u;
        uvs[index * 2 + 1] = v;
        curl[index] =
          shortSide *
          textureStrength *
          (Math.pow(u, 6) * (0.03 + 0.19 * v * v) +
            Math.pow(1 - u, 5) * (0.12 - 0.1 * v) +
            Math.sin(9 * u + 2 * v) * 0.016);
        if (col < columns && row < rows) {
          const a = index;
          const b = index + 1;
          const c = index + columns + 1;
          const d = c + 1;
          if (rng() > 0.5) indices.push(a, b, d, a, d, c);
          else indices.push(a, b, c, b, d, c);
        }
      }
    }

    const pathKey = JSON.stringify([paperWidth, paperHeight, resolution, foldTotal, sharpness, depth, seed]);
    if (pathCache.current?.key !== pathKey) {
      pathCache.current = {
        key: pathKey,
        value: createPaperPath(original, indices, shortSide, foldTotal, sharpness, depth, finite(seed, 7)),
      };
    }
    const paperPath = pathCache.current.value;

    const renderPositions = new Float32Array(indices.length * 3);
    const renderNormals = new Float32Array(indices.length * 3);
    const renderUvs = new Float32Array(indices.length * 2);
    const faceNormals = new Float32Array(indices.length);
    const incidentFaces: number[][] = Array.from({ length: count }, () => []);

    for (let i = 0; i < indices.length; i++) {
      renderUvs[i * 2] = uvs[indices[i] * 2];
      renderUvs[i * 2 + 1] = uvs[indices[i] * 2 + 1];
      incidentFaces[indices[i]].push(Math.floor(i / 3) * 3);
    }

    const geometry = new THREE.BufferGeometry();
    const posAttr = new THREE.BufferAttribute(renderPositions, 3).setUsage(THREE.DynamicDrawUsage);
    const normAttr = new THREE.BufferAttribute(renderNormals, 3).setUsage(THREE.DynamicDrawUsage);
    geometry.setAttribute('position', posAttr);
    geometry.setAttribute('normal', normAttr);
    geometry.setAttribute('uv', new THREE.BufferAttribute(renderUvs, 2));

    const frontMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: clamp(finite(roughness, 0.92), 0, 1),
      metalness: 0.04,
      side: THREE.FrontSide,
    });
    const backMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(paperColor),
      roughness: clamp(finite(roughness, 0.92), 0, 1),
      metalness: 0.02,
      side: THREE.BackSide,
    });

    const paperGroup = new THREE.Group();
    const frontMesh = new THREE.Mesh(geometry, frontMat);
    const backMesh = new THREE.Mesh(geometry, backMat);
    frontMesh.castShadow = shadow;
    frontMesh.receiveShadow = shadow;
    backMesh.castShadow = shadow;
    paperGroup.add(frontMesh, backMesh);
    paperGroup.rotation.z = (finite(rotation, 0) * Math.PI) / 180;
    scene.add(paperGroup);

    const shadowPlaneGeo = new THREE.PlaneGeometry(8, 8);
    const shadowPlaneMat = new THREE.ShadowMaterial({
      opacity: clamp(finite(shadowOpacity, 0.08), 0, 1),
      color: 0x000000,
    });
    const shadowPlane = new THREE.Mesh(shadowPlaneGeo, shadowPlaneMat);
    shadowPlane.position.z = -0.35;
    shadowPlane.receiveShadow = true;
    if (shadow) scene.add(shadowPlane);

    const crumpleSpring = spring(0);
    const posX = spring(0);
    const posY = spring(0);
    const tiltX = spring(0);
    const tiltY = spring(0);
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    let residualCrease = 0;
    let peakCrumple = 0;
    let held = false;
    let pointerId: number | null = null;
    let dragStartX = 0;
    let dragStartY = 0;
    let dragBaseX = 0;
    let dragBaseY = 0;
    let worldScale = 1;
    let pixelsPerUnit = 260;
    let disposed = false;
    let raf = 0;
    let lastTime = performance.now();

    const updateGeometry = (amount: number, creaseMix: number) => {
      const samples = paperPath.samples;
      const clampedAmt = clamp(amount, 0, 1);
      const maxIdx = samples.length - 1;
      const scaled = clampedAmt * maxIdx;
      const i0 = Math.floor(scaled);
      const i1 = Math.min(maxIdx, i0 + 1);
      const frac = scaled - i0;
      const s0 = samples[i0];
      const s1 = samples[i1];
      const creased = paperPath.creased;

      for (let i = 0; i < count; i++) {
        const idx = i * 3;
        const bx = original[idx];
        const by = original[idx + 1];
        const bz = curl[i];
        const fx = s0[idx] + (s1[idx] - s0[idx]) * frac;
        const fy = s0[idx + 1] + (s1[idx + 1] - s0[idx + 1]) * frac;
        const fz = s0[idx + 2] + (s1[idx + 2] - s0[idx + 2]) * frac;
        const cx = creased[idx] - bx;
        const cy = creased[idx + 1] - by;
        const cz = creased[idx + 2];

        positions[idx] = fx + cx * creaseMix * (1 - clampedAmt);
        positions[idx + 1] = fy + cy * creaseMix * (1 - clampedAmt);
        positions[idx + 2] = bz * (1 - clampedAmt) + fz + cz * creaseMix * (1 - clampedAmt);
      }

      for (let i = 0; i < indices.length; i += 3) {
        const a = indices[i] * 3;
        const b = indices[i + 1] * 3;
        const c = indices[i + 2] * 3;
        const ax = positions[a],
          ay = positions[a + 1],
          az = positions[a + 2];
        const bx = positions[b] - ax,
          by = positions[b + 1] - ay,
          bz = positions[b + 2] - az;
        const cx = positions[c] - ax,
          cy = positions[c + 1] - ay,
          cz = positions[c + 2] - az;
        let nx = by * cz - bz * cy;
        let ny = bz * cx - bx * cz;
        let nz = bx * cy - by * cx;
        const len = Math.hypot(nx, ny, nz) || 1;
        nx /= len;
        ny /= len;
        nz /= len;
        faceNormals[i] = nx;
        faceNormals[i + 1] = ny;
        faceNormals[i + 2] = nz;

        renderPositions[i * 3] = positions[a];
        renderPositions[i * 3 + 1] = positions[a + 1];
        renderPositions[i * 3 + 2] = positions[a + 2];
        renderPositions[(i + 1) * 3] = positions[b];
        renderPositions[(i + 1) * 3 + 1] = positions[b + 1];
        renderPositions[(i + 1) * 3 + 2] = positions[b + 2];
        renderPositions[(i + 2) * 3] = positions[c];
        renderPositions[(i + 2) * 3 + 1] = positions[c + 1];
        renderPositions[(i + 2) * 3 + 2] = positions[c + 2];
      }

      const blend = 1 - sharpness * 0.65;
      for (let i = 0; i < indices.length; i++) {
        const fBase = Math.floor(i / 3) * 3;
        let nx = faceNormals[fBase];
        let ny = faceNormals[fBase + 1];
        let nz = faceNormals[fBase + 2];
        if (blend > 0.05) {
          const faces = incidentFaces[indices[i]];
          let sx = 0,
            sy = 0,
            sz = 0;
          for (let k = 0; k < faces.length; k++) {
            const ff = faces[k];
            sx += faceNormals[ff];
            sy += faceNormals[ff + 1];
            sz += faceNormals[ff + 2];
          }
          const sl = Math.hypot(sx, sy, sz) || 1;
          nx = nx * (1 - blend) + (sx / sl) * blend;
          ny = ny * (1 - blend) + (sy / sl) * blend;
          nz = nz * (1 - blend) + (sz / sl) * blend;
          const nl = Math.hypot(nx, ny, nz) || 1;
          nx /= nl;
          ny /= nl;
          nz /= nl;
        }
        renderNormals[i * 3] = nx;
        renderNormals[i * 3 + 1] = ny;
        renderNormals[i * 3 + 2] = nz;
      }

      posAttr.needsUpdate = true;
      normAttr.needsUpdate = true;
      geometry.computeBoundingSphere();
    };

    const resize = () => {
      const rw = Math.max(1, root.clientWidth);
      const rh = Math.max(1, root.clientHeight);
      renderer.setSize(rw, rh, false);
      camera.aspect = rw / rh;
      camera.updateProjectionMatrix();

      const viewHeight = 2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;
      const viewWidth = viewHeight * camera.aspect;
      pixelsPerUnit = rh / viewHeight;

      const desiredW = (Math.min(paperWidth, rw - 48) / rw) * viewWidth;
      const desiredH = (Math.min(paperHeight, rh - 48) / rh) * viewHeight;
      worldScale = Math.min(desiredW, desiredH / aspect);
      paperGroup.scale.setScalar(worldScale);

      const scaleCss = Math.min(1, Math.max(1, rw - 48) / paperWidth, Math.max(1, rh - 48) / paperHeight);
      root.style.setProperty('--pc-image-width', `${paperWidth * scaleCss}px`);
      root.style.setProperty('--pc-image-height', `${paperHeight * scaleCss}px`);
      renderer.render(scene, camera);
    };

    const tick = (now: number) => {
      raf = 0;
      if (disposed) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const opt = options.current;

      const dur = held ? opt.crumpleDuration : opt.releaseDuration;
      const m1 = advance(crumpleSpring, dt, dur, reducedMotion);
      const m2 = advance(posX, dt, held ? 0.14 : 0.42, reducedMotion);
      const m3 = advance(posY, dt, held ? 0.14 : 0.42, reducedMotion);
      const m4 = advance(tiltX, dt, 0.25, reducedMotion);
      const m5 = advance(tiltY, dt, 0.25, reducedMotion);

      paperGroup.position.set(posX.value, posY.value, 0);
      paperGroup.rotation.x = tiltX.value;
      paperGroup.rotation.y = tiltY.value;

      updateGeometry(crumpleSpring.value, residualCrease);
      renderer.render(scene, camera);

      if (m1 || m2 || m3 || m4 || m5 || held) {
        raf = requestAnimationFrame(tick);
      }
    };

    const wake = () => {
      if (!raf && !disposed) {
        lastTime = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };

    const emitState = (s: PaperCrumpleState) => {
      options.current.onStateChange?.(s);
    };

    const beginHold = (clientX: number, clientY: number, pId: number | null) => {
      if (options.current.disabled || held) return;
      held = true;
      pointerId = pId;
      dragStartX = clientX;
      dragStartY = clientY;
      dragBaseX = posX.value;
      dragBaseY = posY.value;
      hit.dataset.held = 'true';
      hit.setAttribute('aria-pressed', 'true');
      crumpleSpring.target = clamp(options.current.crumpleAmount, 0, 1);
      emitState('holding');
      wake();
    };

    const endHold = () => {
      if (!held) return;
      held = false;
      pointerId = null;
      hit.dataset.held = 'false';
      hit.setAttribute('aria-pressed', 'false');
      const opt = options.current;
      peakCrumple = Math.max(peakCrumple, crumpleSpring.value);

      if (opt.releaseBehavior === 'stay') {
        crumpleSpring.target = crumpleSpring.value;
        emitState('crumpled');
      } else if (opt.releaseBehavior === 'creased') {
        crumpleSpring.target = 0;
        residualCrease = Math.min(1, Math.max(residualCrease, peakCrumple * clamp(opt.creaseStrength, 0, 1) * 3.2));
        emitState('creased');
      } else {
        crumpleSpring.target = 0;
        residualCrease = 0;
        emitState('flat');
      }

      if (opt.returnToOrigin || opt.releaseBehavior !== 'stay') {
        posX.target = 0;
        posY.target = 0;
      }
      tiltX.target = 0;
      tiltY.target = 0;
      wake();
    };

    resetRef.current = () => {
      held = false;
      pointerId = null;
      residualCrease = 0;
      peakCrumple = 0;
      crumpleSpring.target = 0;
      posX.target = 0;
      posY.target = 0;
      tiltX.target = 0;
      tiltY.target = 0;
      hit.dataset.held = 'false';
      hit.setAttribute('aria-pressed', 'false');
      emitState('flat');
      wake();
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 || options.current.disabled) return;
      try {
        hit.setPointerCapture(e.pointerId);
      } catch {
        // Ignore capture failure on synthetic events
      }
      beginHold(e.clientX, e.clientY, e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!held || pointerId !== e.pointerId || !options.current.draggable) return;
      const opt = options.current;
      const dxPx = e.clientX - dragStartX;
      const dyPx = e.clientY - dragStartY;
      const limit = Math.max(20, finite(opt.dragRadius, 180));
      const clampedX = clamp(dragBaseX + dxPx / pixelsPerUnit, -limit / pixelsPerUnit, limit / pixelsPerUnit);
      const clampedY = clamp(dragBaseY - dyPx / pixelsPerUnit, -limit / pixelsPerUnit, limit / pixelsPerUnit);
      posX.target = clampedX;
      posY.target = clampedY;
      const maxTiltRad = (clamp(finite(opt.dragRotation, 10), 0, 40) * Math.PI) / 180;
      tiltY.target = clamp(dxPx / 160, -1, 1) * maxTiltRad;
      tiltX.target = clamp(dyPx / 160, -1, 1) * maxTiltRad;
      wake();
    };

    const onPointerUp = (e: PointerEvent) => {
      if (pointerId !== e.pointerId) return;
      try {
        if (hit.hasPointerCapture(e.pointerId)) hit.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
      endHold();
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (options.current.disabled) return;
      if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
        e.preventDefault();
        beginHold(0, 0, null);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter') endHold();
    };

    let frontTex: THREE.CanvasTexture | null = null;
    let backTex: THREE.CanvasTexture | null = null;

    const img = new Image();
    const isRemote = /^https?:\/\//i.test(src) && !src.startsWith(window.location.origin);
    if (isRemote) img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (disposed) return;
      frontTex = composeImageTexture(img, paperWidth, paperHeight, imageFit, textureStrength, paperColor, seed);
      frontMat.map = frontTex;
      frontMat.needsUpdate = true;
      updateGeometry(0, 0);
      setStatus('ready');
      hit.disabled = Boolean(options.current.disabled);
      resize();
      wake();
    };
    img.onerror = () => {
      if (disposed) return;
      setStatus('error');
      options.current.onError?.(new Error(`Unable to load PaperCrumple image: ${src}`));
    };
    img.src = src;

    if (backSrc) {
      const bImg = new Image();
      if (/^https?:\/\//i.test(backSrc) && !backSrc.startsWith(window.location.origin)) {
        bImg.crossOrigin = 'anonymous';
      }
      bImg.onload = () => {
        if (disposed) return;
        backTex = composeImageTexture(bImg, paperWidth, paperHeight, imageFit, textureStrength, paperColor, seed + 17);
        backMat.map = backTex;
        backMat.color.setHex(0xffffff);
        backMat.needsUpdate = true;
        renderer.render(scene, camera);
      };
      bImg.src = backSrc;
    }

    const ro = new ResizeObserver(resize);
    ro.observe(root);

    hit.addEventListener('pointerdown', onPointerDown);
    hit.addEventListener('pointermove', onPointerMove);
    hit.addEventListener('pointerup', onPointerUp);
    hit.addEventListener('pointercancel', onPointerUp);
    hit.addEventListener('keydown', onKeyDown);
    hit.addEventListener('keyup', onKeyUp);
    hit.addEventListener('blur', endHold);

    return () => {
      disposed = true;
      if (raf) cancelAnimationFrame(raf);
      ro.disconnect();
      hit.removeEventListener('pointerdown', onPointerDown);
      hit.removeEventListener('pointermove', onPointerMove);
      hit.removeEventListener('pointerup', onPointerUp);
      hit.removeEventListener('pointercancel', onPointerUp);
      hit.removeEventListener('keydown', onKeyDown);
      hit.removeEventListener('keyup', onKeyUp);
      hit.removeEventListener('blur', endHold);
      frontTex?.dispose();
      backTex?.dispose();
      frontMat.dispose();
      backMat.dispose();
      geometry.dispose();
      shadowPlaneGeo.dispose();
      shadowPlaneMat.dispose();
      renderer.dispose();
    };
  }, [
    src,
    backSrc,
    width,
    height,
    imageFit,
    foldCount,
    foldSharpness,
    wrinkleDepth,
    paperColor,
    roughness,
    paperTexture,
    lightIntensity,
    lightAngle,
    shadow,
    shadowOpacity,
    rotation,
    seed,
    detail,
  ]);

  useEffect(() => {
    resetRef.current();
  }, [resetKey]);

  return (
    <div
      ref={rootRef}
      className={`paper-crumple${className ? ` ${className}` : ''}`}
      style={{ height: sceneHeight, ...style }}
    >
      {status === 'error' ? (
        <img src={src} alt={alt} className="paper-crumple__fallback" />
      ) : (
        <canvas ref={canvasRef} className="paper-crumple__canvas" aria-hidden="true" />
      )}
      <button
        ref={hitRef}
        type="button"
        className="paper-crumple__hit"
        aria-label={`Press and hold to crumple: ${alt}`}
        aria-pressed="false"
        disabled={disabled || status !== 'ready'}
      />
    </div>
  );
};

export default PaperCrumple;
