import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import GUI from "lil-gui";
import { FontLoader } from "three/examples/jsm/loaders/FontLoader.js";
import { TextGeometry } from "three/examples/jsm/geometries/TextGeometry.js";
import { min } from "three/tsl";
import { RGBELoader } from "three/examples/jsm/loaders/RGBELoader.js";

/**
 * Base
 */
// Debug
const gui = new GUI();

// Canvas
const canvas = document.querySelector("canvas.webgl");

// Scene
const scene = new THREE.Scene();

// Axes helper
// const axesHelper = new THREE.AxesHelper()
// scene.add(axesHelper)

/**
 * Lights
 */
const spotLight = new THREE.SpotLight(0xffffff);
spotLight.castShadow = true;

/**
 * Textures
 */
const textureLoader = new THREE.TextureLoader();

const matcapTexture = textureLoader.load("/textures/matcaps/3.png");
matcapTexture.colorSpace = THREE.SRGBColorSpace;

const metalColorTexture = textureLoader.load(
  "/textures/metal/Metal059A_4K-JPG_Color.jpg"
);
metalColorTexture.colorSpace = THREE.SRGBColorSpace;

const metalDisplacementTexture = textureLoader.load(
  "./textures/metal/Metal059A_4K-JPG_Displacement.jpg"
);
const metalNormalDXTexture = textureLoader.load(
  "./textures/metal/Metal059A_4K-JPG_NormalDX.jpg"
);
const metalNormalGLTexture = textureLoader.load(
  "./textures/metal/Metal059A_4K-JPG_NormalGL.jpg"
);
const metalMetalnessTexture = textureLoader.load(
  "./textures/metal/Metal059A_4K-JPG_Metalness.jpg"
);
const metalRoughnessTexture = textureLoader.load(
  "./textures/metal/Metal059A_4K-JPG_Roughness.jpg"
);

/**
 * Fonts
 */
const fontLoader = new FontLoader();

fontLoader.load("/fonts/helvetiker_regular.typeface.json", (font) => {
  const textGeometry = new TextGeometry("Lucky Nkosi", {
    font,
    size: 0.5,
    depth: 0.2,
    curveSegments: 25,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.02,
    bevelOffset: 0,
    bevelSegments: 20,
  });

  textGeometry.computeBoundingBox();
  console.log(textGeometry.boundingBox);

  // textGeometry.translate(
  //     -(textGeometry.boundingBox.max.x - 0.02) * 0.5,
  //     -(textGeometry.boundingBox.max.y - 0.02) * 0.5,
  //     -(textGeometry.boundingBox.max.z - 0.02) * 0.5
  // )

  textGeometry.center();

  // const textMaterial = new THREE.MeshBasicMaterial()
  const material = new THREE.MeshPhysicalMaterial({
    map: metalColorTexture,
    matcap: matcapTexture,
  });

  material.metalness = 1.0;
  material.metalnessMap = metalMetalnessTexture;
  material.roughnessMap = metalRoughnessTexture;
  material.metalNormalDXTexture = metalNormalDXTexture;
  material.metalNormalGLTexture = metalNormalGLTexture;

  const text = new THREE.Mesh(textGeometry, material);

  scene.add(text);

  const donutGeometry = new THREE.TorusGeometry(0.3, 0.2, 20, 45);
  const cubeGeometry = new THREE.BoxGeometry(0.3, 0.3, 0.3);

  for (let i = 0; i < 70; ++i) {
    const donut = new THREE.Mesh(donutGeometry, material);
    const cube = new THREE.Mesh(cubeGeometry, material);

    // random donut positions
    donut.position.x = (Math.random() - 0.5) * 10;
    donut.position.y = (Math.random() - 0.5) * 10;
    donut.position.z = (Math.random() - 0.5) * 10;

    // random cube positions
    cube.position.x = (Math.random() - 0.5) * 10;
    cube.position.y = (Math.random() - 0.5) * 10;
    cube.position.z = (Math.random() - 0.5) * 10;

    // random donut rotation
    donut.rotation.x = Math.random() * Math.PI;
    donut.rotation.y = Math.random() * Math.PI;

    // random cube rotation
    cube.rotation.x = Math.random() * Math.PI;
    cube.rotation.y = Math.random() * Math.PI;

    // random scale
    const scale = Math.random();
    donut.scale.set(scale, scale, scale);
    cube.scale.set(scale, scale, scale);

    scene.add(donut, cube);
  }
});

/**
 * Objects
 */

/**
 * Environment Map
 */
const rgbeloader = new RGBELoader();

rgbeloader.load(
  //'./textures/environmentMap/symmetrical_garden_02_4k.hdr',
  //"./textures/environmentMap/golden_bay_4k.hdr",
  './textures/environmentMap/2k.hdr',
  //'./textures/environmentMap/german_town_street_4k.hdr',
  //"./textures/environmentMap/moon_lab_4k.hdr",
  (environmentMap) => {
    environmentMap.mapping = THREE.EquirectangularReflectionMapping;

    scene.background = environmentMap;
    scene.environment = environmentMap;
  }
);

/**
 * Sizes
 */
const sizes = {
  width: window.innerWidth,
  height: window.innerHeight,
};

window.addEventListener("resize", () => {
  // Update sizes
  sizes.width = window.innerWidth;
  sizes.height = window.innerHeight;

  // Update camera
  camera.aspect = sizes.width / sizes.height;
  camera.updateProjectionMatrix();

  // Update renderer
  renderer.setSize(sizes.width, sizes.height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});

/**
 * Camera
 */
// Base camera
const camera = new THREE.PerspectiveCamera(
  75,
  sizes.width / sizes.height,
  0.1,
  100
);
camera.position.x = 1;
camera.position.y = 0;
camera.position.z = 8;
scene.add(camera);

// Controls
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;

/**
 * Renderer
 */
const renderer = new THREE.WebGLRenderer({
  canvas: canvas,
});
renderer.setSize(sizes.width, sizes.height);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

/**
 * Animate
 */
const clock = new THREE.Clock();

const tick = () => {
  const elapsedTime = clock.getElapsedTime();

  // Update controls
  controls.update();

  // Render
  renderer.render(scene, camera);

  // Call tick again on the next frame
  window.requestAnimationFrame(tick);
};

tick();
