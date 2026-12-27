import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

const COLOR_MAP = {
  Vegetables: 0x2e8b57,
  Flowers: 0xe75480,
  "Office / Indoor": 0x3b8c6e,
  Herbs: 0x52b788,
};

const PLANT_COLOR_OVERRIDES = {
  Marigold: 0xf59e0b,
  Sunflower: 0xfacc15,
  Rose: 0xdc2626,
  Hibiscus: 0xec4899,
  Jasmine: 0xf8fafc,
  Lavender: 0x8b5cf6,
  Petunia: 0xc026d3,
  Bougainvillea: 0xdb2777,
  Lotus: 0xf9a8d4,
  Tulip: 0xf43f5e,
  Lily: 0xfef9c3,
  Potato: 0x4d7c0f,
  Tomato: 0xef4444,
  "Bell Pepper": 0x22c55e,
  Chilli: 0xdc2626,
  Carrot: 0xf97316,
  Brinjal: 0x6b21a8,
};

export default function Garden3D({ grid = {}, plantsMap = {}, spaceId = "home" }) {
  const mountRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 640;
    const height = 420;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf4f8f5);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(11, 10, 12);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.maxPolarAngle = Math.PI / 2.15;
    controls.minDistance = 6;
    controls.maxDistance = 24;

    // Lighting
    scene.add(new THREE.AmbientLight(0xffffff, 0.72));
    const sun = new THREE.DirectionalLight(0xfff7e6, 1.15);
    sun.position.set(10, 16, 10);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    scene.add(sun);

    // Base lawn / floor
    const floorColor = spaceId === "office" ? 0xe6dfd5 : spaceId === "terrace" ? 0xcfd6d2 : 0x5f9e53;
    const lawn = new THREE.Mesh(
      new THREE.BoxGeometry(14, 0.4, 11),
      new THREE.MeshStandardMaterial({ color: floorColor, roughness: 0.9 })
    );
    lawn.position.y = -0.2;
    lawn.receiveShadow = true;
    scene.add(lawn);

    // Perimeter hedge / parapet walls
    const wallColor = spaceId === "office" ? 0x64748b : spaceId === "terrace" ? 0x94a3b8 : 0x2f6b32;
    const backWall = new THREE.Mesh(
      new THREE.BoxGeometry(14, spaceId === "office" ? 2.8 : 1.3, 0.5),
      new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.85 })
    );
    backWall.position.set(0, spaceId === "office" ? 1.4 : 0.65, -5.25);
    backWall.castShadow = true;
    backWall.receiveShadow = true;
    scene.add(backWall);

    // Wooden House / Garden Room on left (for home / terrace / kitchen)
    if (spaceId === "home" || spaceId === "kitchen" || spaceId === "terrace") {
      const house = new THREE.Mesh(
        new THREE.BoxGeometry(3.2, 2.2, 3.0),
        new THREE.MeshStandardMaterial({ color: 0xb08968, roughness: 0.8 })
      );
      house.position.set(-4.8, 1.1, -2.5);
      house.castShadow = true;
      house.receiveShadow = true;
      scene.add(house);

      const roof = new THREE.Mesh(
        new THREE.BoxGeometry(3.6, 0.28, 3.4),
        new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7 })
      );
      roof.position.set(-4.8, 2.34, -2.5);
      roof.castShadow = true;
      scene.add(roof);

      const glassDoor = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 1.6, 1.5),
        new THREE.MeshStandardMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.75 })
      );
      glassDoor.position.set(-3.18, 0.9, -2.5);
      scene.add(glassDoor);
    }

    // Wooden Pergola in back-center
    const woodMat = new THREE.MeshStandardMaterial({ color: 0xc29b61, roughness: 0.8 });
    const postCoords = [
      [-1.1, -3.9], [1.1, -3.9], [-1.1, -1.9], [1.1, -1.9],
    ];
    postCoords.forEach(([x, z]) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.0, 0.14), woodMat);
      post.position.set(x, 1.0, z);
      post.castShadow = true;
      scene.add(post);
    });
    for (let i = -1.1; i <= 1.1; i += 0.44) {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 2.2), woodMat);
      beam.position.set(i, 2.05, -2.9);
      beam.castShadow = true;
      scene.add(beam);
    }

    // White stepping-stone walkway
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0xeff3f0, roughness: 0.7 });
    for (let z = -1; z <= 4.5; z += 0.72) {
      const stone = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.08, 0.48), stoneMat);
      stone.position.set(-2.3, 0.04, z);
      stone.receiveShadow = true;
      scene.add(stone);
    }

    // Render planted 6x8 grid cells as raised beds + stylized 3D plants
    Object.entries(grid).forEach(([idxStr, name]) => {
      const idx = Number(idxStr);
      const row = Math.floor(idx / 8);
      const col = idx % 8;
      const x = -0.2 + col * 0.82 - 1.4;
      const z = -0.5 + row * 0.82;

      const info = plantsMap[name];
      const color = PLANT_COLOR_OVERRIDES[name] || COLOR_MAP[info?.category] || 0x2f9e5b;

      // Raised wooden planter box
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(0.72, 0.28, 0.72),
        new THREE.MeshStandardMaterial({ color: 0x7c583f, roughness: 0.9 })
      );
      box.position.set(x, 0.14, z);
      box.castShadow = true;
      box.receiveShadow = true;
      scene.add(box);

      // Soil top
      const soil = new THREE.Mesh(
        new THREE.BoxGeometry(0.62, 0.06, 0.62),
        new THREE.MeshStandardMaterial({ color: 0x4b3621, roughness: 1 })
      );
      soil.position.set(x, 0.3, z);
      scene.add(soil);

      // Stylized plant foliage + bloom cap
      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.05, 0.06, 0.35, 6),
        new THREE.MeshStandardMaterial({ color: 0x2d6a4f })
      );
      stem.position.set(x, 0.46, z);
      stem.castShadow = true;
      scene.add(stem);

      const canopy = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.24, 0),
        new THREE.MeshStandardMaterial({ color, roughness: 0.65 })
      );
      canopy.position.set(x, 0.66, z);
      canopy.castShadow = true;
      scene.add(canopy);
    });

    // Decorative corner trees
    const treePositions = [
      [-5.5, 2.2, 0x9b2c2c],
      [5.4, -3.5, 0xf1f5f9],
      [5.6, 2.4, 0x2d6a4f],
    ];
    treePositions.forEach(([tx, tz, tc]) => {
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.2, 1.5, 8),
        new THREE.MeshStandardMaterial({ color: 0x5c4033 })
      );
      trunk.position.set(tx, 0.75, tz);
      trunk.castShadow = true;
      scene.add(trunk);

      const foliage = new THREE.Mesh(
        new THREE.SphereGeometry(1.15, 10, 10),
        new THREE.MeshStandardMaterial({ color: tc, roughness: 0.8 })
      );
      foliage.position.set(tx, 2.1, tz);
      foliage.castShadow = true;
      scene.add(foliage);
    });

    let frameId;
    function animate() {
      frameId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    }
    animate();

    function handleResize() {
      if (!container) return;
      const w = container.clientWidth || 640;
      camera.aspect = w / height;
      camera.updateProjectionMatrix();
      renderer.setSize(w, height);
    }
    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", handleResize);
      controls.dispose();
      renderer.dispose();
    };
  }, [grid, plantsMap, spaceId]);

  return (
    <div className="rounded-4 overflow-hidden border" style={{ background: "#f4f8f5" }}>
      <div ref={mountRef} style={{ width: "100%", height: 420 }} />
      <div className="px-3 py-2 bg-white border-top small text-muted text-center">
        🖱️ Drag to rotate 360° · Scroll to zoom · Updates live from your 6×8 plant grid!
      </div>
    </div>
  );
}