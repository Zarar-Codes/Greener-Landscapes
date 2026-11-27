import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ChevronDown, ChevronUp, Maximize2, Minimize2, RotateCcw } from 'lucide-react';
import { createProceduralTextures } from '../three/proceduralTextures';
import { buildGardenPavilionScene, type GardenPavilionSceneHandle } from '../three/buildGardenPavilionScene';
import { SITE_IMAGES } from '../data/siteContent';

type CameraPresetKey = 'overview' | 'roof-layers' | 'living-wall' | 'pond';
type DaylightKey = 'morning' | 'golden' | 'overcast';

interface CameraPreset {
  id: CameraPresetKey;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
}

const CAMERA_PRESETS: CameraPreset[] = [
  {
    id: 'overview',
    label: 'Overview',
    position: [7.6, 5.4, 8.6],
    target: [0.1, 1.8, -0.2],
  },
  {
    id: 'roof-layers',
    label: 'Roof Layers',
    position: [-5.6, 5.8, 5.4],
    target: [-0.6, 3.8, -0.35],
  },
  {
    id: 'living-wall',
    label: 'Living Wall',
    position: [4.8, 2.5, 3.6],
    target: [1.7, 1.55, -0.35],
  },
  {
    id: 'pond',
    label: 'Wildlife Pond',
    position: [7.2, 3.3, 5.2],
    target: [3.1, 0.45, 0.4],
  },
];

const DAYLIGHT_PRESETS: Record<
  DaylightKey,
  {
    label: string;
    skyColor: number;
    fogColor: number;
    sunColor: number;
    sunIntensity: number;
    sunPos: [number, number, number];
    hemiSky: number;
    hemiGround: number;
    hemiIntensity: number;
    exposure: number;
  }
> = {
  morning: {
    label: 'Morning Sun',
    skyColor: 0xdce4df,
    fogColor: 0xdce4df,
    sunColor: 0xfff5e4,
    sunIntensity: 2.35,
    sunPos: [9.5, 13.5, 8.5],
    hemiSky: 0xd8e7f2,
    hemiGround: 0x6c6555,
    hemiIntensity: 0.9,
    exposure: 1.08,
  },
  golden: {
    label: 'Golden Hour',
    skyColor: 0xd8cfc2,
    fogColor: 0xd8cfc2,
    sunColor: 0xffd19c,
    sunIntensity: 2.55,
    sunPos: [-11.0, 6.2, 7.5],
    hemiSky: 0xd9d4e0,
    hemiGround: 0x5c4f3e,
    hemiIntensity: 0.78,
    exposure: 1.05,
  },
  overcast: {
    label: 'Soft Overcast',
    skyColor: 0xcfd6d2,
    fogColor: 0xcfd6d2,
    sunColor: 0xf4f7f5,
    sunIntensity: 1.45,
    sunPos: [4.0, 15.0, 5.0],
    hemiSky: 0xe2eae7,
    hemiGround: 0x5e645b,
    hemiIntensity: 1.2,
    exposure: 1.04,
  },
};

const ROOF_LAYER_SPECS = [
  {
    index: '05',
    title: 'Living Sedum & Wildflower Blanket',
    detail: 'Drought-tolerant sedum mat and native wildflowers for year-round seasonal texture.',
  },
  {
    index: '04',
    title: 'Filter Fleece & Engineered Substrate',
    detail: 'Permeable geotextile sheet beneath lightweight crushed-brick growing medium.',
  },
  {
    index: '03',
    title: 'Drainage & Water Retention Board',
    detail: 'Dimpled reservoir layer with Cotswold gravel perimeter drainage margin.',
  },
  {
    index: '02',
    title: 'EPDM Waterproofing & Root Barrier',
    detail: 'Continuous membrane finished with anthracite aluminium perimeter drip trim.',
  },
  {
    index: '01',
    title: 'Structural Timber Roof Deck & Joists',
    detail: 'Engineered cedar studio frame calculated for saturated green roof loading.',
  },
] as const;

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

interface GreenRoofStudio3DProps {
  onDiscussGreenRoof: () => void;
}

export function GreenRoofStudio3D({ onDiscussGreenRoof }: GreenRoofStudio3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasMountRef = useRef<HTMLDivElement | null>(null);

  const [explodePercent, setExplodePercent] = useState(42);
  const [activePreset, setActivePreset] = useState<CameraPresetKey>('overview');
  const [daylight, setDaylight] = useState<DaylightKey>('morning');
  const [controlsOpen, setControlsOpen] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [contextLost, setContextLost] = useState(false);

  // Mutable state bridged into the Three.js loop without re-creating the WebGL context
  const targetExplodeRef = useRef(0.42);
  const targetCamPosRef = useRef<THREE.Vector3 | null>(null);
  const targetLookAtRef = useRef<THREE.Vector3 | null>(null);
  const daylightRef = useRef<DaylightKey>('morning');
  const requestRenderRef = useRef<(() => void) | null>(null);
  const applyDaylightRef = useRef<((mode: DaylightKey) => void) | null>(null);

  // Keep refs updated when UI controls change
  useEffect(() => {
    targetExplodeRef.current = explodePercent / 100;
    requestRenderRef.current?.();
  }, [explodePercent]);

  useEffect(() => {
    daylightRef.current = daylight;
    applyDaylightRef.current?.(daylight);
    requestRenderRef.current?.();
  }, [daylight]);

  // Keyboard shortcuts: H toggles control dock, Escape exits fullscreen studio
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement) {
        return;
      }
      if (e.key === 'Escape' && isFullscreen) {
        setIsFullscreen(false);
      } else if ((e.key === 'h' || e.key === 'H') && isFullscreen) {
        setControlsOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isFullscreen]);

  // Lock body scroll in full-viewport 3D studio mode
  useEffect(() => {
    if (!isFullscreen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isFullscreen]);

  // Initialize Three.js WebGL scene once on mount
  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setContextLost(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = DAYLIGHT_PRESETS.morning.exposure;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(DAYLIGHT_PRESETS.morning.skyColor);
    scene.fog = new THREE.FogExp2(DAYLIGHT_PRESETS.morning.fogColor, 0.024);

    // Mandatory RoomEnvironment IBL reflections via PMREMGenerator
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    const width = mount.clientWidth || 800;
    const height = mount.clientHeight || 520;
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.2, 90);
    camera.position.set(7.6, 5.4, 8.6);
    renderer.setSize(width, height, false);

    // Warm Key Sun + Cool Hemisphere Sky/Earth Fill + Subtle Rim Light
    const sunLight = new THREE.DirectionalLight(
      DAYLIGHT_PRESETS.morning.sunColor,
      DAYLIGHT_PRESETS.morning.sunIntensity,
    );
    sunLight.position.set(...DAYLIGHT_PRESETS.morning.sunPos);
    sunLight.castShadow = !isSoftwareGl;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.near = 1;
    sunLight.shadow.camera.far = 36;
    const shadowExtent = 10.5;
    sunLight.shadow.camera.left = -shadowExtent;
    sunLight.shadow.camera.right = shadowExtent;
    sunLight.shadow.camera.top = shadowExtent;
    sunLight.shadow.camera.bottom = -shadowExtent;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.02;
    scene.add(sunLight);

    const hemiLight = new THREE.HemisphereLight(
      DAYLIGHT_PRESETS.morning.hemiSky,
      DAYLIGHT_PRESETS.morning.hemiGround,
      DAYLIGHT_PRESETS.morning.hemiIntensity,
    );
    scene.add(hemiLight);

    const rimLight = new THREE.DirectionalLight(0xcbe0eb, 0.42);
    rimLight.position.set(-8, 6, -9);
    scene.add(rimLight);

    // Procedural Textures & Composite Architectural Pavilion
    const textures = createProceduralTextures(renderer.capabilities.getMaxAnisotropy());
    const gardenScene: GardenPavilionSceneHandle = buildGardenPavilionScene(textures, isSoftwareGl);
    gardenScene.applyExplode(targetExplodeRef.current);
    scene.add(gardenScene.root);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0.1, 1.8, -0.2);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.maxPolarAngle = Math.PI / 2 - 0.06;
    controls.minPolarAngle = 0.22;
    controls.minDistance = 4.2;
    controls.maxDistance = 18.5;
    controls.enablePan = true;
    controls.update();

    const applyDaylight = (mode: DaylightKey) => {
      const cfg = DAYLIGHT_PRESETS[mode];
      scene.background = new THREE.Color(cfg.skyColor);
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.setHex(cfg.fogColor);
      }
      sunLight.color.setHex(cfg.sunColor);
      sunLight.intensity = cfg.sunIntensity;
      sunLight.position.set(...cfg.sunPos);
      hemiLight.color.setHex(cfg.hemiSky);
      hemiLight.groundColor.setHex(cfg.hemiGround);
      hemiLight.intensity = cfg.hemiIntensity;
      renderer.toneMappingExposure = cfg.exposure;
    };
    applyDaylightRef.current = applyDaylight;

    // Pre-allocated scratch helpers (zero GC inside animation loop)
    let currentExplode = targetExplodeRef.current;
    let lastTimestamp = performance.now();
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let disposed = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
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
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame((now) => {
        if (disposed) return;
        renderDirty = false;

        const dt = Math.min(0.05, Math.max(0.001, (now - lastTimestamp) / 1000));
        lastTimestamp = now;

        let needsFollowUpFrame = false;

        // Smoothly damp exploded roof layers
        const explodeDiff = Math.abs(targetExplodeRef.current - currentExplode);
        if (explodeDiff > 0.0015) {
          currentExplode = isSoftwareGl || prefersReducedMotion
            ? targetExplodeRef.current
            : THREE.MathUtils.damp(currentExplode, targetExplodeRef.current, 7.5, dt);
          gardenScene.applyExplode(currentExplode);
          if (Math.abs(targetExplodeRef.current - currentExplode) > 0.0015) {
            needsFollowUpFrame = true;
          }
        } else if (currentExplode !== targetExplodeRef.current) {
          currentExplode = targetExplodeRef.current;
          gardenScene.applyExplode(currentExplode);
        }

        // Smoothly damp camera preset transitions (cancelled on user drag)
        if (targetCamPosRef.current && targetLookAtRef.current) {
          if (isSoftwareGl || prefersReducedMotion) {
            camera.position.copy(targetCamPosRef.current);
            controls.target.copy(targetLookAtRef.current);
            targetCamPosRef.current = null;
            targetLookAtRef.current = null;
          } else {
            const alpha = 1 - Math.exp(-6.5 * dt);
            camera.position.lerp(targetCamPosRef.current, alpha);
            controls.target.lerp(targetLookAtRef.current, alpha);
            if (
              camera.position.distanceTo(targetCamPosRef.current) < 0.03 &&
              controls.target.distanceTo(targetLookAtRef.current) < 0.03
            ) {
              camera.position.copy(targetCamPosRef.current);
              controls.target.copy(targetLookAtRef.current);
              targetCamPosRef.current = null;
              targetLookAtRef.current = null;
            } else {
              needsFollowUpFrame = true;
            }
          }
        }

        const controlsChanged = controls.update();
        if (controlsChanged && !isSoftwareGl) {
          needsFollowUpFrame = true;
        }

        if (!isSoftwareGl && !prefersReducedMotion) {
          gardenScene.updateSubtleMotion(now * 0.001);
        }

        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (renderDirty || needsFollowUpFrame) {
            requestRender();
          }
        };

        if (isSoftwareGl) {
          afterDraw(done);
        } else {
          done();
        }
      });
    }

    requestRenderRef.current = requestRender;

    const onControlStart = () => {
      // Cancel scripted camera transition immediately so user controls always win
      targetCamPosRef.current = null;
      targetLookAtRef.current = null;
      requestRender();
    };
    const onControlChange = () => {
      requestRender();
    };
    controls.addEventListener('start', onControlStart);
    controls.addEventListener('change', onControlChange);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
      requestRender();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(1, Math.floor(entry.contentRect.width));
        const h = Math.max(1, Math.floor(entry.contentRect.height));
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
        requestRender();
      }
    });
    resizeObserver.observe(mount);

    // Initial render
    requestRender();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('change', onControlChange);
      controls.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      gardenScene.dispose();
      textures.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  const handleSelectCamera = (preset: CameraPreset) => {
    setActivePreset(preset.id);
    if (preset.id === 'roof-layers' && explodePercent < 45) {
      setExplodePercent(78);
    }
    targetCamPosRef.current = new THREE.Vector3(...preset.position);
    targetLookAtRef.current = new THREE.Vector3(...preset.target);
    requestRenderRef.current?.();
  };

  const handleResetView = () => {
    setExplodePercent(42);
    setDaylight('morning');
    handleSelectCamera(CAMERA_PRESETS[0]);
  };

  return (
    <div
      ref={containerRef}
      className={
        isFullscreen
          ? 'fixed inset-0 z-50 w-screen h-screen bg-[#17201A] flex flex-col'
          : 'relative w-full bg-[#17201A] border border-[#2A372F] overflow-hidden'
      }
    >
      {/* 3D Interactive Viewport */}
      <div
        className={`relative w-full overflow-hidden ${
          isFullscreen ? 'flex-1 h-full' : 'h-[500px] sm:h-[580px] lg:h-[640px]'
        }`}
      >
        {/* Dedicated empty WebGL mount container outside sibling HUD overlays */}
        <div
          ref={canvasMountRef}
          className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing"
          aria-label="Interactive 3D architectural model of a cedar garden studio with an explodable five-layer green roof, living wall, dry-stone terrace and wildlife pond"
        />

        {/* Graceful Fallback if WebGL context is unavailable */}
        {contextLost && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#17201A] text-[#F7F6F2] p-6 text-center">
            <img
              src={SITE_IMAGES.greenRoof}
              alt="Garden studio with planted green roof and living wall"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover opacity-35"
            />
            <div className="relative z-10 max-w-md bg-[#17201A]/92 border border-white/15 p-6">
              <p className="font-display text-xl mb-2">Interactive 3D Preview Paused</p>
              <p className="text-sm text-[#D4D8D2]">
                Your browser temporarily paused hardware 3D graphics. Explore our green roof build-up specifications below or arrange a consultation to discuss technical details.
              </p>
            </div>
          </div>
        )}

        {/* Minimal Top-Left Title & Top-Right Fullscreen Action (Zero center occlusion, solid rgba surface) */}
        <div className="pointer-events-none absolute top-4 inset-x-4 sm:top-5 sm:inset-x-5 z-10 flex items-start justify-between gap-4">
          <div className="pointer-events-auto bg-[#17201A]/90 border border-white/12 px-4 py-2.5 text-[#F7F6F2]">
            <p className="text-[11px] font-mono tracking-wide text-[#A7C79B]">
              Interactive 3D Architectural Study
            </p>
            <p className="font-display text-base sm:text-lg leading-snug">
              Green Roof &amp; Living Wall Build-Up
            </p>
          </div>

          <div className="pointer-events-auto flex items-center gap-2">
            <button
              type="button"
              onClick={handleResetView}
              title="Reset 3D camera view"
              className="inline-flex items-center gap-1.5 bg-[#17201A]/90 hover:bg-[#223127] border border-white/15 text-[#F7F6F2] px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Reset</span>
            </button>
            <button
              type="button"
              onClick={() => setIsFullscreen((prev) => !prev)}
              aria-label={isFullscreen ? 'Exit full-screen 3D studio' : 'Expand full-screen 3D studio'}
              className="inline-flex items-center gap-1.5 bg-[#17201A]/90 hover:bg-[#223127] border border-white/15 text-[#F7F6F2] px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0"
            >
              {isFullscreen ? (
                <>
                  <Minimize2 className="w-3.5 h-3.5" />
                  <span>Exit Fullscreen</span>
                </>
              ) : (
                <>
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Full Viewport</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Collapsible Unified Bottom Control Dock (Solid rgba surface, zero backdrop-filter over WebGL) */}
        <div className="pointer-events-none absolute bottom-4 inset-x-0 z-10 flex flex-col items-center px-3 sm:px-5">
          <button
            type="button"
            onClick={() => setControlsOpen((prev) => !prev)}
            aria-expanded={controlsOpen}
            className="pointer-events-auto inline-flex items-center gap-1.5 bg-[#17201A]/94 hover:bg-[#233228] border border-white/15 border-b-0 text-[#E5E8E2] px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap"
          >
            {controlsOpen ? (
              <>
                <ChevronDown className="w-3.5 h-3.5" />
                <span>Hide Controls</span>
              </>
            ) : (
              <>
                <ChevronUp className="w-3.5 h-3.5" />
                <span>Show Controls</span>
              </>
            )}
          </button>

          {controlsOpen && (
            <div className="pointer-events-auto w-full max-w-[920px] bg-[#17201A]/95 border border-white/15 text-[#F7F6F2] px-4 py-3.5 sm:px-5 sm:py-4">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                {/* Exploded Layers Slider */}
                <div className="flex-1 min-w-[200px]">
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <label htmlFor="roof-explode-slider" className="text-[#D4D9D2] font-medium">
                      Explode Green Roof Layers
                    </label>
                    <span className="font-mono tabular-nums text-[#A7C79B]">{explodePercent}%</span>
                  </div>
                  <input
                    id="roof-explode-slider"
                    type="range"
                    min={0}
                    max={100}
                    value={explodePercent}
                    onChange={(e) => setExplodePercent(Number(e.target.value))}
                    className="w-full accent-[#79B35F] h-1.5 bg-white/15 cursor-pointer"
                  />
                </div>

                {/* Camera View Presets */}
                <div className="flex flex-wrap items-center gap-1 bg-[#101712] p-1 border border-white/10">
                  {CAMERA_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleSelectCamera(preset)}
                      className={`px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        activePreset === preset.id
                          ? 'bg-[#2C5436] text-[#F7F6F2]'
                          : 'text-[#C2C9C1] hover:text-white'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                {/* Daylight Presets */}
                <div className="flex items-center gap-1 bg-[#101712] p-1 border border-white/10">
                  {(Object.keys(DAYLIGHT_PRESETS) as DaylightKey[]).map((key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setDaylight(key)}
                      className={`px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        daylight === key
                          ? 'bg-[#ECEAE2] text-[#17201A]'
                          : 'text-[#C2C9C1] hover:text-white'
                      }`}
                    >
                      {DAYLIGHT_PRESETS[key].label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Architectural Layer Specification Strip (shown in inline mode beneath viewport) */}
      {!isFullscreen && (
        <div className="bg-[#131B16] border-t border-white/10 px-5 sm:px-8 py-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-5">
            <div>
              <p className="text-xs text-[#9BB793] mb-1">
                Drag to orbit · Scroll to zoom · Slide to separate structural layers
              </p>
              <h4 className="font-display text-lg sm:text-xl text-[#F7F6F2]">
                Five Engineered Layers Behind a Lasting Domestic Green Roof
              </h4>
            </div>
            <button
              type="button"
              onClick={onDiscussGreenRoof}
              className="self-start md:self-auto px-4 py-2 text-xs font-medium bg-[#F7F6F2] text-[#17201A] hover:bg-white transition-colors whitespace-nowrap shrink-0"
            >
              Discuss a Green Roof Build
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 pt-4 border-t border-white/10">
            {ROOF_LAYER_SPECS.map((layer) => (
              <div key={layer.index} className="space-y-1">
                <p className="font-mono text-xs tabular-nums text-[#8FB880]">{layer.index}</p>
                <p className="text-sm font-medium text-[#F4F3EE] leading-snug">{layer.title}</p>
                <p className="text-xs text-[#B8C0B8] leading-relaxed">{layer.detail}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
