import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import cyberCoreFallbackImg from '../assets/images/cyber_core_gallery_1797934447652.jpg';

interface WorldCanvasProps {
  orbitMode: 'scroll' | 'free';
  scrollProgressRef: React.MutableRefObject<number>;
  motionEnabled: boolean;
  motionSpeed: number;
  motionIntensity: number;
  reducedMotion: boolean;
}

const _dummy = new THREE.Object3D();
const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();
const _tmpColor = new THREE.Color();

function createDialFloorTexture(): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const cx = size / 2;
    const cy = size / 2;
    ctx.clearRect(0, 0, size, size);

    // Subtle concentric chrome blueprint rings
    const radii = [150, 230, 310, 390, 465];
    radii.forEach((r, idx) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = idx % 2 === 0 ? 'rgba(245, 247, 250, 0.20)' : 'rgba(180, 188, 200, 0.11)';
      ctx.lineWidth = idx === 2 ? 2.0 : 1.0;
      ctx.stroke();
    });

    // 72 precision degree tick marks
    for (let i = 0; i < 72; i++) {
      const angle = (i / 72) * Math.PI * 2;
      const isMajor = i % 6 === 0;
      const rIn = isMajor ? 368 : 380;
      const rOut = 396;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(angle) * rIn, cy + Math.sin(angle) * rIn);
      ctx.lineTo(cx + Math.cos(angle) * rOut, cy + Math.sin(angle) * rOut);
      ctx.strokeStyle = isMajor ? 'rgba(255, 255, 255, 0.42)' : 'rgba(200, 205, 214, 0.16)';
      ctx.lineWidth = isMajor ? 2.0 : 1;
      ctx.stroke();
    }

    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 165, cy + Math.sin(a) * 165);
      ctx.lineTo(cx + Math.cos(a) * 290, cy + Math.sin(a) * 290);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 12, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(3, 5, 10, 0.72)');
    grad.addColorStop(0.55, 'rgba(3, 5, 10, 0.28)');
    grad.addColorStop(1, 'rgba(3, 5, 10, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export const WorldCanvas: React.FC<WorldCanvasProps> = ({
  orbitMode,
  scrollProgressRef,
  motionEnabled,
  motionSpeed,
  motionIntensity,
  reducedMotion,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [fallbackMode, setFallbackMode] = useState(false);

  // Store mutable React props in refs so the WebGL canvas is never torn down on state changes
  const propsRef = useRef({
    orbitMode,
    motionEnabled,
    motionSpeed,
    motionIntensity,
    reducedMotion,
  });
  propsRef.current = {
    orbitMode,
    motionEnabled,
    motionSpeed,
    motionIntensity,
    reducedMotion,
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const isMobile =
      width < 768 ||
      (typeof navigator !== 'undefined' &&
        typeof navigator.hardwareConcurrency === 'number' &&
        navigator.hardwareConcurrency <= 4);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isMobile,
        powerPreference: isMobile ? 'low-power' : 'high-performance',
        alpha: false,
      });
    } catch {
      setFallbackMode(true);
      return;
    }

    // Detect software WebGL directly from the single active context (no extra probe context)
    const isSoftwareGl = (() => {
      try {
        const gl = renderer.getContext();
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param) || '');
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const enableHeavyFx = !isSoftwareGl && !isMobile;

    renderer.setSize(width, height);
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, isMobile ? 1.0 : 1.5)
    );
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.shadowMap.enabled = enableHeavyFx;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.setAttribute('aria-hidden', 'true');
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setFallbackMode(true);
    };
    const onContextRestored = () => {
      setFallbackMode(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const scene = new THREE.Scene();
    const initialBg = 0x060607;
    scene.background = new THREE.Color(initialBg);
    scene.fog = new THREE.FogExp2(initialBg, 0.048);

    // Studio environment reflections on desktop GPU only (saves heavy mobile startup & RAM)
    let envTex: THREE.Texture | null = null;
    if (enableHeavyFx) {
      try {
        const pmremGenerator = new THREE.PMREMGenerator(renderer);
        envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
        scene.environment = envTex;
        pmremGenerator.dispose();
      } catch {
        envTex = null;
      }
    }

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 80);
    camera.position.set(0, 1.35, 7.6);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 4.2;
    controls.maxDistance = 12.0;
    controls.maxPolarAngle = Math.PI * 0.58;
    controls.minPolarAngle = Math.PI * 0.18;
    controls.enableZoom = propsRef.current.orbitMode === 'free';
    controls.enableRotate = true;
    controls.target.set(0, 0.1, 0);

    let userDragging = false;
    const handleStart = () => {
      userDragging = true;
    };
    const handleEnd = () => {
      userDragging = false;
    };
    controls.addEventListener('start', handleStart);
    controls.addEventListener('end', handleEnd);

    // Monochrome Studio 3-Point Lighting (crisp white key + silver rim + cool graphite fill)
    const hemiLight = new THREE.HemisphereLight(0xf2f4f8, 0x0d0e11, 0.95);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.5);
    keyLight.position.set(5.5, 7.5, 5.2);
    if (enableHeavyFx) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(512, 512);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 22;
      keyLight.shadow.camera.left = -6;
      keyLight.shadow.camera.right = 6;
      keyLight.shadow.camera.top = 6;
      keyLight.shadow.camera.bottom = -6;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const cyanRim = new THREE.DirectionalLight(0xe5e9f0, 2.0);
    cyanRim.position.set(-6.0, 2.2, -5.0);
    scene.add(cyanRim);

    const violetFill = new THREE.DirectionalLight(0x9aa3b2, 0.85);
    violetFill.position.set(3.2, -2.5, -5.5);
    scene.add(violetFill);

    if (enableHeavyFx) {
      RectAreaLightUniformsLib.init();
      const softbox = new THREE.RectAreaLight(0xffffff, 2.9, 4.8, 1.1);
      softbox.position.set(0, 4.8, 2.8);
      softbox.lookAt(0, 0, 0);
      scene.add(softbox);
    }

    // Track disposables cleanly
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const textures: THREE.Texture[] = [];

    // Shared Monochrome PBR Materials (matte black, dark graphite, brushed liquid chrome)
    const darkTitaniumMat = new THREE.MeshStandardMaterial({
      color: 0x17191d,
      metalness: 0.88,
      roughness: 0.36,
    });
    const brushedSilverMat = new THREE.MeshStandardMaterial({
      color: 0xe6e9ef,
      metalness: 0.98,
      roughness: 0.12,
    });
    const slateMatteMat = new THREE.MeshStandardMaterial({
      color: 0x0c0d0f,
      metalness: 0.2,
      roughness: 0.78,
    });
    const electricBlueGlowMat = new THREE.MeshStandardMaterial({
      color: 0xdde2ea,
      emissive: 0xaab4c2,
      emissiveIntensity: 0.85,
      metalness: 0.85,
      roughness: 0.18,
    });
    const cyanOpticalMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xdbe2ec,
      emissiveIntensity: 1.3,
      metalness: 0.55,
      roughness: 0.1,
    });
    const violetAccentMat = new THREE.MeshStandardMaterial({
      color: 0x454b56,
      emissive: 0x242830,
      emissiveIntensity: 0.5,
      metalness: 0.92,
      roughness: 0.24,
    });
    const crystalShellMat = new THREE.MeshPhysicalMaterial({
      color: 0xf4f6f9,
      metalness: 0.14,
      roughness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
    });
    materials.push(
      darkTitaniumMat,
      brushedSilverMat,
      slateMatteMat,
      electricBlueGlowMat,
      cyanOpticalMat,
      violetAccentMat,
      crystalShellMat
    );

    // HERO COMPOSITE GROUP: Cyber-Orbital Astrolabe & Sonic Core
    const heroGroup = new THREE.Group();
    heroGroup.position.set(0, 0.2, 0);
    scene.add(heroGroup);

    // 1. Outer precision degree gimbal ring (matte dark titanium)
    const outerRingGroup = new THREE.Group();
    const ringSeg = isMobile ? 56 : 84;
    const outerTorusGeo = new THREE.TorusGeometry(2.15, 0.085, isMobile ? 14 : 20, ringSeg);
    const outerTorus = new THREE.Mesh(outerTorusGeo, darkTitaniumMat);
    outerTorus.castShadow = enableHeavyFx;
    outerTorus.receiveShadow = enableHeavyFx;
    outerRingGroup.add(outerTorus);

    // Outer recessed electric-blue optical ring inlay
    const outerInlayGeo = new THREE.TorusGeometry(2.15, 0.018, 12, 96);
    const outerInlay = new THREE.Mesh(outerInlayGeo, electricBlueGlowMat);
    outerInlay.position.z = 0.08;
    outerRingGroup.add(outerInlay);
    const outerInlayBack = new THREE.Mesh(outerInlayGeo, electricBlueGlowMat);
    outerInlayBack.position.z = -0.08;
    outerRingGroup.add(outerInlayBack);

    // Instanced degree notch fins around outer ring (24 precision ticks)
    const notchGeo = new THREE.BoxGeometry(0.06, 0.22, 0.14);
    const notchInst = new THREE.InstancedMesh(notchGeo, brushedSilverMat, 24);
    for (let i = 0; i < 24; i++) {
      const angle = (i / 24) * Math.PI * 2;
      _dummy.position.set(Math.cos(angle) * 2.24, Math.sin(angle) * 2.24, 0);
      _dummy.rotation.set(0, 0, angle - Math.PI / 2);
      const scale = i % 6 === 0 ? 1.45 : 0.85;
      _dummy.scale.set(1, scale, 1);
      _dummy.updateMatrix();
      notchInst.setMatrixAt(i, _dummy.matrix);
    }
    notchInst.computeBoundingSphere();
    outerRingGroup.add(notchInst);
    heroGroup.add(outerRingGroup);

    // 2. Mid brushed metallic silver gyro ring
    const midRingGroup = new THREE.Group();
    const midTorusGeo = new THREE.TorusGeometry(1.62, 0.072, isMobile ? 14 : 20, isMobile ? 52 : 76);
    const midTorus = new THREE.Mesh(midTorusGeo, brushedSilverMat);
    midTorus.castShadow = enableHeavyFx;
    midRingGroup.add(midTorus);

    // Mid accent collars (4 cardinal locks)
    const collarGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.28, 16);
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      const collar = new THREE.Mesh(collarGeo, i % 2 === 0 ? darkTitaniumMat : violetAccentMat);
      collar.position.set(Math.cos(a) * 1.62, Math.sin(a) * 1.62, 0);
      collar.rotation.z = a;
      midRingGroup.add(collar);
    }
    heroGroup.add(midRingGroup);

    // 3. Inner counter-rotating cyan harmonic collar with radial struts
    const innerRingGroup = new THREE.Group();
    const innerTorusGeo = new THREE.TorusGeometry(1.12, 0.048, 20, 72);
    const innerTorus = new THREE.Mesh(innerTorusGeo, darkTitaniumMat);
    innerRingGroup.add(innerTorus);

    const innerCyanGeo = new THREE.TorusGeometry(1.12, 0.016, 12, 72);
    const innerCyan = new THREE.Mesh(innerCyanGeo, cyanOpticalMat);
    innerRingGroup.add(innerCyan);

    // 6 radial precision bridge struts connecting collar toward core
    const strutGeo = new THREE.CylinderGeometry(0.018, 0.028, 0.44, 12);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const strut = new THREE.Mesh(strutGeo, brushedSilverMat);
      strut.position.set(Math.cos(a) * 0.88, Math.sin(a) * 0.88, 0);
      strut.rotation.z = a + Math.PI / 2;
      innerRingGroup.add(strut);
    }
    heroGroup.add(innerRingGroup);

    // 4. Central LatheGeometry spindle housing (obsidian + metallic bevels)
    const lathePoints = [
      new THREE.Vector2(0.02, -0.78),
      new THREE.Vector2(0.18, -0.72),
      new THREE.Vector2(0.28, -0.52),
      new THREE.Vector2(0.14, -0.34),
      new THREE.Vector2(0.56, -0.22),
      new THREE.Vector2(0.62, 0.0),
      new THREE.Vector2(0.56, 0.22),
      new THREE.Vector2(0.14, 0.34),
      new THREE.Vector2(0.28, 0.52),
      new THREE.Vector2(0.18, 0.72),
      new THREE.Vector2(0.02, 0.78),
    ];
    const spindleGeo = new THREE.LatheGeometry(lathePoints, 32);
    const spindleMesh = new THREE.Mesh(spindleGeo, darkTitaniumMat);
    spindleMesh.castShadow = !isSoftwareGl;
    heroGroup.add(spindleMesh);

    // 5. Sonic Core Crystal (Audio FFT reactive center)
    const coreGeo = new THREE.OctahedronGeometry(0.42, 0);
    const coreMesh = new THREE.Mesh(coreGeo, cyanOpticalMat);
    heroGroup.add(coreMesh);

    const crystalShellGeo = new THREE.IcosahedronGeometry(0.68, 1);
    const crystalShell = new THREE.Mesh(crystalShellGeo, crystalShellMat);
    crystalShell.renderOrder = 3;
    heroGroup.add(crystalShell);

    // 6. Grounded Pedestal Base Ring & Studio Dial Floor
    const pedestalGeo = new THREE.TorusGeometry(1.75, 0.09, 16, 72);
    const pedestalMesh = new THREE.Mesh(pedestalGeo, slateMatteMat);
    pedestalMesh.rotation.x = Math.PI / 2;
    pedestalMesh.position.y = -2.28;
    pedestalMesh.receiveShadow = !isSoftwareGl;
    scene.add(pedestalMesh);

    const pedestalTrimGeo = new THREE.TorusGeometry(1.75, 0.015, 10, 72);
    const pedestalTrim = new THREE.Mesh(pedestalTrimGeo, electricBlueGlowMat);
    pedestalTrim.rotation.x = Math.PI / 2;
    pedestalTrim.position.y = -2.20;
    scene.add(pedestalTrim);

    // Grounded Dial Plane
    const dialTex = createDialFloorTexture();
    dialTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const dialGeo = new THREE.PlaneGeometry(11.5, 11.5);
    const dialMat = new THREE.MeshStandardMaterial({
      map: dialTex,
      transparent: true,
      roughness: 0.75,
      metalness: 0.2,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
      depthWrite: false,
    });
    const dialFloor = new THREE.Mesh(dialGeo, dialMat);
    dialFloor.rotation.x = -Math.PI / 2;
    dialFloor.position.y = -2.35;
    dialFloor.receiveShadow = !isSoftwareGl;
    scene.add(dialFloor);
    materials.push(dialMat);
    textures.push(dialTex);

    // Soft radial contact shadow beneath hero sculpture
    const shadowTex = createContactShadowTexture();
    const shadowGeo = new THREE.PlaneGeometry(6.2, 6.2);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.62,
    });
    const contactShadow = new THREE.Mesh(shadowGeo, shadowMat);
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = -2.33;
    scene.add(contactShadow);
    materials.push(shadowMat);
    textures.push(shadowTex);

    // Matte studio ground receiver
    const floorGeo = new THREE.CircleGeometry(28, 64);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x0a0b0d,
      roughness: 0.92,
      metalness: 0.08,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -2.38;
    floor.receiveShadow = !isSoftwareGl;
    scene.add(floor);
    materials.push(floorMat);

    // 7. InstancedMesh Orbital Data Constellation (scaled for smooth mobile FPS)
    const nodeCount = isMobile ? 56 : 112;
    const nodeGeo = new THREE.OctahedronGeometry(0.055, 0);
    const nodeMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      metalness: 0.82,
      roughness: 0.22,
      emissive: 0x10284e,
      emissiveIntensity: 0.45,
    });
    const nodeInst = new THREE.InstancedMesh(nodeGeo, nodeMat, nodeCount);
    const nodeAngles = new Float32Array(nodeCount);
    const nodeRadii = new Float32Array(nodeCount);
    const nodeHeights = new Float32Array(nodeCount);
    const nodeSpeeds = new Float32Array(nodeCount);
    const nodeScales = new Float32Array(nodeCount);

    for (let i = 0; i < nodeCount; i++) {
      nodeAngles[i] = (i / nodeCount) * Math.PI * 2 * 3 + Math.random() * 0.4;
      nodeRadii[i] = 2.85 + Math.random() * 4.2;
      nodeHeights[i] = (Math.random() - 0.5) * 4.6;
      nodeSpeeds[i] = (0.08 + Math.random() * 0.16) * (i % 2 === 0 ? 1 : -1);
      nodeScales[i] = 0.6 + Math.random() * 1.15;

      const palettePick = i % 4;
      if (palettePick === 0) _tmpColor.setHex(0xffffff);
      else if (palettePick === 1) _tmpColor.setHex(0xc8cdd6);
      else if (palettePick === 2) _tmpColor.setHex(0x6d7480);
      else _tmpColor.setHex(0x9ea7b3);
      nodeInst.setColorAt(i, _tmpColor);
    }
    if (nodeInst.instanceColor) nodeInst.instanceColor.needsUpdate = true;
    nodeInst.frustumCulled = false;
    scene.add(nodeInst);
    materials.push(nodeMat);

    geometries.push(
      outerTorusGeo,
      outerInlayGeo,
      notchGeo,
      midTorusGeo,
      collarGeo,
      innerTorusGeo,
      innerCyanGeo,
      strutGeo,
      spindleGeo,
      coreGeo,
      crystalShellGeo,
      pedestalGeo,
      pedestalTrimGeo,
      dialGeo,
      shadowGeo,
      floorGeo,
      nodeGeo
    );

    // Pre-warm shaders on desktop GPU only (avoids blocking mobile initial paint)
    if (enableHeavyFx) {
      renderer.compile(scene, camera);
    }

    // Track pointer for subtle bounded parallax
    let pointerX = 0;
    let pointerY = 0;
    const onPointerMove = (e: PointerEvent) => {
      pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      pointerY = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // Pause animation completely when browser tab hidden
    let tabVisible = !document.hidden;
    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();
    let elapsed = 0;

    const onVisibility = () => {
      tabVisible = !document.hidden;
      if (tabVisible && !disposed) {
        lastTime = performance.now();
        if (isSoftwareGl) afterDraw(tick);
        else frameId = requestAnimationFrame(tick);
      } else {
        cancelAnimationFrame(frameId);
        window.clearTimeout(frameId);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 90);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 6);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 85);
        }
      };
      frameId = window.setTimeout(poll, 6);
    }

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const {
        orbitMode: curMode,
        motionEnabled: curMotion,
        motionSpeed: curSpeed,
        motionIntensity: curIntensity,
        reducedMotion: curReduced,
      } = propsRef.current;

      const activeMotion = curMotion && !curReduced;
      const speedMult = activeMotion ? curSpeed : 0;
      const intensityMult = activeMotion ? curIntensity : 0;
      elapsed += dt * (activeMotion ? speedMult : 0);

      // Keep atmosphere locked to matte black obsidian & crisp chrome lighting
      _tmpColor.setHex(0x060607);
      (scene.background as THREE.Color).lerp(_tmpColor, 1 - Math.exp(-5 * dt));
      (scene.fog as THREE.FogExp2).color.copy(scene.background as THREE.Color);
      floorMat.color.lerp(_tmpColor.setHex(0x0a0b0d), 1 - Math.exp(-5 * dt));
      hemiLight.intensity = 0.92;
      keyLight.intensity = 2.45;

      controls.enableZoom = curMode === 'free';

      // Unmistakable full 360°+ scroll-scrubbed orbital camera & exploded chrome rings
      const scrollP = Math.max(0, Math.min(1, scrollProgressRef.current));
      if (curMode === 'scroll' && !userDragging && !curReduced) {
        const azimuth = scrollP * Math.PI * 2.5 + pointerX * 0.14 * intensityMult;
        // Pull closer during the dedicated 360° showcase band (around 0.12 - 0.36 scroll)
        const closePeak = Math.exp(-Math.pow((scrollP - 0.24) / 0.16, 2));
        const radius = 7.9 - closePeak * 2.25 - Math.sin(scrollP * Math.PI * 2) * 0.5;
        const camY = 1.05 + Math.sin(scrollP * Math.PI * 2) * 0.95 + pointerY * 0.22 * intensityMult;

        _targetPos.set(Math.sin(azimuth) * radius, camY, Math.cos(azimuth) * radius);
        camera.position.lerp(_targetPos, 1 - Math.exp(-4.0 * dt));

        // Slightly shift off-center only in Hero so text & portrait breathe; dead-center in 360° showcase
        const lookX = scrollP < 0.08 ? -0.35 : 0;
        const lookY = 0.08;
        _targetLook.set(lookX, lookY, 0);
        controls.target.lerp(_targetLook, 1 - Math.exp(-4.0 * dt));
        camera.rotation.z = THREE.MathUtils.damp(camera.rotation.z, 0, 6, dt);
      }

      controls.update();

      // Bright liquid-chrome core presence peaking during the 360° reveal
      const revealGlow = Math.exp(-Math.pow((scrollP - 0.24) / 0.18, 2));
      cyanOpticalMat.emissiveIntensity = 1.25 + revealGlow * 0.95;
      electricBlueGlowMat.emissiveIntensity = 1.05 + revealGlow * 0.7;

      const explodeSpread = revealGlow * 0.78 + Math.sin(scrollP * Math.PI) * 0.28;

      if (activeMotion) {
        heroGroup.rotation.y = scrollP * Math.PI * 2.4 + elapsed * 0.09;
        heroGroup.rotation.x = Math.sin(scrollP * Math.PI * 2) * 0.24;

        outerRingGroup.rotation.y = elapsed * 0.16 + scrollP * Math.PI * 2.2;
        outerRingGroup.rotation.x = 0.28 + scrollP * 1.65;
        outerRingGroup.scale.setScalar(1 + explodeSpread * 0.22);

        midRingGroup.rotation.x = -elapsed * 0.22 + 0.55 - scrollP * Math.PI * 1.8;
        midRingGroup.rotation.z = elapsed * 0.14 + scrollP * Math.PI * 1.4;
        midRingGroup.scale.setScalar(1 + explodeSpread * 0.3);

        innerRingGroup.rotation.y = -elapsed * 0.32 - scrollP * Math.PI * 3.0;
        innerRingGroup.rotation.z = -elapsed * 0.22 + scrollP * Math.PI * 2.0;

        coreMesh.rotation.y = elapsed * 0.48 + scrollP * Math.PI * 4.0;
        coreMesh.rotation.x = elapsed * 0.28;
        crystalShell.rotation.y = -elapsed * 0.18 - scrollP * Math.PI * 1.5;
        spindleMesh.rotation.y = elapsed * 0.18 + scrollP * Math.PI * 2.0;
      }

      // Orbiting chrome dust shards
      for (let i = 0; i < nodeCount; i++) {
        const a = nodeAngles[i] + elapsed * nodeSpeeds[i] * 0.55 + scrollP * 1.2;
        const r = nodeRadii[i] + explodeSpread * 0.9;
        const y = nodeHeights[i] + Math.sin(elapsed * 0.45 + i) * 0.12;
        _dummy.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
        _dummy.rotation.set(a * 0.5, a, 0);
        _dummy.scale.setScalar(nodeScales[i]);
        _dummy.updateMatrix();
        nodeInst.setMatrixAt(i, _dummy.matrix);
      }
      nodeInst.instanceMatrix.needsUpdate = true;

      if (!tabVisible) return;
      renderer.render(scene, camera);

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
      controls.removeEventListener('start', handleStart);
      controls.removeEventListener('end', handleEnd);
      controls.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      envTex?.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [scrollProgressRef]);

  return (
    <div
      className="fixed inset-0 z-0 overflow-hidden"
      style={{ pointerEvents: orbitMode === 'free' ? 'auto' : 'none' }}
    >
      {fallbackMode ? (
        <div className="relative h-full w-full bg-[#060607]">
          <img
            src={cyberCoreFallbackImg}
            alt="Static fallback render of ANAMOL orbital centerpiece"
            className="h-full w-full object-cover opacity-50 grayscale-[82%] contrast-[1.08]"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#060607]/70 via-transparent to-[#060607]" />
        </div>
      ) : (
        <div ref={mountRef} className="h-full w-full" />
      )}

      {/* Light directional vignette scrim keeping the 360° sculpture vivid & prominent */}
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_48%,rgba(6,6,7,0.06)_0%,rgba(6,6,7,0.48)_68%,rgba(6,6,7,0.84)_100%)]"
      />
    </div>
  );
};
