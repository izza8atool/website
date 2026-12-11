
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';


// =========================
// SCENE AND CAMERA
// =========================

const container = document.getElementById('screwdriver-scene');

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
    40,
    container.clientWidth / container.clientHeight,
    0.1,
    100
);

camera.position.set(0, 0.35, 5.5);


// =========================
// RENDERER
// =========================

const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true
});

renderer.setSize(container.clientWidth, container.clientHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;

// Realistic studio reflections
const pmremGenerator = new THREE.PMREMGenerator(renderer);
const roomEnvironment = new RoomEnvironment();

scene.environment = pmremGenerator.fromScene(roomEnvironment).texture;

roomEnvironment.dispose();
pmremGenerator.dispose();

container.appendChild(renderer.domElement);


// =========================
// LIGHTING
// =========================

scene.add(new THREE.AmbientLight(0xffffff, 0.7));

const keyLight = new THREE.DirectionalLight(0xffffff, 3.5);
keyLight.position.set(-3, 5, 5);
scene.add(keyLight);

const fillLight = new THREE.DirectionalLight(0xA9B8C5, 2);
fillLight.position.set(3, -2, 4);
scene.add(fillLight);

const rimLight = new THREE.DirectionalLight(0xffffff, 2.5);
rimLight.position.set(-2, 1, -4);
scene.add(rimLight);


// =========================
// MATERIALS
// =========================

const handleMaterial = new THREE.MeshStandardMaterial({
    color: 0x873B43,
    roughness: 0.38,
    metalness: 0.02,
    envMapIntensity: 0.45
});

const metalMaterial = new THREE.MeshStandardMaterial({
    color: 0xC5CDD3,
    roughness: 0.19,
    metalness: 0.9,
    envMapIntensity: 1.5
});

const darkMetalMaterial = new THREE.MeshStandardMaterial({
    color: 0x68747D,
    roughness: 0.27,
    metalness: 0.8,
    envMapIntensity: 1.2
});


// =========================
// SCREWDRIVER GROUP
// =========================

const screwdriver = new THREE.Group();
scene.add(screwdriver);


// =========================
// ERGONOMIC HANDLE
// =========================


const handleProfile = [
    new THREE.Vector2(0.035, 0),
    new THREE.Vector2(0.10, 0.045),
    new THREE.Vector2(0.145, 0.12),
    new THREE.Vector2(0.18, 0.25),

    // First grip groove
    new THREE.Vector2(0.195, 0.32),
    new THREE.Vector2(0.185, 0.35),
    new THREE.Vector2(0.185, 0.38),
    new THREE.Vector2(0.20, 0.41),

    // Second grip groove
    new THREE.Vector2(0.21, 0.49),
    new THREE.Vector2(0.195, 0.52),
    new THREE.Vector2(0.195, 0.55),
    new THREE.Vector2(0.215, 0.58),

    // Third grip groove
    new THREE.Vector2(0.215, 0.67),
    new THREE.Vector2(0.195, 0.70),
    new THREE.Vector2(0.195, 0.73),
    new THREE.Vector2(0.21, 0.76),

    // Upper handle
    new THREE.Vector2(0.205, 0.85),
    new THREE.Vector2(0.18, 1.02),
    new THREE.Vector2(0.145, 1.22),
    new THREE.Vector2(0.105, 1.39),
    new THREE.Vector2(0.045, 1.48),
    new THREE.Vector2(0.025, 1.50)
];


const handleGeometry = new THREE.LatheGeometry(
    handleProfile,
    64
);

handleGeometry.rotateZ(-Math.PI / 2);

const handle = new THREE.Mesh(
    handleGeometry,
    handleMaterial
);

handle.position.x = -2;
screwdriver.add(handle);


// =========================
// HANDLE METALLIC RING
// =========================

function addRing(x, radius, thickness, material) {

    const geometry = new THREE.TorusGeometry(
        radius,
        thickness,
        16,
        64
    );

    const ring = new THREE.Mesh(geometry, material);

    ring.rotation.y = Math.PI / 2;
    ring.position.x = x;

    screwdriver.add(ring);
}

addRing(-1.97, 0.145, 0.012, darkMetalMaterial);


// =========================
// METAL SHAFT
// =========================

const shaftGeometry = new THREE.CylinderGeometry(
    0.065,
    0.065,
    1.85,
    48
);

shaftGeometry.rotateZ(-Math.PI / 2);

const shaft = new THREE.Mesh(
    shaftGeometry,
    metalMaterial
);

shaft.position.x = 0.38;
screwdriver.add(shaft);


// =========================
// FLAT-HEAD BLADE
// =========================

const bladeShape = new THREE.Shape();

bladeShape.moveTo(0, -0.045);
bladeShape.lineTo(0.10, -0.075);
bladeShape.lineTo(0.38, -0.075);
bladeShape.lineTo(0.45, -0.045);
bladeShape.lineTo(0.45, 0.045);
bladeShape.lineTo(0.38, 0.075);
bladeShape.lineTo(0.10, 0.075);
bladeShape.lineTo(0, 0.045);
bladeShape.lineTo(0, -0.045);

const bladeGeometry = new THREE.ExtrudeGeometry(
    bladeShape,
    {
        depth: 0.045,
        bevelEnabled: true,
        bevelSegments: 3,
        steps: 1,
        bevelSize: 0.008,
        bevelThickness: 0.008
    }
);

bladeGeometry.translate(0, 0, -0.0225);

const blade = new THREE.Mesh(
    bladeGeometry,
    metalMaterial
);

blade.position.x = 1.25;
screwdriver.add(blade);


// =========================
// INITIAL POSITION
// =========================

screwdriver.rotation.set(0.25, -0.35, -0.1);

screwdriver.position.x = -.1;

// =========================
// MOUSE AND TOUCH INTERACTION
// =========================

let dragging = false;
let previousX = 0;
let previousY = 0;

container.addEventListener('pointerdown', (event) => {

    dragging = true;

    previousX = event.clientX;
    previousY = event.clientY;

    container.setPointerCapture(event.pointerId);
});

container.addEventListener('pointermove', (event) => {

    if (!dragging) return;

    const movementX = event.clientX - previousX;
    const movementY = event.clientY - previousY;

    screwdriver.rotation.y += movementX * 0.01;
    screwdriver.rotation.x += movementY * 0.01;

    previousX = event.clientX;
    previousY = event.clientY;
});

container.addEventListener('pointerup', () => {
    dragging = false;
});

container.addEventListener('pointercancel', () => {
    dragging = false;
});


// =========================
// RESPONSIVE RESIZING
// =========================

window.addEventListener('resize', () => {

    const width = container.clientWidth;
    const height = container.clientHeight;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    renderer.setSize(width, height);
});


// =========================
// ANIMATION
// =========================

function animate() {

    requestAnimationFrame(animate);

    renderer.render(scene, camera);
}

animate();



// Scroll progress indicator

const scrollIndicator = document.querySelector('.scroll-indicator');

function updateScrollProgress() {
    const scrollableHeight =
        document.documentElement.scrollHeight - window.innerHeight;

    const progress = scrollableHeight > 0
        ? (window.scrollY / scrollableHeight) * 100
        : 0;

    scrollIndicator.style.setProperty(
        '--scroll-progress',
        `${progress}%`
    );
}

window.addEventListener('scroll', updateScrollProgress);
window.addEventListener('resize', updateScrollProgress);

updateScrollProgress();
