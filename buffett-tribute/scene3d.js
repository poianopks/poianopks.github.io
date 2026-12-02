// 3D 추모 장면: 오마하의 작은 집 + 60년 동전 탑 + 촛불 (three.js, MIT)
import * as THREE from './vendor/three.module.min.js';

export function buildScene(canvas, w, h) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(w, h, false);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0d1424);
  scene.fog = new THREE.Fog(0x0d1424, 18, 34);
  const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 100);

  scene.add(new THREE.AmbientLight(0x8899bb, 0.55));
  const moon = new THREE.DirectionalLight(0xbfd2ff, 0.6); moon.position.set(-6, 10, 4); scene.add(moon);

  // 바닥 (눈 덮인 오마하의 겨울 느낌)
  const ground = new THREE.Mesh(new THREE.CylinderGeometry(7, 7, 0.3, 64), new THREE.MeshStandardMaterial({ color: 0xdfe6ee, roughness: 0.9 }));
  ground.position.y = -0.15; scene.add(ground);

  // 작은 집 (1958년에 산 집을 상징하는 단순한 모형)
  const house = new THREE.Group();
  const wall = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.5, 1.8), new THREE.MeshStandardMaterial({ color: 0xe8dcc4, roughness: 0.8 }));
  wall.position.y = 0.75; house.add(wall);
  const roofGeo = new THREE.ConeGeometry(1.9, 1.0, 4); roofGeo.rotateY(Math.PI / 4);
  const roof = new THREE.Mesh(roofGeo, new THREE.MeshStandardMaterial({ color: 0x7a3b2e, roughness: 0.7 }));
  roof.scale.set(1, 1, 0.8); roof.position.y = 2.0; house.add(roof);
  const winMat = new THREE.MeshStandardMaterial({ color: 0xffd27a, emissive: 0xffb347, emissiveIntensity: 0.9 });
  for (const x of [-0.6, 0.6]) { const win = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 0.05), winMat); win.position.set(x, 0.95, 0.91); house.add(win); }
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.8, 0.05), new THREE.MeshStandardMaterial({ color: 0x4a3426 }));
  door.position.set(0, 0.4, 0.91); house.add(door);
  house.position.set(-2.6, 0, -0.6); scene.add(house);

  // 동전 탑: 1965~2025 60년, 한 해 한 닢씩 (높이는 상징)
  const coinMat = new THREE.MeshStandardMaterial({ color: 0xe0b84a, metalness: 0.35, roughness: 0.35, emissive: 0x3a2800 });
  const coinGeo = new THREE.CylinderGeometry(0.55, 0.55, 0.07, 40);
  const coins = [];
  for (let i = 0; i < 60; i++) {
    const c = new THREE.Mesh(coinGeo, coinMat);
    c.position.set(2.3 + Math.sin(i * 1.7) * 0.03, 0.04 + i * 0.05, 0.2 + Math.cos(i * 2.3) * 0.03);
    scene.add(c); coins.push(c);
  }

  // 촛불
  const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 1.6, 32), new THREE.MeshStandardMaterial({ color: 0xfaf6ec, roughness: 0.6, emissive: 0x5a4a30 }));
  candle.position.set(0, 0.8, 1.6); scene.add(candle);
  const wick = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.15, 8), new THREE.MeshBasicMaterial({ color: 0x222222 }));
  wick.position.set(0, 1.67, 1.6); scene.add(wick);
  const flame = new THREE.Mesh(new THREE.SphereGeometry(0.13, 24, 16), new THREE.MeshBasicMaterial({ color: 0xffc040 }));
  flame.scale.set(1, 2.2, 1); flame.position.set(0, 1.92, 1.6); scene.add(flame);
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 12), new THREE.MeshBasicMaterial({ color: 0xfff6d0 }));
  core.scale.set(1, 2, 1); core.position.set(0, 1.86, 1.6); scene.add(core);
  const glow = new THREE.PointLight(0xffa84a, 2.2, 9, 1.6); glow.position.set(0, 2.1, 1.6); scene.add(glow);

  // 눈송이
  const flakes = [];
  const flakeMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8 });
  for (let i = 0; i < 90; i++) {
    const f = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 6), flakeMat);
    f.userData = { x: (Math.random() - 0.5) * 12, z: (Math.random() - 0.5) * 12, y0: Math.random() * 7, sp: 0.4 + Math.random() * 0.5 };
    scene.add(f); flakes.push(f);
  }

  function render(angle, t, coinCount = 60) {
    const r = 12;
    camera.position.set(Math.sin(angle) * r, 5.2, Math.cos(angle) * r);
    camera.lookAt(0, 1.2, 0);
    coins.forEach((c, i) => { c.visible = i < coinCount; });
    const fl = 1 + Math.sin(t * 11) * 0.08 + Math.sin(t * 7.3) * 0.05;
    flame.scale.set(1, 2.2 * fl, 1); glow.intensity = 2.0 * fl;
    flame.position.x = Math.sin(t * 5) * 0.015;
    flakes.forEach(f => { const u = f.userData; f.position.set(u.x, 7 - ((u.y0 + t * u.sp) % 7), u.z); });
    renderer.render(scene, camera);
  }
  return { render, renderer, camera };
}


