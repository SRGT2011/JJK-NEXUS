import { useEffect, useRef, useCallback } from 'react';
import * as THREE from 'three';
import { motion, AnimatePresence } from 'framer-motion';
import useStore from '../../stores/useStore';

// Per-domain 3D configurations
const DOMAIN_SCENES = {
  malevolentShrine: {
    name: 'MALEVOLENT SHRINE',
    bgColor: 0x0a0002,
    fogColor: 0x200008,
    primaryColor: new THREE.Color(0xff0040),
    buildScene: (scene) => buildSukunaScene(scene),
  },
  unlimitedVoid: {
    name: 'UNLIMITED VOID',
    bgColor: 0x000010,
    fogColor: 0x000020,
    primaryColor: new THREE.Color(0x00d4ff),
    buildScene: (scene) => buildGojoScene(scene),
  },
  chimeraShadowGarden: {
    name: 'CHIMERA SHADOW GARDEN',
    bgColor: 0x010008,
    fogColor: 0x050015,
    primaryColor: new THREE.Color(0x7700cc),
    buildScene: (scene) => buildMegumiScene(scene),
  },
  hollowPurple: {
    name: 'HOLLOW PURPLE',
    bgColor: 0x060010,
    fogColor: 0x100020,
    primaryColor: new THREE.Color(0xcc44ff),
    buildScene: (scene) => buildHollowPurpleScene(scene),
  },
  maharagaAdaptation: {
    name: 'MAHORAGA ADAPTATION',
    bgColor: 0x080600,
    fogColor: 0x150f00,
    primaryColor: new THREE.Color(0xffaa00),
    buildScene: (scene) => buildMaharagaScene(scene),
  },
  blackFlash: {
    name: 'BLACK FLASH',
    bgColor: 0x000000,
    fogColor: 0x050505,
    primaryColor: new THREE.Color(0xffffff),
    buildScene: (scene) => buildBlackFlashScene(scene),
  },
};

function buildSukunaScene(scene) {
  const objects = [];
  // Shrine pillars
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const geo = new THREE.CylinderGeometry(0.15, 0.2, 10, 6);
    const mat = new THREE.MeshBasicMaterial({ color: 0x1a0005, transparent: true, opacity: 0.9 });
    const pillar = new THREE.Mesh(geo, mat);
    pillar.position.set(Math.cos(angle) * 7, 2, Math.sin(angle) * 7);
    scene.add(pillar);
    objects.push(pillar);

    // Cursed energy lines on pillar
    const lineGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(Math.cos(angle) * 7, -3, Math.sin(angle) * 7),
      new THREE.Vector3(Math.cos(angle) * 7, 7, Math.sin(angle) * 7),
    ]);
    const lineMat = new THREE.LineBasicMaterial({ color: 0xff0040, transparent: true, opacity: 0.6 });
    scene.add(new THREE.Line(lineGeo, lineMat));
  }

  // Floating slashes
  for (let s = 0; s < 12; s++) {
    const pts = [
      new THREE.Vector3(-3 + Math.random() * 6, Math.random() * 6 - 3, Math.random() * 4 - 2),
      new THREE.Vector3(-3 + Math.random() * 6, Math.random() * 6 - 3, Math.random() * 4 - 2),
    ];
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = new THREE.LineBasicMaterial({ color: 0xff0040, transparent: true, opacity: 0.4 + Math.random() * 0.4 });
    const slash = new THREE.Line(geo, mat);
    scene.add(slash);
    objects.push(slash);
  }

  // Ground cracks
  const crackGeo = new THREE.CircleGeometry(8, 3);
  const crackMat = new THREE.MeshBasicMaterial({ color: 0x330010, transparent: true, opacity: 0.5, wireframe: true });
  const crack = new THREE.Mesh(crackGeo, crackMat);
  crack.rotation.x = -Math.PI / 2;
  crack.position.y = -3;
  scene.add(crack);
  objects.push(crack);

  return objects;
}

function buildGojoScene(scene) {
  const objects = [];
  // Infinity lattice - hexagonal grid
  for (let x = -6; x <= 6; x += 2) {
    for (let y = -4; y <= 4; y += 2) {
      const geo = new THREE.EdgesGeometry(new THREE.BoxGeometry(1.5, 1.5, 1.5));
      const mat = new THREE.LineBasicMaterial({ color: 0x00d4ff, transparent: true, opacity: 0.1 + Math.random() * 0.15 });
      const cube = new THREE.LineSegments(geo, mat);
      cube.position.set(x, y, -5 + Math.random() * 4);
      cube.rotation.set(Math.random(), Math.random(), Math.random());
      scene.add(cube);
      objects.push(cube);
    }
  }

  // Central void sphere
  const sphereGeo = new THREE.SphereGeometry(2, 32, 32);
  const sphereMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uColor: { value: new THREE.Color(0x00d4ff) } },
    vertexShader: `
      varying vec3 vNormal;
      void main() {
        vNormal = normal;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uTime;
      varying vec3 vNormal;
      void main() {
        float f = pow(1.0 - abs(dot(vNormal, vec3(0,0,1))), 2.0);
        gl_FragColor = vec4(uColor * f, f * 0.5);
      }
    `,
    transparent: true,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
  });
  const voidSphere = new THREE.Mesh(sphereGeo, sphereMat);
  scene.add(voidSphere);
  objects.push(voidSphere);

  // Particle streams
  const streamCount = 200;
  const streamGeo = new THREE.BufferGeometry();
  const streamPos = new Float32Array(streamCount * 3);
  for (let i = 0; i < streamCount; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = 2 + Math.random() * 5;
    streamPos[i * 3] = Math.cos(a) * r;
    streamPos[i * 3 + 1] = (Math.random() - 0.5) * 8;
    streamPos[i * 3 + 2] = Math.sin(a) * r;
  }
  streamGeo.setAttribute('position', new THREE.BufferAttribute(streamPos, 3));
  const streamMat = new THREE.PointsMaterial({ color: 0x00d4ff, size: 0.06, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending });
  scene.add(new THREE.Points(streamGeo, streamMat));

  return objects;
}

function buildMegumiScene(scene) {
  const objects = [];
  // Shadow floor
  const floorGeo = new THREE.PlaneGeometry(30, 30, 20, 20);
  const floorMat = new THREE.MeshBasicMaterial({ color: 0x050010, transparent: true, opacity: 0.95, wireframe: true });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -3;
  scene.add(floor);

  // Shadow tendrils
  for (let t = 0; t < 15; t++) {
    const points = [];
    const baseX = (Math.random() - 0.5) * 12;
    const baseZ = (Math.random() - 0.5) * 10;
    for (let s = 0; s <= 10; s++) {
      points.push(new THREE.Vector3(
        baseX + Math.sin(s * 0.5 + t) * 0.5,
        s * 0.6 - 3,
        baseZ + Math.cos(s * 0.5) * 0.5
      ));
    }
    const curve = new THREE.CatmullRomCurve3(points);
    const geo = new THREE.TubeGeometry(curve, 20, 0.02, 4, false);
    const mat = new THREE.MeshBasicMaterial({ color: 0x7700cc, transparent: true, opacity: 0.5 + Math.random() * 0.4 });
    const tendril = new THREE.Mesh(geo, mat);
    scene.add(tendril);
    objects.push(tendril);
  }

  // Shikigami summoning circles
  for (let c = 0; c < 3; c++) {
    const ringGeo = new THREE.RingGeometry(1 + c * 1.5, 1.02 + c * 1.5, 6 + c * 2);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x7700cc, transparent: true, opacity: 0.3 - c * 0.08, side: THREE.DoubleSide });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = -2.9;
    scene.add(ring);
    objects.push(ring);
  }

  return objects;
}

function buildHollowPurpleScene(scene) {
  const objects = [];
  // Purple energy orb
  const orbGeo = new THREE.SphereGeometry(1.2, 32, 32);
  const orbMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    vertexShader: `varying vec3 vPos; void main() { vPos = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      uniform float uTime;
      varying vec3 vPos;
      void main() {
        float r = sin(vPos.y * 3.0 + uTime) * 0.5 + 0.5;
        float b = cos(vPos.x * 3.0 + uTime * 1.3) * 0.5 + 0.5;
        gl_FragColor = vec4(r * 0.8, 0.1, b, 0.9 * (r + b) * 0.5);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
  });
  const orb = new THREE.Mesh(orbGeo, orbMat);
  orb.position.set(0, 0.5, 0);
  scene.add(orb);
  objects.push(orb);

  // Beam trail
  const beamGeo = new THREE.CylinderGeometry(0.05, 0.3, 20, 8, 1, true);
  const beamMat = new THREE.MeshBasicMaterial({ color: 0xcc44ff, transparent: true, opacity: 0.15, side: THREE.DoubleSide });
  const beam = new THREE.Mesh(beamGeo, beamMat);
  beam.position.set(0, 0, -5);
  beam.rotation.x = Math.PI / 2;
  scene.add(beam);
  objects.push(beam);

  // Red and Blue converging particles
  for (let side = 0; side < 2; side++) {
    const pCount = 100;
    const pGeo = new THREE.BufferGeometry();
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      pPos[i * 3] = (side === 0 ? -1 : 1) * (4 + Math.random() * 4);
      pPos[i * 3 + 1] = (Math.random() - 0.5) * 4;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 4;
    }
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({
      color: side === 0 ? 0xff0040 : 0x0066ff,
      size: 0.08,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
    });
    scene.add(new THREE.Points(pGeo, pMat));
  }

  return objects;
}

function buildMaharagaScene(scene) {
  const objects = [];
  // Sacred wheel
  const spokes = 8;
  for (let s = 0; s < spokes; s++) {
    const angle = (s / spokes) * Math.PI * 2;
    const spokeGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(Math.cos(angle) * 5, 0, Math.sin(angle) * 5),
    ]);
    const spokeMat = new THREE.LineBasicMaterial({ color: 0xffaa00, transparent: true, opacity: 0.6 });
    scene.add(new THREE.Line(spokeGeo, spokeMat));
  }

  // Concentric rings
  for (let r = 1; r <= 4; r++) {
    const ringGeo = new THREE.RingGeometry(r * 1.25, r * 1.25 + 0.02, 32 + r * 8);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xffaa00, transparent: true, opacity: 0.4 - r * 0.07, side: THREE.DoubleSide });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    scene.add(ring);
    objects.push(ring);
  }

  // Sacred geometry - floating triangles
  for (let t = 0; t < 6; t++) {
    const triGeo = new THREE.EdgesGeometry(new THREE.TetrahedronGeometry(0.5 + t * 0.3));
    const triMat = new THREE.LineBasicMaterial({ color: 0xffaa00, transparent: true, opacity: 0.2 + t * 0.05 });
    const tri = new THREE.LineSegments(triGeo, triMat);
    tri.position.set(
      Math.cos((t / 6) * Math.PI * 2) * 3,
      Math.sin(t) * 1.5,
      Math.sin((t / 6) * Math.PI * 2) * 3
    );
    scene.add(tri);
    objects.push(tri);
  }

  return objects;
}

function buildBlackFlashScene(scene) {
  const objects = [];
  // Pure black with white impact lines
  for (let i = 0; i < 20; i++) {
    const angle = Math.random() * Math.PI * 2;
    const len = 2 + Math.random() * 5;
    const geo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(Math.cos(angle) * len, Math.sin(angle) * len, (Math.random() - 0.5) * 3),
    ]);
    const mat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6 + Math.random() * 0.4 });
    scene.add(new THREE.Line(geo, mat));
  }

  // Black orb
  const geo = new THREE.SphereGeometry(0.8, 16, 16);
  const mat = new THREE.MeshBasicMaterial({ color: 0x000000 });
  const orb = new THREE.Mesh(geo, mat);
  scene.add(orb);
  objects.push(orb);

  // Distortion rings
  for (let r = 1; r <= 5; r++) {
    const rGeo = new THREE.RingGeometry(r * 0.8, r * 0.8 + 0.03, 32);
    const rMat = new THREE.MeshBasicMaterial({ color: 0x444444, transparent: true, opacity: 0.3, side: THREE.DoubleSide });
    const ring = new THREE.Mesh(rGeo, rMat);
    ring.rotation.x = -Math.PI / 2;
    scene.add(ring);
    objects.push(ring);
  }

  return objects;
}

// Animate domain objects
function animateDomain(domainKey, objects, t) {
  if (!objects || !objects.length) return;

  switch (domainKey) {
    case 'malevolentShrine':
      objects.forEach((obj, i) => {
        if (obj.isMesh && obj.geometry.type === 'CircleGeometry') {
          obj.rotation.z += 0.005;
        }
        if (obj.isLine) {
          obj.material.opacity = 0.3 + Math.abs(Math.sin(t * 3 + i)) * 0.4;
        }
      });
      break;
    case 'unlimitedVoid':
      objects.forEach((obj, i) => {
        if (obj.geometry?.type === 'EdgesGeometry') return;
        if (obj.isLineSegments) {
          obj.rotation.x += 0.003 * (i % 2 === 0 ? 1 : -1);
          obj.rotation.y += 0.004;
          obj.material.opacity = 0.05 + Math.abs(Math.sin(t + i * 0.5)) * 0.15;
        }
        if (obj.isMesh) {
          obj.rotation.y = t * 0.2;
        }
      });
      break;
    case 'chimeraShadowGarden':
      objects.forEach((obj, i) => {
        if (obj.isMesh && obj.geometry.type === 'TubeGeometry') {
          obj.rotation.y += 0.002 * (i % 2 === 0 ? 1 : -1);
          obj.material.opacity = 0.3 + Math.abs(Math.sin(t * 2 + i)) * 0.4;
        }
        if (obj.isMesh && obj.geometry.type === 'RingGeometry') {
          obj.rotation.z += 0.01 * (i % 2 === 0 ? 1 : -1);
        }
      });
      break;
    case 'maharagaAdaptation':
      objects.forEach((obj, i) => {
        if (obj.isMesh && obj.geometry.type === 'RingGeometry') {
          obj.rotation.z += 0.008 * (i % 2 === 0 ? 1 : -1);
        }
        if (obj.isLineSegments) {
          obj.rotation.y += 0.01;
          obj.position.y = Math.sin(t + i) * 0.3;
        }
      });
      break;
    case 'blackFlash':
      objects.forEach((obj) => {
        if (obj.isMesh && obj.geometry.type === 'RingGeometry') {
          obj.scale.setScalar(1 + Math.sin(t * 5) * 0.05);
          obj.material.opacity = 0.1 + Math.abs(Math.sin(t * 4)) * 0.3;
        }
      });
      break;
    case 'hollowPurple':
      objects.forEach((obj) => {
        if (obj.isMesh && obj.material.uniforms?.uTime) {
          obj.material.uniforms.uTime.value = t;
        }
      });
      break;
  }
}

export default function DomainExpansionThree() {
  const mountRef = useRef(null);
  const rendererRef = useRef(null);
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const clockRef = useRef(new THREE.Clock());
  const rafRef = useRef(null);
  const domainObjectsRef = useRef([]);
  const currentDomainRef = useRef(null);
  const { domainActive, domainExpansion, activeTechnique } = useStore();

  const activeDomain = domainExpansion || activeTechnique;

  const buildRenderer = useCallback(() => {
    const mount = mountRef.current;
    if (!mount || rendererRef.current) return;

    const W = mount.clientWidth;
    const H = mount.clientHeight;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(W, H);
    renderer.setClearColor(0x000000, 0);
    mount.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(75, W / H, 0.1, 100);
    camera.position.set(0, 1.5, 6);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    const animate = () => {
      rafRef.current = requestAnimationFrame(animate);
      const t = clockRef.current.getElapsedTime();

      // Camera shake during domain
      camera.position.x = Math.sin(t * 0.7) * 0.15;
      camera.position.y = 1.5 + Math.cos(t * 0.5) * 0.1;
      camera.lookAt(0, 0, 0);

      animateDomain(currentDomainRef.current, domainObjectsRef.current, t);

      renderer.render(scene, camera);
    };
    animate();

    const onResize = () => {
      const W = mount.clientWidth;
      const H = mount.clientHeight;
      camera.aspect = W / H;
      camera.updateProjectionMatrix();
      renderer.setSize(W, H);
    };
    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('resize', onResize);
      cancelAnimationFrame(rafRef.current);
      renderer.dispose();
      if (mount && mount.contains(renderer.domElement)) {
        mount.removeChild(renderer.domElement);
      }
      rendererRef.current = null;
    };
  }, []);

  // Rebuild domain scene when domain changes
  useEffect(() => {
    if (!sceneRef.current) return;
    const scene = sceneRef.current;

    // Clear old objects
    domainObjectsRef.current.forEach((obj) => {
      scene.remove(obj);
      obj.geometry?.dispose();
      obj.material?.dispose();
    });
    domainObjectsRef.current = [];

    if (!activeDomain) {
      currentDomainRef.current = null;
      return;
    }

    const cfg = DOMAIN_SCENES[activeDomain];
    if (!cfg) return;

    currentDomainRef.current = activeDomain;
    scene.background = new THREE.Color(cfg.bgColor);
    scene.fog = new THREE.FogExp2(cfg.fogColor, 0.05);

    const objects = cfg.buildScene(scene);
    domainObjectsRef.current = objects || [];
  }, [activeDomain]);

  useEffect(() => {
    const cleanup = buildRenderer();
    return cleanup;
  }, [buildRenderer]);

  if (!domainActive && !activeDomain) return null;

  return (
    <AnimatePresence>
      {(domainActive || activeDomain) && (
        <motion.div
          className="absolute inset-0 pointer-events-none"
          style={{ zIndex: 25 }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.7 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
          ref={mountRef}
        />
      )}
    </AnimatePresence>
  );
}
