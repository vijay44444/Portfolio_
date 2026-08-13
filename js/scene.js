/* =========================================================
   scene.js — Three.js interactive 3D background
   Two particle systems:
     1. A distant rotating starfield (ambient depth)
     2. A glowing Torus Knot built from points, orbiting slowly
        and reacting to mouse position
   Camera has a subtle parallax based on mouse + scroll depth.
   ========================================================= */

(function () {
  const canvas = document.getElementById('bg-canvas');

  // ---- Renderer ----
  // alpha: true lets the dark CSS background show through / blend with fog
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  // ---- Scene & Camera ----
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    60,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
  );
  camera.position.z = 30;

  // ---- Lighting (adds subtle depth to the point materials' glow) ----
  const ambient = new THREE.AmbientLight(0x66fcf1, 0.4);
  scene.add(ambient);

  const pointLight = new THREE.PointLight(0x66fcf1, 1.2, 100);
  pointLight.position.set(10, 10, 20);
  scene.add(pointLight);

  // ---------------------------------------------------------
  // 1. Background starfield — sparse, distant, slow-drifting
  // ---------------------------------------------------------
  const starCount = 1200;
  const starGeometry = new THREE.BufferGeometry();
  const starPositions = new Float32Array(starCount * 3);

  for (let i = 0; i < starCount; i++) {
    starPositions[i * 3] = (Math.random() - 0.5) * 200;     // x
    starPositions[i * 3 + 1] = (Math.random() - 0.5) * 200; // y
    starPositions[i * 3 + 2] = (Math.random() - 0.5) * 200; // z
  }
  starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));

  const starMaterial = new THREE.PointsMaterial({
    color: 0x45a29e,
    size: 0.6,
    transparent: true,
    opacity: 0.6,
    sizeAttenuation: true
  });

  const starField = new THREE.Points(starGeometry, starMaterial);
  scene.add(starField);

  // ---------------------------------------------------------
  // 2. Centerpiece — Torus Knot rendered as glowing points
  //    (built from TorusKnotGeometry's vertex data rather than
  //    a solid mesh, to get the "particle network" look)
  // ---------------------------------------------------------
  const knotGeometry = new THREE.TorusKnotGeometry(9, 2.6, 200, 24);
  const knotMaterial = new THREE.PointsMaterial({
    color: 0x66fcf1,
    size: 0.14,
    transparent: true,
    opacity: 0.9,
    sizeAttenuation: true
  });
  const knotPoints = new THREE.Points(knotGeometry, knotMaterial);
  scene.add(knotPoints);

  // Thin wireframe overlay for extra "circuit" structure on the knot
  const wireGeometry = new THREE.TorusKnotGeometry(9, 2.6, 100, 12);
  const wireMaterial = new THREE.MeshBasicMaterial({
    color: 0x45a29e,
    wireframe: true,
    transparent: true,
    opacity: 0.12
  });
  const knotWire = new THREE.Mesh(wireGeometry, wireMaterial);
  scene.add(knotWire);

  // ---------------------------------------------------------
  // Mouse & scroll tracked parallax
  // ---------------------------------------------------------
  const pointer = { x: 0, y: 0 };   // normalized -1..1
  let scrollFactor = 0;             // 0..1 based on page scroll depth

  window.addEventListener('mousemove', (e) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
  });

  window.addEventListener('scroll', () => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    scrollFactor = maxScroll > 0 ? window.scrollY / maxScroll : 0;
  });

  // ---------------------------------------------------------
  // Resize handling
  // ---------------------------------------------------------
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // ---------------------------------------------------------
  // Animation loop
  // ---------------------------------------------------------
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const elapsed = clock.getElapsedTime();

    // Idle rotation of the knot + wireframe
    knotPoints.rotation.x = elapsed * 0.08;
    knotPoints.rotation.y = elapsed * 0.12;
    knotWire.rotation.copy(knotPoints.rotation);

    // Slow ambient star drift
    starField.rotation.y = elapsed * 0.01;

    // Camera parallax: mouse shifts target position, scroll shifts depth
    const targetX = pointer.x * 4;              // horizontal shift factor
    const targetY = -pointer.y * 3;              // vertical shift factor
    const targetZ = 30 - scrollFactor * 18;       // "descend" into the scene while scrolling

    camera.position.x += (targetX - camera.position.x) * 0.04;
    camera.position.y += (targetY - camera.position.y) * 0.04;
    camera.position.z += (targetZ - camera.position.z) * 0.04;
    camera.lookAt(scene.position);

    renderer.render(scene, camera);
  }

  animate();
})();