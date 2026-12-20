/* Visualiseur 3D : maillages .glb allégés uniquement (aucune CAO source n'est publiée).
   Les .glb sont compressés avec meshopt (gltfpack) ; le décodeur est fourni par three.js. */

import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";

async function parseGltf(buffer) {
  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  const gltf = await loader.parseAsync(buffer, "");
  return gltf.scene;
}

/**
 * Monte le visualiseur dans `container` et charge `url`.
 * onStatus(state) : "downloading" | "ready"
 * options.up : axe du fichier qui doit pointer vers le haut : "y" (défaut), "-y" (retourné), "z" (CAO véhicule), "-z"
 */
export async function mountViewer(container, url, onStatus = () => {}, options = {}) {
  const scene = new THREE.Scene();
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;

  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100000);

  // Éclairage pour fond sombre : clé franche, contre-jour pour détacher la silhouette
  scene.add(new THREE.HemisphereLight(0xf2f4f7, 0x1a1d21, 1.15));
  const key = new THREE.DirectionalLight(0xffffff, 2.4);
  const fill = new THREE.DirectionalLight(0xdfe6ee, 0.75);
  const rim = new THREE.DirectionalLight(0xffffff, 1.3);
  scene.add(key, fill, rim);

  onStatus("downloading");
  const res = await fetch(url);
  if (!res.ok) throw new Error("HTTP " + res.status + " — " + url);
  const buffer = await res.arrayBuffer();

  const model = await parseGltf(buffer);

  // Axe "vers le haut" du fichier : rotation autour de X pour le ramener sur l'axe Y de la scène
  const UP_ROTATION = { "y": 0, "-y": Math.PI, "z": -Math.PI / 2, "-z": Math.PI / 2 };
  model.rotation.x = UP_ROTATION[options.up] || 0;
  model.updateMatrixWorld(true);

  // Centre le modèle et le pose sur la grille
  const box = new THREE.Box3().setFromObject(model);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  model.position.sub(new THREE.Vector3(center.x, box.min.y, center.z));
  scene.add(model);

  const radius = Math.max(size.x, size.y, size.z) * 0.5 || 1;
  // Grille au sol discrète
  const grid = new THREE.GridHelper(radius * 6, 30, 0x4a525c, 0x2c3138);
  grid.material.transparent = true;
  grid.material.opacity = 0.55;
  scene.add(grid);

  key.position.set(radius * 3, radius * 5, radius * 4);
  fill.position.set(-radius * 4, radius * 2, -radius * 1);
  rim.position.set(0, radius * 3, -radius * 5);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.autoRotateSpeed = 1.2;
  const target = new THREE.Vector3(0, size.y / 2, 0);

  camera.near = radius / 100;
  camera.far = radius * 200;
  camera.updateProjectionMatrix();

  // Coins de la boîte englobante, une fois le modèle posé sur la grille
  const corners = [];
  for (const x of [-size.x / 2, size.x / 2]) for (const y of [0, size.y]) for (const z of [-size.z / 2, size.z / 2]) {
    corners.push(new THREE.Vector3(x, y, z));
  }

  // Recule la caméra juste assez pour que toute la pièce tienne dans le cadre
  function resetView() {
    const dir = new THREE.Vector3(1, 0.7, 1.2).normalize();
    const forward = dir.clone().negate();
    const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();
    const up = new THREE.Vector3().crossVectors(right, forward);
    const tanV = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const tanH = tanV * camera.aspect;
    let dist = 0;
    for (const c of corners) {
      const p = c.clone().sub(target);
      const depth = p.dot(dir);
      dist = Math.max(dist, depth + Math.abs(p.dot(right)) / tanH, depth + Math.abs(p.dot(up)) / tanV);
    }
    dist *= 1.1;
    camera.position.copy(target).addScaledVector(dir, dist);
    controls.target.copy(target);
    controls.minDistance = radius * 0.3;
    controls.maxDistance = dist * 4;
    controls.update();
  }

  // Arêtes (calculées à la demande)
  let edges = null;
  function toggleEdges() {
    if (!edges) {
      edges = new THREE.Group();
      model.updateMatrixWorld(true);
      model.traverse(o => {
        if (!o.isMesh) return;
        const line = new THREE.LineSegments(
          new THREE.EdgesGeometry(o.geometry, 30),
          new THREE.LineBasicMaterial({ color: 0x0d0f11, transparent: true, opacity: 0.7 })
        );
        line.applyMatrix4(o.matrixWorld);
        edges.add(line);
      });
      edges.visible = false;
      scene.add(edges);
    }
    edges.visible = !edges.visible;
    return edges.visible;
  }

  container.appendChild(renderer.domElement);
  function resize() {
    const w = container.clientWidth, h = container.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(container);
  resize();
  resetView();

  renderer.setAnimationLoop(() => {
    controls.update();
    renderer.render(scene, camera);
  });

  onStatus("ready");

  return {
    resetView,
    toggleEdges,
    toggleRotate() { controls.autoRotate = !controls.autoRotate; return controls.autoRotate; },
    fullscreen() {
      if (document.fullscreenElement) document.exitFullscreen();
      else container.requestFullscreen && container.requestFullscreen();
    }
  };
}
