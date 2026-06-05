import { useEffect, useRef, useCallback } from 'react';
import * as THREE from 'three';
import useStore from '../../stores/useStore';

const MODE_CONFIGS = {
  gojo: {
    bg: new THREE.Color(0x000814),
    fogColor: new THREE.Color(0x001428),
    particleColor: new THREE.Color(0x00d4ff),
    gridColor: new THREE.Color(0x001f3f),
    ambientColor: new THREE.Color(0x002244),
  },
  sukuna: {
    bg: new THREE.Color(0x0a0002),
    fogColor: new THREE.Color(0x1a0005),
    particleColor: new THREE.Color(0xff0040),
    gridColor: new THREE.Color(0x2a0010),
    ambientColor: new THREE.Color(0x220005),
  },
  megumi: {
    bg: new THREE.Color(0x010008),
    fogColor: new THREE.Color(0x080015),
    particleColor: new THREE.Color(0x7700cc),
    gridColor: new THREE.Color(0x0d0020),
    ambientColor: new THREE.Color(0x0a0018),
  },
  mahoraga: {
    bg: new THREE.Color(0x080600),
    fogColor: new THREE.Color(0x150f00),
    particleColor: new THREE.Color(0xffaa00),
    gridColor: new THREE.Color(0x1a1000),
    ambientColor: new THREE.Color(0x120d00),
  },
};

export default function ThreeBackground() {
  const mountRef = useRef(null);
  const sceneRef = useRef(null);
  const rendererRef = useRef(null);
  const cameraRef = useRef(null);
  const particlesRef = useRef(null);
  const gridRef = useRef(null);
  const glowSphereRef = useRef(null);
  const clockRef = useRef(new THREE.Clock());
  const rafRef = useRef(null);
  const { activeMode, techniqueActive, domainActive } = useStore();

  const buildScene = useCallback(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const W = mount.clientWidth;
    const H = mount.clientHeight;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(W, H);
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    mount.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Scene + camera
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(60, W / H, 0.1, 1000);
    camera.position.set(0, 2, 8);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    // Fog
    scene.fog = new THREE.FogExp2(0x000814, 0.06);

    // ---- INFINITE GRID ----
    const gridSize = 60;
    const gridDivs = 30;
    const gridGeo = new THREE.BufferGeometry();
    const gridVerts = [];

    for (let i = 0; i <= gridDivs; i++) {
      const t = (i / gridDivs) * gridSize - gridSize / 2;
      // Horizontal lines
      gridVerts.push(-gridSize / 2, 0, t, gridSize / 2, 0, t);
      // Vertical lines
      gridVerts.push(t, 0, -gridSize / 2, t, 0, gridSize / 2);
    }

    gridGeo.setAttribute('position', new THREE.Float32BufferAttribute(gridVerts, 3));
    const gridMat = new THREE.LineBasicMaterial({
      color: 0x001f3f,
      transparent: true,
      opacity: 0.5,
    });
    const grid = new THREE.LineSegments(gridGeo, gridMat);
    grid.position.y = -3;
    scene.add(grid);
    gridRef.current = grid;

    // ---- FLOATING PARTICLES ----
    const particleCount = 800;
    const pGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const velocities = new Float32Array(particleCount * 3);
    const sizes = new Float32Array(particleCount);
    const phases = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3 + 0] = (Math.random() - 0.5) * 30;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 15;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 20 - 5;
      velocities[i * 3 + 0] = (Math.random() - 0.5) * 0.004;
      velocities[i * 3 + 1] = Math.random() * 0.003 + 0.001;
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.003;
      sizes[i] = Math.random() * 3 + 1;
      phases[i] = Math.random() * Math.PI * 2;
    }

    pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    pGeo.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
    pGeo.setAttribute('phase', new THREE.BufferAttribute(phases, 1));

    const pMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: new THREE.Color(0x00d4ff) },
        uPixelRatio: { value: renderer.getPixelRatio() },
      },
      vertexShader: `
        attribute float size;
        attribute float phase;
        uniform float uTime;
        uniform float uPixelRatio;
        varying float vAlpha;

        void main() {
          vec3 pos = position;
          pos.y += sin(uTime * 0.5 + phase) * 0.3;
          pos.x += cos(uTime * 0.3 + phase) * 0.2;

          vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
          gl_Position = projectionMatrix * mvPosition;
          gl_PointSize = size * uPixelRatio * (250.0 / -mvPosition.z);
          vAlpha = 0.3 + 0.4 * sin(uTime + phase);
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        varying float vAlpha;

        void main() {
          float dist = distance(gl_PointCoord, vec2(0.5));
          if (dist > 0.5) discard;
          float strength = 1.0 - (dist * 2.0);
          strength = pow(strength, 2.0);
          gl_FragColor = vec4(uColor, strength * vAlpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);
    particlesRef.current = { mesh: particles, velocities, mat: pMat };

    // ---- GLOW SPHERE (cursed energy core) ----
    const sphereGeo = new THREE.SphereGeometry(0.5, 32, 32);
    const sphereMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: new THREE.Color(0x00d4ff) },
        uIntensity: { value: 0.6 },
      },
      vertexShader: `
        uniform float uTime;
        varying vec3 vNormal;
        varying vec3 vPos;

        void main() {
          vNormal = normal;
          vPos = position;
          vec3 pos = position;
          pos += normal * sin(uTime * 2.0 + position.y * 5.0) * 0.05;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uTime;
        uniform float uIntensity;
        varying vec3 vNormal;
        varying vec3 vPos;

        void main() {
          float fresnel = pow(1.0 - abs(dot(vNormal, vec3(0.0, 0.0, 1.0))), 3.0);
          float pulse = 0.6 + 0.4 * sin(uTime * 3.0);
          gl_FragColor = vec4(uColor * fresnel * pulse * uIntensity, fresnel * 0.8);
        }
      `,
      transparent: true,
      side: THREE.FrontSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const sphere = new THREE.Mesh(sphereGeo, sphereMat);
    sphere.position.set(0, 0, 0);
    scene.add(sphere);
    glowSphereRef.current = { mesh: sphere, mat: sphereMat };

    // ---- AMBIENT LIGHT RINGS ----
    const ringCount = 5;
    for (let r = 0; r < ringCount; r++) {
      const ringGeo = new THREE.RingGeometry(2 + r * 1.5, 2.02 + r * 1.5, 64);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0x00d4ff,
        transparent: true,
        opacity: 0.03 - r * 0.005,
        side: THREE.DoubleSide,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = -3 + r * 0.1;
      scene.add(ring);
    }

    // ---- ENERGY COLUMNS ----
    for (let c = 0; c < 6; c++) {
      const angle = (c / 6) * Math.PI * 2;
      const radius = 8;
      const colGeo = new THREE.CylinderGeometry(0.01, 0.01, 20, 4);
      const colMat = new THREE.MeshBasicMaterial({
        color: 0x00d4ff,
        transparent: true,
        opacity: 0.08,
      });
      const col = new THREE.Mesh(colGeo, colMat);
      col.position.set(
        Math.cos(angle) * radius,
        7,
        Math.sin(angle) * radius - 5
      );
      scene.add(col);
    }

    // Resize handler
    const onResize = () => {
      const W = mount.clientWidth;
      const H = mount.clientHeight;
      camera.aspect = W / H;
      camera.updateProjectionMatrix();
      renderer.setSize(W, H);
    };
    window.addEventListener('resize', onResize);

    // Animate
    const animate = () => {
      rafRef.current = requestAnimationFrame(animate);
      const t = clockRef.current.getElapsedTime();

      // Update particles
      const { mesh, velocities: vel, mat } = particlesRef.current;
      mat.uniforms.uTime.value = t;
      const pos = mesh.geometry.attributes.position.array;
      for (let i = 0; i < particleCount; i++) {
        pos[i * 3 + 0] += vel[i * 3 + 0];
        pos[i * 3 + 1] += vel[i * 3 + 1];
        pos[i * 3 + 2] += vel[i * 3 + 2];
        // Wrap
        if (pos[i * 3 + 1] > 8) pos[i * 3 + 1] = -8;
        if (pos[i * 3 + 0] > 16) pos[i * 3 + 0] = -16;
        if (pos[i * 3 + 0] < -16) pos[i * 3 + 0] = 16;
      }
      mesh.geometry.attributes.position.needsUpdate = true;

      // Update glow sphere
      if (glowSphereRef.current) {
        glowSphereRef.current.mat.uniforms.uTime.value = t;
        glowSphereRef.current.mesh.rotation.y = t * 0.3;
        glowSphereRef.current.mesh.rotation.x = t * 0.1;
      }

      // Gently orbit camera
      camera.position.x = Math.sin(t * 0.05) * 1.5;
      camera.position.y = 2 + Math.sin(t * 0.08) * 0.5;
      camera.lookAt(0, 0, 0);

      // Grid scroll
      if (gridRef.current) {
        gridRef.current.position.z = (t * 0.3) % (gridSize / gridDivs);
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      window.removeEventListener('resize', onResize);
      cancelAnimationFrame(rafRef.current);
      renderer.dispose();
      if (mount.contains(renderer.domElement)) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Update colors when mode changes
  useEffect(() => {
    const cfg = MODE_CONFIGS[activeMode] || MODE_CONFIGS.gojo;
    if (particlesRef.current) {
      particlesRef.current.mat.uniforms.uColor.value = cfg.particleColor;
    }
    if (glowSphereRef.current) {
      glowSphereRef.current.mat.uniforms.uColor.value = cfg.particleColor;
      glowSphereRef.current.mat.uniforms.uIntensity.value =
        techniqueActive ? 2.0 : 0.6;
    }
    if (sceneRef.current) {
      sceneRef.current.fog.color = cfg.fogColor;
    }
  }, [activeMode, techniqueActive]);

  useEffect(() => {
    const cleanup = buildScene();
    return cleanup;
  }, [buildScene]);

  return (
    <div
      ref={mountRef}
      className="absolute inset-0 pointer-events-none"
      style={{ zIndex: 0 }}
    />
  );
}
