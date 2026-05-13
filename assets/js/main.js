import * as THREE from 'three';

import Stats from 'three/addons/libs/stats.module.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { Octree } from 'three/addons/math/Octree.js';
import { OctreeHelper } from 'three/addons/helpers/OctreeHelper.js';
import { Capsule } from 'three/addons/math/Capsule.js';
import { GUI } from 'three/addons/libs/lil-gui.module.min.js';

// ----------------------------------------------------
// CONFIGURACIÓN INICIAL
// ----------------------------------------------------

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x88ccee);
scene.fog = new THREE.Fog(0x88ccee, 0, 50);

const camera = new THREE.PerspectiveCamera(
    70,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
);
camera.rotation.order = 'YXZ';

// ----------------------------------------------------
// RENDERER
// ----------------------------------------------------

const container = document.getElementById('container');

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(window.devicePixelRatio);
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.VSMShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.setAnimationLoop(animate);

container.appendChild(renderer.domElement);

// ----------------------------------------------------
// ILUMINACIÓN
// ----------------------------------------------------

const hemiLight = new THREE.HemisphereLight(0x8dc1de, 0x00668d, 1.5);
hemiLight.position.set(2, 1, 1);
scene.add(hemiLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 2.5);
directionalLight.position.set(-5, 25, -1);
directionalLight.castShadow = true;
directionalLight.shadow.camera.near = 0.01;
directionalLight.shadow.camera.far = 500;
directionalLight.shadow.camera.right = 30;
directionalLight.shadow.camera.left = -30;
directionalLight.shadow.camera.top = 30;
directionalLight.shadow.camera.bottom = -30;
directionalLight.shadow.mapSize.width = 1024;
directionalLight.shadow.mapSize.height = 1024;
directionalLight.shadow.radius = 4;
directionalLight.shadow.bias = -0.00006;

scene.add(directionalLight);

// ----------------------------------------------------
// STATS
// ----------------------------------------------------

const stats = new Stats();
stats.dom.style.position = 'absolute';
stats.dom.style.top = '0px';
container.appendChild(stats.dom);

// ----------------------------------------------------
// CONSTANTES
// ----------------------------------------------------

const GRAVITY = 30;

// ----------------------------------------------------
// OCTREE Y JUGADOR
// ----------------------------------------------------

const worldOctree = new Octree();

const playerCollider = new Capsule(
    new THREE.Vector3(0, 0.35, 0),
    new THREE.Vector3(0, 1, 0),
    0.35
);

const playerVelocity = new THREE.Vector3();
const playerDirection = new THREE.Vector3();

let playerOnFloor = false;

// ----------------------------------------------------
// TECLADO
// ----------------------------------------------------

const keyStates = {};

document.addEventListener('keydown', (event) => {
    keyStates[event.code] = true;
});

document.addEventListener('keyup', (event) => {
    keyStates[event.code] = false;
});

// ----------------------------------------------------
// POINTER LOCK (CONTROL FPS)
// ----------------------------------------------------

container.addEventListener('mousedown', () => {
    document.body.requestPointerLock();
});

document.body.addEventListener('mousemove', (event) => {
    if (document.pointerLockElement === document.body) {
        camera.rotation.y -= event.movementX / 500;
        camera.rotation.x -= event.movementY / 500;

        // Limitar rotación vertical
        camera.rotation.x = Math.max(
            -Math.PI / 2,
            Math.min(Math.PI / 2, camera.rotation.x)
        );
    }
});

// ----------------------------------------------------
// CARGAR ESCENARIO
// ----------------------------------------------------

const loader = new GLTFLoader().setPath('./assets/models/gltf/');

loader.load(
    'collision-world.glb',

    (gltf) => {
        scene.add(gltf.scene);

        // Crear estructura Octree para colisiones
        worldOctree.fromGraphNode(gltf.scene);

        // Activar sombras y texturas
        gltf.scene.traverse((child) => {
            if (child.isMesh) {
                child.castShadow = true;
                child.receiveShadow = true;

                if (child.material.map) {
                    child.material.map.anisotropy = 4;
                }
            }
        });

        // Helper de depuración
        const helper = new OctreeHelper(worldOctree);
        helper.visible = false;
        scene.add(helper);

        // Interfaz GUI
        const gui = new GUI({ width: 200 });

        gui.add({ debug: false }, 'debug').onChange((value) => {
            helper.visible = value;
        });

        console.log('Escenario cargado correctamente.');
    },

    (xhr) => {
        const percent = (xhr.loaded / xhr.total) * 100;
        console.log(`Cargando escenario: ${percent.toFixed(1)}%`);
    },

    (error) => {
        console.error('Error al cargar collision-world.glb:', error);
    }
);

// ----------------------------------------------------
// MOVIMIENTO
// ----------------------------------------------------

function getForwardVector() {
    camera.getWorldDirection(playerDirection);
    playerDirection.y = 0;
    playerDirection.normalize();
    return playerDirection;
}

function getSideVector() {
    camera.getWorldDirection(playerDirection);
    playerDirection.y = 0;
    playerDirection.normalize();
    playerDirection.cross(camera.up);
    return playerDirection;
}

function controls(deltaTime) {
    const speedDelta = deltaTime * (playerOnFloor ? 25 : 8);

    if (keyStates['KeyW']) {
        playerVelocity.add(
            getForwardVector().multiplyScalar(speedDelta)
        );
    }

    if (keyStates['KeyS']) {
        playerVelocity.add(
            getForwardVector().multiplyScalar(-speedDelta)
        );
    }

    if (keyStates['KeyA']) {
        playerVelocity.add(
            getSideVector().multiplyScalar(-speedDelta)
        );
    }

    if (keyStates['KeyD']) {
        playerVelocity.add(
            getSideVector().multiplyScalar(speedDelta)
        );
    }

    if (playerOnFloor && keyStates['Space']) {
        playerVelocity.y = 15;
    }
}

// ----------------------------------------------------
// COLISIONES
// ----------------------------------------------------

function playerCollisions() {
    const result = worldOctree.capsuleIntersect(playerCollider);

    playerOnFloor = false;

    if (result) {
        playerOnFloor = result.normal.y >= 0.15;

        if (!playerOnFloor) {
            playerVelocity.addScaledVector(
                result.normal,
                -result.normal.dot(playerVelocity)
            );
        }

        if (result.depth > 0) {
            playerCollider.translate(
                result.normal.multiplyScalar(result.depth)
            );
        }
    }
}

function updatePlayer(deltaTime) {
    let damping = Math.exp(-4 * deltaTime) - 1;

    if (!playerOnFloor) {
        playerVelocity.y -= GRAVITY * deltaTime;
        damping *= 0.1;
    }

    playerVelocity.addScaledVector(playerVelocity, damping);

    const deltaPosition =
        playerVelocity.clone().multiplyScalar(deltaTime);

    playerCollider.translate(deltaPosition);

    playerCollisions();

    camera.position.copy(playerCollider.end);
}

// ----------------------------------------------------
// REPOSICIONAR SI CAE
// ----------------------------------------------------

function teleportPlayerIfOob() {
    if (camera.position.y <= -25) {
        playerCollider.start.set(0, 0.35, 0);
        playerCollider.end.set(0, 1, 0);
        playerCollider.radius = 0.35;

        playerVelocity.set(0, 0, 0);

        camera.position.copy(playerCollider.end);
        camera.rotation.set(0, 0, 0);
    }
}

// ----------------------------------------------------
// REDIMENSIONAR
// ----------------------------------------------------

window.addEventListener('resize', () => {
    camera.aspect =
        window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );
});

// ----------------------------------------------------
// ANIMACIÓN
// ----------------------------------------------------

const clock = new THREE.Clock();

function animate() {
    const deltaTime =
        Math.min(0.05, clock.getDelta());

    controls(deltaTime);
    updatePlayer(deltaTime);
    teleportPlayerIfOob();

    renderer.render(scene, camera);
    stats.update();
}