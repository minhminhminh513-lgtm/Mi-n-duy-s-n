import { Pause, Play, RotateCw } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ArtisanRig, buildArtisanModel } from '../three/artisanModel';
import { buildSideCraftProp, createStageFloorTexture } from '../three/artisanProps';

interface CharacterStage360Props {
  characterId: string;
  accentColor: string;
  resetKey?: string | number;
}

interface Disposables {
  geometries: THREE.BufferGeometry[];
  materials: THREE.Material[];
  textures: THREE.Texture[];
}

function makeDisposables(): Disposables {
  return { geometries: [], materials: [], textures: [] };
}

function disposeTracked(d: Disposables) {
  for (const t of d.textures) t.dispose();
  for (const m of d.materials) m.dispose();
  for (const g of d.geometries) g.dispose();
  d.textures.length = 0;
  d.materials.length = 0;
  d.geometries.length = 0;
}

function detectSoftwareGl(gl: WebGLRenderingContext | WebGL2RenderingContext): boolean {
  try {
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    if (!dbg) return false;
    const renderer = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) ?? '');
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(renderer);
  } catch {
    return false;
  }
}

function createBackdropTexture(accentHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#050b16');
  grad.addColorStop(0.45, '#0e1d34');
  grad.addColorStop(0.78, '#0b1628');
  grad.addColorStop(1, '#040912');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle warm studio radial glow behind the artisan
  const rad = ctx.createRadialGradient(256, 290, 20, 256, 290, 240);
  rad.addColorStop(0, `${accentHex}38`);
  rad.addColorStop(0.55, `${accentHex}14`);
  rad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, 512, 512);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function normalizeAngleDeg(deg: number): number {
  const n = ((Math.round(deg) % 360) + 360) % 360;
  return n === 360 ? 0 : n;
}

/**
 * Interactive real 3D WebGL turntable stage mounting a sculpted realistic Vietnamese
 * craft artisan beside their authentic multi-part 3D workshop tool/prop on a grand
 * double-tier illuminated lacquer pedestal.
 */
export function CharacterStage360({
  characterId,
  accentColor,
  resetKey,
}: CharacterStage360Props) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [angleDeg, setAngleDeg] = useState(0);
  const [autoSpin, setAutoSpin] = useState(true);
  const [webglFailed, setWebglFailed] = useState(false);

  // Shared mutable scene refs so changing character/angle doesn't recreate WebGL context
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const subjectRootRef = useRef<THREE.Group | null>(null);
  const rigRef = useRef<ArtisanRig | null>(null);
  const subjectDisposablesRef = useRef<Disposables>(makeDisposables());
  const stageFloorMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const stageFloorTexRef = useRef<THREE.Texture | null>(null);
  const backdropMatRef = useRef<THREE.MeshBasicMaterial | null>(null);
  const backdropTexRef = useRef<THREE.Texture | null>(null);
  const accentLightRef = useRef<THREE.PointLight | null>(null);
  const maxAnisoRef = useRef<number>(1);
  const isSoftwareGlRef = useRef<boolean>(false);

  const autoSpinRef = useRef(true);
  const snapTargetAzimuthRef = useRef<number | null>(null);
  const lastReportedDegRef = useRef<number>(0);

  useEffect(() => {
    autoSpinRef.current = autoSpin;
  }, [autoSpin]);

  // One-time WebGL renderer, lighting, RoomEnvironment, backdrop, pedestal & loop setup
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      const probeCanvas = document.createElement('canvas');
      const glProbe = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
      if (!glProbe) {
        setWebglFailed(true);
        return;
      }
      const isSoftware = detectSoftwareGl(glProbe);
      isSoftwareGlRef.current = isSoftware;

      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftware,
        powerPreference: isSoftware ? 'default' : 'high-performance',
        alpha: false,
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const isSoftware = isSoftwareGlRef.current;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.02;
    renderer.setPixelRatio(isSoftware ? 1 : Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.shadowMap.enabled = !isSoftware;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 290);
    renderer.setSize(width, height, false);
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;
    maxAnisoRef.current = renderer.capabilities.getMaxAnisotropy() || 1;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#08111e');
    scene.fog = new THREE.FogExp2('#08111e', 0.032);
    sceneRef.current = scene;

    // Studio IBL reflections so porcelain, bronze, gold & lacquer gleam on every device
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 45);
    camera.position.set(0.08, 1.14, 3.18);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0.06, 0.68, 0);
    controls.enablePan = false;
    controls.enableDamping = !isSoftware;
    controls.dampingFactor = 0.07;
    controls.minDistance = 1.65;
    controls.maxDistance = 7.4;
    controls.minPolarAngle = 0.48;
    controls.maxPolarAngle = 1.62;
    controls.update();
    controlsRef.current = controls;

    // Cancel auto-spin and snap animations immediately when user grabs the stage
    const handleControlStart = () => {
      snapTargetAzimuthRef.current = null;
      if (autoSpinRef.current) {
        autoSpinRef.current = false;
        setAutoSpin(false);
      }
    };
    controls.addEventListener('start', handleControlStart);

    // Cozy balanced studio lighting rig — gentle on muted heritage colors
    const hemiLight = new THREE.HemisphereLight(0xd4e2f5, 0x452d36, 1.25);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, 2.15);
    keyLight.position.set(2.8, 4.8, 4.4);
    if (!isSoftware) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(512, 512);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 16;
      keyLight.shadow.camera.left = -3.4;
      keyLight.shadow.camera.right = 3.4;
      keyLight.shadow.camera.top = 3.4;
      keyLight.shadow.camera.bottom = -1.8;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xf0dce2, 0.7);
    fillLight.position.set(-2.2, 1.9, 3.2);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0x9bc4de, 1.35);
    rimLight.position.set(-3.0, 2.9, -3.4);
    scene.add(rimLight);

    const accentLight = new THREE.PointLight(new THREE.Color(accentColor), 1.85, 6.5, 1.5);
    accentLight.position.set(1.15, 1.05, 1.65);
    scene.add(accentLight);
    accentLightRef.current = accentLight;

    // Static environment disposables
    const envDisposables = makeDisposables();
    const trackEnvGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      envDisposables.geometries.push(g);
      return g;
    };
    const trackEnvMat = <T extends THREE.Material>(m: T): T => {
      envDisposables.materials.push(m);
      return m;
    };

    // Subtle theatrical studio backdrop dome
    const backdropTex = createBackdropTexture(accentColor);
    backdropTexRef.current = backdropTex;
    const backdropMat = trackEnvMat(
      new THREE.MeshBasicMaterial({ map: backdropTex, side: THREE.BackSide, depthWrite: false }),
    );
    backdropMatRef.current = backdropMat;
    const backdropDome = new THREE.Mesh(trackGeoSphereSafe(trackEnvGeo), backdropMat);
    scene.add(backdropDome);

    // ---- GRAND DOUBLE-TIER ILLUMINATED LACQUER PEDESTAL (top surface flush at y = 0) ----
    const pedestalGroup = new THREE.Group();
    scene.add(pedestalGroup);

    const goldMat = trackEnvMat(
      new THREE.MeshStandardMaterial({ color: 0xe6be5c, roughness: 0.22, metalness: 0.92 }),
    );
    const navyLacquerMat = trackEnvMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x132642,
        roughness: 0.24,
        metalness: 0.16,
        clearcoat: 0.85,
        clearcoatRoughness: 0.12,
      }),
    );
    const crimsonLacquerMat = trackEnvMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x5c1120,
        roughness: 0.22,
        metalness: 0.12,
        clearcoat: 0.92,
        clearcoatRoughness: 0.1,
      }),
    );

    const floorTex = createStageFloorTexture(accentColor);
    floorTex.anisotropy = maxAnisoRef.current;
    stageFloorTexRef.current = floorTex;

    const topFloorMat = trackEnvMat(
      new THREE.MeshStandardMaterial({
        map: floorTex,
        roughness: 0.36,
        metalness: 0.25,
      }),
    );
    stageFloorMatRef.current = topFloorMat;

    // Upper turntable disc with heritage lotus inlay (GRAND full-width stage, top flush at y = 0)
    const upperSide = new THREE.Mesh(
      trackEnvGeo(new THREE.CylinderGeometry(2.05, 2.1, 0.16, 72, 1, true)),
      navyLacquerMat,
    );
    upperSide.position.y = -0.08;
    upperSide.receiveShadow = true;
    pedestalGroup.add(upperSide);

    const upperTop = new THREE.Mesh(
      trackEnvGeo(new THREE.CircleGeometry(2.05, 72)),
      topFloorMat,
    );
    upperTop.rotation.x = -Math.PI / 2;
    upperTop.position.y = 0;
    upperTop.receiveShadow = true;
    pedestalGroup.add(upperTop);

    // Beveled gold upper rim ring
    const upperGoldRim = new THREE.Mesh(
      trackEnvGeo(new THREE.TorusGeometry(2.055, 0.036, 14, 84)),
      goldMat,
    );
    upperGoldRim.rotation.x = Math.PI / 2;
    upperGoldRim.position.y = -0.006;
    pedestalGroup.add(upperGoldRim);

    // Middle stepped drum
    const drumProfile = [
      new THREE.Vector2(2.09, -0.16),
      new THREE.Vector2(2.14, -0.25),
      new THREE.Vector2(2.02, -0.38),
      new THREE.Vector2(2.18, -0.5),
    ];
    const midDrum = new THREE.Mesh(
      trackEnvGeo(new THREE.LatheGeometry(drumProfile, 72)),
      navyLacquerMat,
    );
    midDrum.receiveShadow = true;
    pedestalGroup.add(midDrum);

    // 18 gold rim studs/lights using InstancedMesh
    const studCount = 18;
    const studGeo = trackEnvGeo(new THREE.SphereGeometry(0.044, 14, 10));
    const studMat = trackEnvMat(
      new THREE.MeshStandardMaterial({
        color: 0xffe073,
        emissive: 0xffb833,
        emissiveIntensity: 0.78,
        roughness: 0.2,
        metalness: 0.85,
      }),
    );
    const studs = new THREE.InstancedMesh(studGeo, studMat, studCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < studCount; i++) {
      const a = (i / studCount) * Math.PI * 2;
      dummy.position.set(Math.cos(a) * 2.11, -0.3, Math.sin(a) * 2.11);
      dummy.scale.set(1, 1.32, 1);
      dummy.updateMatrix();
      studs.setMatrixAt(i, dummy.matrix);
    }
    studs.instanceMatrix.needsUpdate = true;
    pedestalGroup.add(studs);

    // Wide royal crimson lacquer base plinth spanning across the whole stage
    const lowerPlinth = new THREE.Mesh(
      trackEnvGeo(new THREE.CylinderGeometry(2.44, 2.54, 0.2, 72)),
      crimsonLacquerMat,
    );
    lowerPlinth.position.y = -0.6;
    lowerPlinth.receiveShadow = true;
    pedestalGroup.add(lowerPlinth);

    const lowerGoldRim = new THREE.Mesh(
      trackEnvGeo(new THREE.TorusGeometry(2.445, 0.032, 12, 84)),
      goldMat,
    );
    lowerGoldRim.rotation.x = Math.PI / 2;
    lowerGoldRim.position.y = -0.5;
    pedestalGroup.add(lowerGoldRim);

    // Subtle ground studio floor fading softly into fog
    const studioGround = new THREE.Mesh(
      trackEnvGeo(new THREE.CircleGeometry(18, 48)),
      trackEnvMat(new THREE.MeshStandardMaterial({ color: 0x07101c, roughness: 0.88, metalness: 0.12 })),
    );
    studioGround.rotation.x = -Math.PI / 2;
    studioGround.position.y = -0.705;
    studioGround.receiveShadow = true;
    scene.add(studioGround);

    // Group holding the current artisan + side craft prop
    const subjectRoot = new THREE.Group();
    scene.add(subjectRoot);
    subjectRootRef.current = subjectRoot;

    // Subtle floating golden sparkles halo (10 lightweight instanced gems)
    const sparkleCount = 10;
    const sparkleGeo = trackEnvGeo(new THREE.OctahedronGeometry(0.024, 0));
    const sparkleMat = trackEnvMat(
      new THREE.MeshBasicMaterial({
        color: 0xe8d5a2,
        transparent: true,
        opacity: 0.72,
      }),
    );
    const sparkles = new THREE.InstancedMesh(sparkleGeo, sparkleMat, sparkleCount);
    sparkles.frustumCulled = false;
    scene.add(sparkles);
    const sparkleSeeds = Array.from({ length: sparkleCount }, (_, i) => ({
      angle: (i / sparkleCount) * Math.PI * 2,
      radius: 0.78 + (i % 3) * 0.24,
      baseY: 0.28 + ((i * 41) % 90) / 86,
      speed: 0.18 + (i % 3) * 0.08,
      phase: i * 1.15,
    }));
    const sparkleDummy = new THREE.Object3D();

    // ResizeObserver for responsive full-card framing
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(Math.floor(entry.contentRect.width), 200);
        const h = Math.max(Math.floor(entry.contentRect.height), 200);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
      }
    });
    resizeObserver.observe(container);

    // Animation loop paced properly for both GPU and software WebGL
    let disposed = false;
    let rafId = 0;
    let timeoutId: number | undefined;
    let lastTime = performance.now();
    let elapsed = 0;

    const afterDraw = (cb: FrameRequestCallback) => {
      if (!isSoftware) {
        rafId = window.requestAnimationFrame(cb);
        return;
      }
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl && 'fenceSync' in gl ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      if (!sync) {
        timeoutId = window.setTimeout(() => {
          if (!disposed) rafId = window.requestAnimationFrame(cb);
        }, 80);
        return;
      }
      gl.flush();
      const poll = () => {
        if (disposed) {
          gl.deleteSync(sync);
          return;
        }
        const status = gl.clientWaitSync(sync, 0, 0);
        if (status === gl.ALREADY_SIGNALED || status === gl.CONDITION_SATISFIED) {
          gl.deleteSync(sync);
          timeoutId = window.setTimeout(() => {
            if (!disposed) rafId = window.requestAnimationFrame(cb);
          }, 80);
        } else if (status === gl.WAIT_FAILED) {
          gl.deleteSync(sync);
          timeoutId = window.setTimeout(() => {
            if (!disposed) rafId = window.requestAnimationFrame(cb);
          }, 120);
        } else {
          timeoutId = window.setTimeout(poll, 16);
        }
      };
      poll();
    };

    const offsetVec = new THREE.Vector3();
    const spherical = new THREE.Spherical();

    const tick = (now: number) => {
      if (disposed) return;
      const dt = Math.min((now - lastTime) / 1000, 0.08);
      lastTime = now;
      elapsed += dt;

      // Cute playful idle bounce, gentle head tilt & arm sway
      const rig = rigRef.current;
      if (rig) {
        rig.upperBody.position.y = rig.upperBodyBaseY + Math.sin(elapsed * 2.6) * 0.012;
        rig.headGroup.rotation.y = Math.sin(elapsed * 1.1) * 0.08;
        rig.headGroup.rotation.z = Math.sin(elapsed * 1.8) * 0.045;
        rig.headGroup.rotation.x = Math.sin(elapsed * 1.6) * 0.022;
        rig.leftArm.rotation.x = Math.sin(elapsed * 1.7) * 0.075;
        rig.rightArm.rotation.x = -Math.sin(elapsed * 1.7) * 0.075;
      }

      // Gently orbit floating 5D golden star sparkles around the character
      for (let i = 0; i < sparkleCount; i++) {
        const s = sparkleSeeds[i];
        const a = s.angle + elapsed * s.speed;
        const y = s.baseY + Math.sin(elapsed * 2.1 + s.phase) * 0.09;
        const sc = 0.55 + (Math.sin(elapsed * 3.4 + s.phase) * 0.5 + 0.5) * 0.95;
        sparkleDummy.position.set(
          Math.cos(a) * s.radius - 0.15,
          y,
          Math.sin(a) * s.radius,
        );
        sparkleDummy.rotation.set(elapsed * 1.8 + i, elapsed * 2.2, 0);
        sparkleDummy.scale.setScalar(sc);
        sparkleDummy.updateMatrix();
        sparkles.setMatrixAt(i, sparkleDummy.matrix);
      }
      sparkles.instanceMatrix.needsUpdate = true;

      // Orbit camera smoothly via snap button or auto-spin
      offsetVec.copy(camera.position).sub(controls.target);
      spherical.setFromVector3(offsetVec);

      if (snapTargetAzimuthRef.current !== null) {
        let delta = snapTargetAzimuthRef.current - spherical.theta;
        while (delta > Math.PI) delta -= Math.PI * 2;
        while (delta < -Math.PI) delta += Math.PI * 2;
        if (Math.abs(delta) < 0.012) {
          spherical.theta = snapTargetAzimuthRef.current;
          snapTargetAzimuthRef.current = null;
        } else {
          spherical.theta += delta * Math.min(1, dt * 8.5);
        }
        offsetVec.setFromSpherical(spherical);
        camera.position.copy(controls.target).add(offsetVec);
      } else if (autoSpinRef.current) {
        spherical.theta += dt * 0.36;
        offsetVec.setFromSpherical(spherical);
        camera.position.copy(controls.target).add(offsetVec);
      }

      controls.update();

      // Throttle React degree readout updates (every 5° instead of 60Hz re-renders!)
      offsetVec.copy(camera.position).sub(controls.target);
      spherical.setFromVector3(offsetVec);
      const deg = normalizeAngleDeg((spherical.theta * 180) / Math.PI);
      const diff = Math.abs(deg - lastReportedDegRef.current);
      if (diff >= 5 && diff <= 355) {
        lastReportedDegRef.current = deg;
        setAngleDeg(deg);
      }

      renderer.render(scene, camera);
      afterDraw(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', handleControlStart);
      controls.dispose();

      // Dispose active character + side prop
      if (subjectRootRef.current) {
        subjectRootRef.current.clear();
      }
      disposeTracked(subjectDisposablesRef.current);

      // Dispose stage & environment
      envTarget.dispose();
      stageFloorTexRef.current?.dispose();
      backdropTexRef.current?.dispose();
      disposeTracked(envDisposables);

      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      rendererRef.current = null;
      sceneRef.current = null;
      cameraRef.current = null;
      controlsRef.current = null;
      subjectRootRef.current = null;
      rigRef.current = null;
    };
    // Mount WebGL context strictly once
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Swap artisan + side craft prop + accent-matched floor & backdrop cleanly
  useEffect(() => {
    const subjectRoot = subjectRootRef.current;
    if (!subjectRoot) return;

    // Cleanly dispose previous character & prop
    subjectRoot.clear();
    disposeTracked(subjectDisposablesRef.current);
    const disposables = makeDisposables();
    subjectDisposablesRef.current = disposables;

    // Build realistic 3D artisan standing slightly left of center
    const rig = buildArtisanModel(characterId, disposables);
    rig.root.position.set(-0.34, 0, 0.04);
    rig.root.rotation.y = 0.16;
    subjectRoot.add(rig.root);
    rigRef.current = rig;

    // Build authentic multi-part 3D craft tool/prop RIGHT BESIDE the artisan
    const propGroup = buildSideCraftProp(characterId, accentColor, disposables);
    propGroup.position.set(0.56, 0, 0.08);
    propGroup.rotation.y = -0.22;
    // Ground flush onto the stage surface at y = 0 using Box3
    propGroup.updateMatrixWorld(true);
    const propBox = new THREE.Box3().setFromObject(propGroup);
    if (isFinite(propBox.min.y)) {
      propGroup.position.y -= propBox.min.y;
    }
    subjectRoot.add(propGroup);

    // Apply crisp max anisotropic filtering on all procedural canvas textures
    const maxAniso = maxAnisoRef.current;
    for (const tex of disposables.textures) {
      tex.anisotropy = maxAniso;
    }

    // Update accent-matched stage floor inlay, studio backdrop & rim point light
    if (stageFloorMatRef.current) {
      const nextFloor = createStageFloorTexture(accentColor);
      nextFloor.anisotropy = maxAniso;
      stageFloorTexRef.current?.dispose();
      stageFloorTexRef.current = nextFloor;
      stageFloorMatRef.current.map = nextFloor;
      stageFloorMatRef.current.needsUpdate = true;
    }
    if (backdropMatRef.current) {
      const nextBackdrop = createBackdropTexture(accentColor);
      backdropTexRef.current?.dispose();
      backdropTexRef.current = nextBackdrop;
      backdropMatRef.current.map = nextBackdrop;
      backdropMatRef.current.needsUpdate = true;
    }
    if (accentLightRef.current) {
      accentLightRef.current.color.set(accentColor);
    }

    // Reset viewing angle smoothly on new character / player turn
    snapTargetAzimuthRef.current = 0;
    autoSpinRef.current = true;
    setAutoSpin(true);
  }, [characterId, accentColor, resetKey]);

  const snapToAngle = (targetDeg: number) => {
    autoSpinRef.current = false;
    setAutoSpin(false);
    snapTargetAzimuthRef.current = (targetDeg * Math.PI) / 180;
  };

  const handleSliderChange = (nextDeg: number) => {
    autoSpinRef.current = false;
    setAutoSpin(false);
    snapTargetAzimuthRef.current = null;
    const camera = cameraRef.current;
    const controls = controlsRef.current;
    if (!camera || !controls) return;
    const offset = new THREE.Vector3().copy(camera.position).sub(controls.target);
    const sph = new THREE.Spherical().setFromVector3(offset);
    sph.theta = (nextDeg * Math.PI) / 180;
    offset.setFromSpherical(sph);
    camera.position.copy(controls.target).add(offset);
    controls.update();
    lastReportedDegRef.current = nextDeg;
    setAngleDeg(nextDeg);
  };

  const handleReset = () => {
    const camera = cameraRef.current;
    const controls = controlsRef.current;
    if (camera && controls) {
      camera.position.set(0.08, 1.14, 3.18);
      controls.target.set(0.06, 0.68, 0);
      controls.update();
    }
    snapTargetAzimuthRef.current = 0;
    autoSpinRef.current = true;
    setAutoSpin(true);
  };

  return (
    <div className="w-full flex flex-col items-center select-none">
      {/* Dedicated WebGL Stage Canvas Container (no backdrop-filter overlays!) */}
      <div className="relative w-full h-[360px] sm:h-[430px] rounded-2xl overflow-hidden bg-[#08111e] border border-[#DFB659]/35">
        <div
          ref={mountRef}
          className="w-full h-full cursor-grab active:cursor-grabbing touch-none"
          title="Kéo xoay 360° hoặc cuộn để phóng to ngắm nhân vật và đồ nghề 3D"
        />

        {webglFailed && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#08111e] text-[#FFE89A] text-sm font-bold px-4 text-center">
            Trình duyệt chưa hỗ trợ hiển thị 3D WebGL.
          </div>
        )}

        <span className="absolute bottom-2.5 left-1/2 -translate-x-1/2 text-[10px] font-bold text-[#FFE89A] bg-[#07111F]/90 px-3 py-0.5 rounded-full border border-[#DFB659]/45 pointer-events-none whitespace-nowrap">
          Kéo xoay 360° · Cuộn phóng to ({angleDeg}°)
        </span>
      </div>

      {/* Angle Snap Controls + Slider */}
      <div className="w-full flex flex-wrap items-center justify-center gap-1.5 pt-2.5">
        <button
          type="button"
          onClick={() => snapToAngle(0)}
          className="px-2.5 py-1 rounded-lg bg-[#0D1F36] hover:bg-[#193558] border border-[#DFB659]/35 text-[10px] font-bold text-[#FFFDF5] cursor-pointer"
        >
          Trước
        </button>
        <button
          type="button"
          onClick={() => snapToAngle(90)}
          className="px-2.5 py-1 rounded-lg bg-[#0D1F36] hover:bg-[#193558] border border-[#DFB659]/35 text-[10px] font-bold text-[#FFFDF5] cursor-pointer"
        >
          Phải
        </button>
        <button
          type="button"
          onClick={() => snapToAngle(180)}
          className="px-2.5 py-1 rounded-lg bg-[#0D1F36] hover:bg-[#193558] border border-[#DFB659]/35 text-[10px] font-bold text-[#FFFDF5] cursor-pointer"
        >
          Sau lưng
        </button>
        <button
          type="button"
          onClick={() => snapToAngle(270)}
          className="px-2.5 py-1 rounded-lg bg-[#0D1F36] hover:bg-[#193558] border border-[#DFB659]/35 text-[10px] font-bold text-[#FFFDF5] cursor-pointer"
        >
          Trái
        </button>
        <button
          type="button"
          onClick={() => setAutoSpin((s) => !s)}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[10px] font-black cursor-pointer"
          style={{
            borderColor: accentColor,
            backgroundColor: autoSpin ? accentColor : '#0D1F36',
            color: autoSpin ? '#0D1827' : '#FFE89A',
          }}
        >
          {autoSpin ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
          <span>{autoSpin ? 'Tạm dừng' : 'Quay 360°'}</span>
        </button>
        <button
          type="button"
          onClick={handleReset}
          className="p-1 rounded-lg bg-[#0D1F36] hover:bg-[#193558] border border-[#DFB659]/35 text-[#FFE066] cursor-pointer"
          title="Đặt lại góc quay"
        >
          <RotateCw className="w-3.5 h-3.5" />
        </button>
      </div>
      <input
        type="range"
        min={0}
        max={360}
        value={angleDeg}
        onChange={(e) => handleSliderChange(Number(e.target.value))}
        aria-label="Góc xoay nhân vật 360 độ"
        className="w-4/5 mt-1.5 accent-[#FFE066] cursor-pointer"
      />
    </div>
  );
}

function trackGeoSphereSafe(
  trackEnvGeo: <T extends THREE.BufferGeometry>(g: T) => T,
): THREE.SphereGeometry {
  return trackEnvGeo(new THREE.SphereGeometry(18, 32, 24));
}
