import { useEffect, useRef, useCallback } from 'react';
import * as THREE from 'three';
import useStore from '../../stores/useStore';

// ─── GLSL SHADERS ────────────────────────────────────────────────────────────

const FULLSCREEN_VERT = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 1.0);
}
`;

// Luminosity threshold — isolates bright areas for bloom
const THRESHOLD_FRAG = `
uniform sampler2D tInput;
uniform float uThreshold;
uniform float uSmoothing;
varying vec2 vUv;

void main() {
  vec4 color = texture2D(tInput, vUv);
  float brightness = dot(color.rgb, vec3(0.2126, 0.7152, 0.0722));
  float contribution = smoothstep(uThreshold - uSmoothing, uThreshold + uSmoothing, brightness);
  gl_FragColor = color * contribution;
}
`;

// Separable Gaussian blur — applied horizontally then vertically
const BLUR_FRAG = `
uniform sampler2D tInput;
uniform vec2 uResolution;
uniform vec2 uDirection;
varying vec2 vUv;

float gaussian(float x, float sigma) {
  return exp(-(x * x) / (2.0 * sigma * sigma));
}

void main() {
  vec2 texel = 1.0 / uResolution;
  vec4 result = vec4(0.0);
  float totalWeight = 0.0;
  float sigma = 4.0;

  for (int i = -12; i <= 12; i++) {
    float weight = gaussian(float(i), sigma);
    vec2 offset = texel * uDirection * float(i);
    result += texture2D(tInput, vUv + offset) * weight;
    totalWeight += weight;
  }

  gl_FragColor = result / totalWeight;
}
`;

// Additive bloom composite
const BLOOM_COMPOSITE_FRAG = `
uniform sampler2D tBase;
uniform sampler2D tBloom;
uniform float uBloomStrength;
uniform vec3 uBloomColor;
varying vec2 vUv;

void main() {
  vec4 base = texture2D(tBase, vUv);
  vec4 bloom = texture2D(tBloom, vUv);
  vec3 bloomTinted = bloom.rgb * uBloomColor;
  gl_FragColor = vec4(base.rgb + bloomTinted * uBloomStrength, base.a);
}
`;

// Final composite — chromatic aberration + film grain + vignette + scanlines
const FINAL_FRAG = `
uniform sampler2D tInput;
uniform float uTime;
uniform float uChromaticAberration;
uniform float uGrainIntensity;
uniform float uVignetteStrength;
uniform float uVignetteRadius;
uniform float uScanlineIntensity;
uniform float uScanlineCount;
uniform float uFlicker;
uniform vec2 uResolution;
uniform vec3 uColorGrade;        // RGB tint multiplier
uniform float uContrast;
uniform float uSaturation;
uniform float uBrightness;
varying vec2 vUv;

// Pseudo-random for grain
float random(vec2 st) {
  return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
}

vec3 adjustSaturation(vec3 color, float sat) {
  float lum = dot(color, vec3(0.2126, 0.7152, 0.0722));
  return mix(vec3(lum), color, sat);
}

vec3 adjustContrast(vec3 color, float contrast) {
  return (color - 0.5) * contrast + 0.5;
}

void main() {
  vec2 uv = vUv;

  // Chromatic aberration — RG channels offset outward from center
  vec2 direction = uv - 0.5;
  float dist = length(direction) * uChromaticAberration;
  vec2 aberrationOffset = normalize(direction) * dist;

  float r = texture2D(tInput, uv + aberrationOffset * 1.0).r;
  float g = texture2D(tInput, uv + aberrationOffset * 0.5).g;
  float b = texture2D(tInput, uv - aberrationOffset * 0.3).b;
  float a = texture2D(tInput, uv).a;

  vec3 color = vec3(r, g, b);

  // Color grading / tint
  color *= uColorGrade;
  color *= uBrightness;

  // Contrast
  color = adjustContrast(color, uContrast);

  // Saturation
  color = adjustSaturation(color, uSaturation);

  // Film grain
  float grain = random(uv + fract(uTime * 0.1)) * 2.0 - 1.0;
  color += grain * uGrainIntensity;

  // Scanlines
  float scanline = sin(uv.y * uScanlineCount * 3.14159) * 0.5 + 0.5;
  color *= 1.0 - uScanlineIntensity * (1.0 - scanline);

  // Vignette
  float vignetteDist = length((uv - 0.5) * 2.0);
  float vignette = 1.0 - smoothstep(uVignetteRadius, uVignetteRadius + 0.4, vignetteDist);
  vignette = pow(vignette, uVignetteStrength);
  color *= vignette;

  // Subtle flicker
  color *= (1.0 - uFlicker * 0.04);

  color = clamp(color, 0.0, 1.0);
  gl_FragColor = vec4(color, a);
}
`;

// ─── MODE CONFIGS ─────────────────────────────────────────────────────────────

const MODE_PP_CONFIGS = {
  gojo: {
    bloomColor:          new THREE.Color(0.0, 0.83, 1.0),
    bloomStrength:       0.55,
    bloomThreshold:      0.35,
    chromaticAberration: 0.004,
    grainIntensity:      0.025,
    vignetteStrength:    2.2,
    vignetteRadius:      0.65,
    scanlineIntensity:   0.08,
    colorGrade:          new THREE.Color(0.92, 0.96, 1.05),
    contrast:            1.08,
    saturation:          1.15,
    brightness:          1.0,
  },
  sukuna: {
    bloomColor:          new THREE.Color(1.0, 0.0, 0.25),
    bloomStrength:       0.65,
    bloomThreshold:      0.30,
    chromaticAberration: 0.006,
    grainIntensity:      0.035,
    vignetteStrength:    2.8,
    vignetteRadius:      0.55,
    scanlineIntensity:   0.12,
    colorGrade:          new THREE.Color(1.06, 0.88, 0.88),
    contrast:            1.14,
    saturation:          0.92,
    brightness:          0.96,
  },
  megumi: {
    bloomColor:          new THREE.Color(0.53, 0.0, 1.0),
    bloomStrength:       0.50,
    bloomThreshold:      0.38,
    chromaticAberration: 0.005,
    grainIntensity:      0.040,
    vignetteStrength:    3.0,
    vignetteRadius:      0.50,
    scanlineIntensity:   0.14,
    colorGrade:          new THREE.Color(0.88, 0.88, 1.02),
    contrast:            1.10,
    saturation:          0.85,
    brightness:          0.93,
  },
  mahoraga: {
    bloomColor:          new THREE.Color(1.0, 0.67, 0.0),
    bloomStrength:       0.60,
    bloomThreshold:      0.32,
    chromaticAberration: 0.003,
    grainIntensity:      0.028,
    vignetteStrength:    2.4,
    vignetteRadius:      0.60,
    scanlineIntensity:   0.09,
    colorGrade:          new THREE.Color(1.04, 0.97, 0.88),
    contrast:            1.12,
    saturation:          1.08,
    brightness:          1.02,
  },
};

// ─── HELPERS ─────────────────────────────────────────────────────────────────

function createFullscreenQuad() {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute([-1,-1,0, 1,-1,0, -1,1,0, 1,1,0], 3));
  geo.setAttribute('uv',       new THREE.Float32BufferAttribute([ 0, 0,  1, 0,   0, 1,  1, 1], 2));
  geo.setIndex([0, 1, 2, 1, 3, 2]);
  return geo;
}

function createRenderTarget(w, h, linear = false) {
  return new THREE.WebGLRenderTarget(w, h, {
    minFilter: linear ? THREE.LinearFilter : THREE.NearestFilter,
    magFilter: THREE.LinearFilter,
    format: THREE.RGBAFormat,
    type: THREE.HalfFloatType,
    colorSpace: THREE.NoColorSpace,
  });
}

function lerp(a, b, t) { return a + (b - a) * t; }
function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

// ─── MAIN COMPONENT ──────────────────────────────────────────────────────────

/**
 * PostProcessing
 *
 * Renders a full Three.js post-processing pipeline as a canvas overlay on top
 * of the webcam/combat view.
 *
 * Pipeline:
 *   main canvas (2D) → Three.js texture → bloom (threshold + blur x2) →
 *   bloom composite → final pass (CA + grain + vignette + scanlines + color grade)
 *
 * All uniforms are animated each frame based on:
 *  - activeMode (color theme)
 *  - techniqueActive (bloom burst, CA spike)
 *  - domainActive (heavy vignette, grain, scanlines)
 *  - gestureConfidence (subtle bloom increase when gesture held)
 *  - screenShake (CA spike)
 */
export default function PostProcessing({ sourceCanvasRef }) {
  const mountRef    = useRef(null);
  const stateRef    = useRef({});
  const rafRef      = useRef(null);
  const clockRef    = useRef(new THREE.Clock());

  // Cached Three.js objects
  const rendererRef     = useRef(null);
  const sceneRef        = useRef(null);
  const cameraRef       = useRef(null);
  const sourceTexRef    = useRef(null);   // texture from webcam/canvas
  const rtMainRef       = useRef(null);   // main scene RT
  const rtThreshRef     = useRef(null);   // luminosity threshold
  const rtBlurHRef      = useRef(null);   // horizontal blur
  const rtBlurVRef      = useRef(null);   // vertical blur
  const rtBlurH2Ref     = useRef(null);   // second horizontal blur pass
  const rtBlurV2Ref     = useRef(null);   // second vertical blur pass
  const rtCompositeRef  = useRef(null);   // bloom composite

  // Shader materials
  const threshMatRef    = useRef(null);
  const blurHMatRef     = useRef(null);
  const blurVMatRef     = useRef(null);
  const blurH2MatRef    = useRef(null);
  const blurV2MatRef    = useRef(null);
  const compositeMatRef = useRef(null);
  const finalMatRef     = useRef(null);

  const quadGeoRef      = useRef(null);

  // Current animated values (smoothly lerped each frame)
  const currentRef = useRef({
    bloomStrength:       0.55,
    bloomThreshold:      0.35,
    chromaticAberration: 0.004,
    grainIntensity:      0.025,
    vignetteStrength:    2.2,
    vignetteRadius:      0.65,
    scanlineIntensity:   0.08,
    bloomColor:          new THREE.Color(0.0, 0.83, 1.0),
    colorGrade:          new THREE.Color(0.92, 0.96, 1.05),
    contrast:            1.08,
    saturation:          1.15,
    brightness:          1.0,
    flickerVal:          0,
  });

  const initGL = useCallback(() => {
    const mount = mountRef.current;
    if (!mount || rendererRef.current) return;

    const W = mount.clientWidth;
    const H = mount.clientHeight;

    // ── Renderer ──
    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: false,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(1); // always 1:1 for post-processing
    renderer.setSize(W, H);
    renderer.autoClear = false;
    mount.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // ── Scene / camera ──
    const scene  = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    sceneRef.current  = scene;
    cameraRef.current = camera;

    // ── Fullscreen quad ──
    const quadGeo = createFullscreenQuad();
    quadGeoRef.current = quadGeo;

    // ── Render targets ──
    const mkRT  = (scale = 1) => createRenderTarget(Math.floor(W * scale), Math.floor(H * scale), true);
    rtMainRef      .current = mkRT(1);
    rtThreshRef    .current = mkRT(0.5);
    rtBlurHRef     .current = mkRT(0.5);
    rtBlurVRef     .current = mkRT(0.5);
    rtBlurH2Ref    .current = mkRT(0.25);
    rtBlurV2Ref    .current = mkRT(0.25);
    rtCompositeRef .current = mkRT(1);

    // ── Source texture (webcam / canvas 2D) ──
    const srcTex = new THREE.Texture();
    srcTex.minFilter = THREE.LinearFilter;
    srcTex.magFilter = THREE.LinearFilter;
    srcTex.colorSpace = THREE.SRGBColorSpace;
    sourceTexRef.current = srcTex;

    // ── Materials ──

    // 1. Luminosity threshold
    threshMatRef.current = new THREE.ShaderMaterial({
      vertexShader: FULLSCREEN_VERT,
      fragmentShader: THRESHOLD_FRAG,
      uniforms: {
        tInput:     { value: srcTex },
        uThreshold: { value: 0.35 },
        uSmoothing: { value: 0.08 },
      },
    });

    // 2. Horizontal blur (full res → half res)
    blurHMatRef.current = new THREE.ShaderMaterial({
      vertexShader: FULLSCREEN_VERT,
      fragmentShader: BLUR_FRAG,
      uniforms: {
        tInput:      { value: rtThreshRef.current.texture },
        uResolution: { value: new THREE.Vector2(W * 0.5, H * 0.5) },
        uDirection:  { value: new THREE.Vector2(1, 0) },
      },
    });

    // 3. Vertical blur
    blurVMatRef.current = new THREE.ShaderMaterial({
      vertexShader: FULLSCREEN_VERT,
      fragmentShader: BLUR_FRAG,
      uniforms: {
        tInput:      { value: rtBlurHRef.current.texture },
        uResolution: { value: new THREE.Vector2(W * 0.5, H * 0.5) },
        uDirection:  { value: new THREE.Vector2(0, 1) },
      },
    });

    // 4. Second horizontal blur (quarter res)
    blurH2MatRef.current = new THREE.ShaderMaterial({
      vertexShader: FULLSCREEN_VERT,
      fragmentShader: BLUR_FRAG,
      uniforms: {
        tInput:      { value: rtBlurVRef.current.texture },
        uResolution: { value: new THREE.Vector2(W * 0.25, H * 0.25) },
        uDirection:  { value: new THREE.Vector2(1, 0) },
      },
    });

    // 5. Second vertical blur
    blurV2MatRef.current = new THREE.ShaderMaterial({
      vertexShader: FULLSCREEN_VERT,
      fragmentShader: BLUR_FRAG,
      uniforms: {
        tInput:      { value: rtBlurH2Ref.current.texture },
        uResolution: { value: new THREE.Vector2(W * 0.25, H * 0.25) },
        uDirection:  { value: new THREE.Vector2(0, 1) },
      },
    });

    // 6. Bloom composite (add blur on top of source)
    compositeMatRef.current = new THREE.ShaderMaterial({
      vertexShader: FULLSCREEN_VERT,
      fragmentShader: BLOOM_COMPOSITE_FRAG,
      uniforms: {
        tBase:         { value: srcTex },
        tBloom:        { value: rtBlurV2Ref.current.texture },
        uBloomStrength:{ value: 0.55 },
        uBloomColor:   { value: new THREE.Color(0.0, 0.83, 1.0) },
      },
    });

    // 7. Final pass — CA + grain + vignette + scanlines + color grade
    finalMatRef.current = new THREE.ShaderMaterial({
      vertexShader: FULLSCREEN_VERT,
      fragmentShader: FINAL_FRAG,
      uniforms: {
        tInput:              { value: rtCompositeRef.current.texture },
        uTime:               { value: 0 },
        uChromaticAberration:{ value: 0.004 },
        uGrainIntensity:     { value: 0.025 },
        uVignetteStrength:   { value: 2.2 },
        uVignetteRadius:     { value: 0.65 },
        uScanlineIntensity:  { value: 0.08 },
        uScanlineCount:      { value: 800 },
        uFlicker:            { value: 0 },
        uResolution:         { value: new THREE.Vector2(W, H) },
        uColorGrade:         { value: new THREE.Color(0.92, 0.96, 1.05) },
        uContrast:           { value: 1.08 },
        uSaturation:         { value: 1.15 },
        uBrightness:         { value: 1.0 },
      },
    });

    // Resize handler
    const onResize = () => {
      const W2 = mount.clientWidth;
      const H2 = mount.clientHeight;
      renderer.setSize(W2, H2);

      rtMainRef.current.setSize(W2, H2);
      rtThreshRef.current.setSize(Math.floor(W2 * 0.5), Math.floor(H2 * 0.5));
      rtBlurHRef.current.setSize(Math.floor(W2 * 0.5), Math.floor(H2 * 0.5));
      rtBlurVRef.current.setSize(Math.floor(W2 * 0.5), Math.floor(H2 * 0.5));
      rtBlurH2Ref.current.setSize(Math.floor(W2 * 0.25), Math.floor(H2 * 0.25));
      rtBlurV2Ref.current.setSize(Math.floor(W2 * 0.25), Math.floor(H2 * 0.25));
      rtCompositeRef.current.setSize(W2, H2);

      blurHMatRef.current.uniforms.uResolution.value.set(W2 * 0.5, H2 * 0.5);
      blurVMatRef.current.uniforms.uResolution.value.set(W2 * 0.5, H2 * 0.5);
      blurH2MatRef.current.uniforms.uResolution.value.set(W2 * 0.25, H2 * 0.25);
      blurV2MatRef.current.uniforms.uResolution.value.set(W2 * 0.25, H2 * 0.25);
      finalMatRef.current.uniforms.uResolution.value.set(W2, H2);
    };
    window.addEventListener('resize', onResize);

    stateRef.current.cleanup = () => {
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      [rtMainRef, rtThreshRef, rtBlurHRef, rtBlurVRef, rtBlurH2Ref, rtBlurV2Ref, rtCompositeRef]
        .forEach((r) => r.current?.dispose());
      [threshMatRef, blurHMatRef, blurVMatRef, blurH2MatRef, blurV2MatRef, compositeMatRef, finalMatRef]
        .forEach((m) => m.current?.dispose());
      quadGeo.dispose();
      if (mount.contains(renderer.domElement)) mount.removeChild(renderer.domElement);
    };
  }, []);

  // ── Render one fullscreen quad with a given material into a given RT ──
  const renderPass = useCallback((material, target) => {
    const renderer = rendererRef.current;
    const scene    = sceneRef.current;
    const camera   = cameraRef.current;
    if (!renderer || !scene || !camera) return;

    // Replace or add mesh
    scene.clear();
    const mesh = new THREE.Mesh(quadGeoRef.current, material);
    scene.add(mesh);

    renderer.setRenderTarget(target || null);
    renderer.clear();
    renderer.render(scene, camera);
  }, []);

  // ── Main animation loop ──
  const animate = useCallback(() => {
    rafRef.current = requestAnimationFrame(animate);

    const renderer = rendererRef.current;
    if (!renderer) return;

    const t    = clockRef.current.getElapsedTime();
    const dt   = clockRef.current.getDelta ? 0.016 : 0.016;
    const LERP = 0.06;

    // ── Read store state ──
    const {
      activeMode, techniqueActive, domainActive, screenShake,
      gestureConfidence, handDetected,
    } = useStore.getState();

    const cfg = MODE_PP_CONFIGS[activeMode] || MODE_PP_CONFIGS.gojo;
    const cur = currentRef.current;

    // Dynamic overrides based on game state
    let targetBloomStrength  = cfg.bloomStrength;
    let targetCA             = cfg.chromaticAberration;
    let targetGrain          = cfg.grainIntensity;
    let targetVigStr         = cfg.vignetteStrength;
    let targetVigRad         = cfg.vignetteRadius;
    let targetScanline       = cfg.scanlineIntensity;
    let targetBrightness     = cfg.brightness;
    let targetFlicker        = 0;

    if (techniqueActive) {
      targetBloomStrength  *= 3.5;
      targetCA             *= 5.0;
      targetGrain          *= 2.5;
      targetVigStr         *= 1.6;
      targetFlicker         = 0.5;
      targetBrightness     *= 1.12;
    }

    if (domainActive) {
      targetBloomStrength  *= 2.2;
      targetGrain          *= 1.8;
      targetVigStr         *= 2.0;
      targetVigRad         *= 0.75;
      targetScanline       *= 2.5;
      targetFlicker         = 0.3;
      targetBrightness     *= 0.88;
    }

    if (screenShake) {
      targetCA *= 4.0;
      targetFlicker = 0.8;
    }

    // Gesture confidence adds subtle bloom
    if (handDetected && gestureConfidence > 0.5) {
      targetBloomStrength += gestureConfidence * 0.25;
    }

    // Smooth lerp all values
    const L = techniqueActive ? 0.18 : LERP;
    cur.bloomStrength       = lerp(cur.bloomStrength,       targetBloomStrength,  L);
    cur.chromaticAberration = lerp(cur.chromaticAberration, targetCA,             L);
    cur.grainIntensity      = lerp(cur.grainIntensity,      targetGrain,          L);
    cur.vignetteStrength    = lerp(cur.vignetteStrength,    targetVigStr,         L);
    cur.vignetteRadius      = lerp(cur.vignetteRadius,      targetVigRad,         L);
    cur.scanlineIntensity   = lerp(cur.scanlineIntensity,   targetScanline,       L);
    cur.brightness          = lerp(cur.brightness,          targetBrightness,     L);
    cur.flickerVal          = lerp(cur.flickerVal,          targetFlicker + (Math.random() < 0.05 ? Math.random() * 0.4 : 0), 0.25);

    cur.bloomColor .lerp(cfg.bloomColor,  L);
    cur.colorGrade .lerp(cfg.colorGrade,  L);
    cur.contrast    = lerp(cur.contrast,   cfg.contrast,    L);
    cur.saturation  = lerp(cur.saturation, cfg.saturation,  L);
    cur.bloomThreshold = lerp(cur.bloomThreshold, cfg.bloomThreshold, LERP);

    // ── Update source texture from the underlying DOM canvas ──
    // We capture the composite of all 2D canvas layers by reading from
    // the main camera feed container's first canvas child, or a ref if provided
    const srcTex = sourceTexRef.current;
    if (srcTex) {
      // If a source canvas ref was provided, use it
      const srcCanvas = sourceCanvasRef?.current;
      if (srcCanvas && (srcCanvas.width > 0) && (srcCanvas.height > 0)) {
        srcTex.image   = srcCanvas;
        srcTex.needsUpdate = true;
      }
    }

    // ── Run pipeline ──

    // Pass 1: Luminosity threshold → rtThresh
    threshMatRef.current.uniforms.uThreshold.value = cur.bloomThreshold;
    renderPass(threshMatRef.current, rtThreshRef.current);

    // Pass 2: Horizontal blur → rtBlurH
    blurHMatRef.current.uniforms.tInput.value = rtThreshRef.current.texture;
    renderPass(blurHMatRef.current, rtBlurHRef.current);

    // Pass 3: Vertical blur → rtBlurV
    blurVMatRef.current.uniforms.tInput.value = rtBlurHRef.current.texture;
    renderPass(blurVMatRef.current, rtBlurVRef.current);

    // Pass 4: Second horizontal blur (wider spread) → rtBlurH2
    blurH2MatRef.current.uniforms.tInput.value = rtBlurVRef.current.texture;
    renderPass(blurH2MatRef.current, rtBlurH2Ref.current);

    // Pass 5: Second vertical blur → rtBlurV2
    blurV2MatRef.current.uniforms.tInput.value = rtBlurH2Ref.current.texture;
    renderPass(blurV2MatRef.current, rtBlurV2Ref.current);

    // Pass 6: Bloom composite (base + blur) → rtComposite
    compositeMatRef.current.uniforms.tBase.value          = sourceTexRef.current;
    compositeMatRef.current.uniforms.tBloom.value         = rtBlurV2Ref.current.texture;
    compositeMatRef.current.uniforms.uBloomStrength.value = cur.bloomStrength;
    compositeMatRef.current.uniforms.uBloomColor.value    = cur.bloomColor;
    renderPass(compositeMatRef.current, rtCompositeRef.current);

    // Pass 7: Final — CA + grain + vignette + scanlines → screen
    const fu = finalMatRef.current.uniforms;
    fu.tInput.value               = rtCompositeRef.current.texture;
    fu.uTime.value                = t;
    fu.uChromaticAberration.value = cur.chromaticAberration;
    fu.uGrainIntensity.value      = cur.grainIntensity;
    fu.uVignetteStrength.value    = cur.vignetteStrength;
    fu.uVignetteRadius.value      = cur.vignetteRadius;
    fu.uScanlineIntensity.value   = cur.scanlineIntensity;
    fu.uFlicker.value             = cur.flickerVal;
    fu.uColorGrade.value          = cur.colorGrade;
    fu.uContrast.value            = cur.contrast;
    fu.uSaturation.value          = cur.saturation;
    fu.uBrightness.value          = cur.brightness;

    renderPass(finalMatRef.current, null); // null → renders to screen
  }, [renderPass, sourceCanvasRef]);

  useEffect(() => {
    initGL();
    rafRef.current = requestAnimationFrame(animate);
    return () => {
      cancelAnimationFrame(rafRef.current);
      stateRef.current.cleanup?.();
    };
  }, [initGL, animate]);

  return (
    <div
      ref={mountRef}
      className="absolute inset-0 pointer-events-none"
      style={{ zIndex: 48 }}
    />
  );
}
