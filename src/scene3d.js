import * as THREE from "three";

function makeDotTexture() {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const gradient = ctx.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2
  );
  gradient.addColorStop(0, "rgba(255,255,255,1)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

export function initScene(canvas, { reducedMotion = false } = {}) {
  const container = canvas.parentElement;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(0, 0, 6.2);

  const group = new THREE.Group();
  scene.add(group);

  const coreGeo = new THREE.IcosahedronGeometry(1.3, 0);
  const coreMat = new THREE.MeshStandardMaterial({
    color: 0xe0793f,
    flatShading: true,
    roughness: 0.32,
    metalness: 0.3,
    emissive: 0x7a3413,
    emissiveIntensity: 0.4,
  });
  const core = new THREE.Mesh(coreGeo, coreMat);
  group.add(core);

  const shellGeo = new THREE.IcosahedronGeometry(1.82, 1);
  const shellEdges = new THREE.EdgesGeometry(shellGeo);
  const shellMat = new THREE.LineBasicMaterial({
    color: 0xffc491,
    transparent: true,
    opacity: 0.32,
  });
  const shell = new THREE.LineSegments(shellEdges, shellMat);
  group.add(shell);

  const particleCount = 110;
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    const r = 2.9 + Math.random() * 2.3;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = r * Math.cos(phi);
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const particleMat = new THREE.PointsMaterial({
    size: 0.055,
    map: makeDotTexture(),
    transparent: true,
    depthWrite: false,
    color: 0xffb27a,
    opacity: 0.85,
  });
  const particles = new THREE.Points(particleGeo, particleMat);
  scene.add(particles);

  scene.add(new THREE.AmbientLight(0x3a2010, 1.2));
  const key = new THREE.DirectionalLight(0xffd9b0, 1.6);
  key.position.set(3, 4, 5);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xff8c4a, 0.7);
  rim.position.set(-4, -2, -3);
  scene.add(rim);

  const startTime = performance.now();
  const pointer = { x: 0, y: 0 };
  let running = false;
  let raf = null;

  function resize() {
    const { width, height } = container.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  function renderFrame() {
    const t = (performance.now() - startTime) / 1000;

    if (!reducedMotion) {
      group.rotation.y = t * 0.22;
      group.rotation.x = Math.sin(t * 0.3) * 0.16;
      shell.rotation.y = -t * 0.12;
      shell.rotation.x = Math.cos(t * 0.25) * 0.1;
      particles.rotation.y = t * 0.035;
    }

    camera.position.x += (pointer.x * 1.1 - camera.position.x) * 0.045;
    camera.position.y += (-pointer.y * 0.8 - camera.position.y) * 0.045;
    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);

    if (running) raf = requestAnimationFrame(renderFrame);
  }

  function start() {
    if (running || reducedMotion) return;
    running = true;
    raf = requestAnimationFrame(renderFrame);
  }

  function stop() {
    running = false;
    if (raf) cancelAnimationFrame(raf);
  }

  function onPointerMove(e) {
    const rect = container.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    pointer.y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
  }

  function onPointerLeave() {
    pointer.x = 0;
    pointer.y = 0;
  }

  container.addEventListener("pointermove", onPointerMove);
  container.addEventListener("pointerleave", onPointerLeave);

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);
  resize();
  renderFrame();

  const intersectionObserver = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting) start();
      else stop();
    },
    { threshold: 0.15 }
  );
  intersectionObserver.observe(container);
}
