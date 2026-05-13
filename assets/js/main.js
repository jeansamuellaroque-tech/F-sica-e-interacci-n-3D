import * as THREE from 'three';

import Stats from 'three/addons/libs/stats.module.js';

import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

import { Octree } from 'three/addons/math/Octree.js';

import { OctreeHelper } from 'three/addons/helpers/OctreeHelper.js';

import { Capsule } from 'three/addons/math/Capsule.js';

import { GUI } from 'three/addons/libs/lil-gui.module.min.js';


// ======================================================
// ESCENA
// ======================================================

const scene = new THREE.Scene();

scene.background = new THREE.Color(0x87ceeb);

scene.fog = new THREE.Fog(0x87ceeb, 0, 500);


// ======================================================
// CÁMARA
// ======================================================

const camera = new THREE.PerspectiveCamera(

    75,

    window.innerWidth / window.innerHeight,

    0.1,

    2000

);

camera.rotation.order = 'YXZ';


// ======================================================
// RENDERER
// ======================================================

const container =
    document.getElementById('container');

const renderer =
    new THREE.WebGLRenderer({

        antialias: true

    });

renderer.setSize(

    window.innerWidth,

    window.innerHeight

);

renderer.setPixelRatio(

    window.devicePixelRatio

);

renderer.shadowMap.enabled = true;

renderer.shadowMap.type =
    THREE.PCFSoftShadowMap;

renderer.toneMapping =
    THREE.ACESFilmicToneMapping;

container.appendChild(
    renderer.domElement
);


// ======================================================
// LUCES
// ======================================================

const hemiLight =
    new THREE.HemisphereLight(

        0xffffff,

        0x444444,

        1.5

    );

scene.add(hemiLight);


const dirLight =
    new THREE.DirectionalLight(

        0xffffff,

        2

    );

dirLight.position.set(50, 100, 50);

dirLight.castShadow = true;

dirLight.shadow.mapSize.width = 4096;

dirLight.shadow.mapSize.height = 4096;

scene.add(dirLight);


// ======================================================
// STATS
// ======================================================

const stats = new Stats();

document.body.appendChild(stats.dom);


// ======================================================
// TEXTURAS
// ======================================================

const textureLoader =
    new THREE.TextureLoader();

const groundTexture =
    textureLoader.load(
        './assets/textures/ground.jpg'
    );

const wallTexture =
    textureLoader.load(
        './assets/textures/wall.jpg'
    );

const metalTexture =
    textureLoader.load(
        './assets/textures/metal.jpg'
    );

const camouflageTexture =
    textureLoader.load(
        './assets/textures/camouflage.jpg'
    );

[
    groundTexture,
    wallTexture,
    metalTexture,
    camouflageTexture

].forEach((texture) => {

    texture.wrapS =
        THREE.RepeatWrapping;

    texture.wrapT =
        THREE.RepeatWrapping;

    texture.repeat.set(8, 8);

});


// ======================================================
// SUELO
// ======================================================

const floor = new THREE.Mesh(

    new THREE.PlaneGeometry(
        1000,
        1000
    ),

    new THREE.MeshStandardMaterial({
        map: groundTexture
    })

);

floor.rotation.x = -Math.PI / 2;

floor.receiveShadow = true;

scene.add(floor);


// ======================================================
// FUNCIONES
// ======================================================

function createIndoorStairs(
    parent,
    x,
    y,
    z
) {

    for (let i = 0; i < 14; i++) {

        const step =
            new THREE.Mesh(

                new THREE.BoxGeometry(
                    2,
                    0.4,
                    1
                ),

                new THREE.MeshStandardMaterial({
                    map: metalTexture
                })

            );

        step.position.set(

            x,

            y + i * 0.4,

            z - i * 0.8

        );

        step.castShadow = true;

        step.receiveShadow = true;

        parent.add(step);

    }

}


// ======================================================
// CASA ABIERTA
// ======================================================

function createHouse(x, z) {

    const house =
        new THREE.Group();

    // LADOS
    const side1 =
        new THREE.Mesh(

            new THREE.BoxGeometry(
                0.5,
                8,
                16
            ),

            new THREE.MeshStandardMaterial({
                map: wallTexture
            })

        );

    side1.position.set(-8, 4, 0);

    house.add(side1);


    const side2 =
        new THREE.Mesh(

            new THREE.BoxGeometry(
                0.5,
                8,
                16
            ),

            new THREE.MeshStandardMaterial({
                map: wallTexture
            })

        );

    side2.position.set(8, 4, 0);

    house.add(side2);


    // ATRÁS
    const back =
        new THREE.Mesh(

            new THREE.BoxGeometry(
                16,
                8,
                0.5
            ),

            new THREE.MeshStandardMaterial({
                map: wallTexture
            })

        );

    back.position.set(0, 4, -8);

    house.add(back);


    // FRENTE CON HUECO
    const frontLeft =
        new THREE.Mesh(

            new THREE.BoxGeometry(
                5,
                8,
                0.5
            ),

            new THREE.MeshStandardMaterial({
                map: wallTexture
            })

        );

    frontLeft.position.set(-5.5, 4, 8);

    house.add(frontLeft);


    const frontRight =
        new THREE.Mesh(

            new THREE.BoxGeometry(
                5,
                8,
                0.5
            ),

            new THREE.MeshStandardMaterial({
                map: wallTexture
            })

        );

    frontRight.position.set(5.5, 4, 8);

    house.add(frontRight);


    // SEGUNDO PISO
    const floor2 =
        new THREE.Mesh(

            new THREE.BoxGeometry(
                16,
                0.5,
                16
            ),

            new THREE.MeshStandardMaterial({
                map: metalTexture
            })

        );

    floor2.position.y = 4;

    house.add(floor2);


    // TECHO
    const roof =
        new THREE.Mesh(

            new THREE.ConeGeometry(
                13,
                5,
                4
            ),

            new THREE.MeshStandardMaterial({
                color: 0xaa0000
            })

        );

    roof.position.y = 11;

    roof.rotation.y =
        Math.PI / 4;

    house.add(roof);


    // ESCALERAS
    createIndoorStairs(
        house,
        -5,
        0,
        5
    );

    house.position.set(x, 0, z);

    scene.add(house);

}


// ======================================================
// EDIFICIO
// ======================================================

function createBuilding(
    x,
    z,
    floors = 4
) {

    const building =
        new THREE.Group();

    for (let i = 0; i < floors; i++) {

        // LATERALES
        const side1 =
            new THREE.Mesh(

                new THREE.BoxGeometry(
                    0.5,
                    4,
                    30
                ),

                new THREE.MeshStandardMaterial({
                    map: wallTexture
                })

            );

        side1.position.set(
            -15,
            2 + i * 4,
            0
        );

        building.add(side1);


        const side2 =
            new THREE.Mesh(

                new THREE.BoxGeometry(
                    0.5,
                    4,
                    30
                ),

                new THREE.MeshStandardMaterial({
                    map: wallTexture
                })

            );

        side2.position.set(
            15,
            2 + i * 4,
            0
        );

        building.add(side2);


        // ATRÁS
        const back =
            new THREE.Mesh(

                new THREE.BoxGeometry(
                    30,
                    4,
                    0.5
                ),

                new THREE.MeshStandardMaterial({
                    map: wallTexture
                })

            );

        back.position.set(
            0,
            2 + i * 4,
            -15
        );

        building.add(back);


        // FRENTE ABIERTO
        const frontLeft =
            new THREE.Mesh(

                new THREE.BoxGeometry(
                    11,
                    4,
                    0.5
                ),

                new THREE.MeshStandardMaterial({
                    map: wallTexture
                })

            );

        frontLeft.position.set(
            -9.5,
            2 + i * 4,
            15
        );

        building.add(frontLeft);


        const frontRight =
            new THREE.Mesh(

                new THREE.BoxGeometry(
                    11,
                    4,
                    0.5
                ),

                new THREE.MeshStandardMaterial({
                    map: wallTexture
                })

            );

        frontRight.position.set(
            9.5,
            2 + i * 4,
            15
        );

        building.add(frontRight);


        // PISO
        const floorPart =
            new THREE.Mesh(

                new THREE.BoxGeometry(
                    30,
                    0.4,
                    30
                ),

                new THREE.MeshStandardMaterial({
                    map: metalTexture
                })

            );

        floorPart.position.y =
            i * 4;

        building.add(floorPart);

    }

    // ESCALERAS
    createIndoorStairs(
        building,
        -10,
        0,
        10
    );

    building.position.set(
        x,
        0,
        z
    );

    scene.add(building);

}


// ======================================================
// OFICINA
// ======================================================

function createOffice(x, z) {

    createBuilding(
        x,
        z,
        5
    );

}


// ======================================================
// COCHE
// ======================================================

function createCar(x, z) {

    const car =
        new THREE.Group();

    const body =
        new THREE.Mesh(

            new THREE.BoxGeometry(
                4,
                1,
                2
            ),

            new THREE.MeshStandardMaterial({
                map: metalTexture
            })

        );

    body.position.y = 1.2;

    body.castShadow = true;

    car.add(body);


    const top =
        new THREE.Mesh(

            new THREE.BoxGeometry(
                2,
                1,
                2
            ),

            new THREE.MeshStandardMaterial({
                color: 0x444444
            })

        );

    top.position.y = 2;

    car.add(top);


    for (
        let i = -1;
        i <= 1;
        i += 2
    ) {

        for (
            let j = -1;
            j <= 1;
            j += 2
        ) {

            const wheel =
                new THREE.Mesh(

                    new THREE.CylinderGeometry(
                        0.5,
                        0.5,
                        0.5,
                        16
                    ),

                    new THREE.MeshStandardMaterial({
                        color: 0x111111
                    })

                );

            wheel.rotation.z =
                Math.PI / 2;

            wheel.position.set(
                i * 1.5,
                0.5,
                j
            );

            car.add(wheel);

        }

    }

    car.position.set(x, 0, z);

    scene.add(car);

}


// ======================================================
// CAMIÓN
// ======================================================

function createTruck(x, z) {

    const truck =
        new THREE.Group();

    const cabin =
        new THREE.Mesh(

            new THREE.BoxGeometry(
                4,
                4,
                4
            ),

            new THREE.MeshStandardMaterial({
                color: 0x3333aa
            })

        );

    cabin.position.set(-3, 2, 0);

    truck.add(cabin);


    const trailer =
        new THREE.Mesh(

            new THREE.BoxGeometry(
                12,
                5,
                4
            ),

            new THREE.MeshStandardMaterial({
                color: 0x999999
            })

        );

    trailer.position.set(5, 2.5, 0);

    truck.add(trailer);


    truck.position.set(x, 0, z);

    scene.add(truck);

}


// ======================================================
// CONTENEDOR
// ======================================================

function createContainer(x, z) {

    const containerObj =
        new THREE.Mesh(

            new THREE.BoxGeometry(
                8,
                4,
                4
            ),

            new THREE.MeshStandardMaterial({
                map: camouflageTexture
            })

        );

    containerObj.position.set(
        x,
        2,
        z
    );

    containerObj.castShadow = true;

    containerObj.receiveShadow = true;

    scene.add(containerObj);

}


// ======================================================
// TORRE
// ======================================================

function createTower(x, z) {

    const tower =
        new THREE.Mesh(

            new THREE.CylinderGeometry(
                4,
                4,
                30,
                8
            ),

            new THREE.MeshStandardMaterial({
                map: wallTexture
            })

        );

    tower.position.set(
        x,
        15,
        z
    );

    tower.castShadow = true;

    tower.receiveShadow = true;

    scene.add(tower);

}


// ======================================================
// CREAR CIUDAD
// ======================================================


// CASAS
for (let i = 0; i < 25; i++) {

    createHouse(

        Math.random() * 800 - 400,

        Math.random() * -800

    );

}


// EDIFICIOS
for (let i = 0; i < 18; i++) {

    createBuilding(

        Math.random() * 800 - 400,

        Math.random() * -800,

        Math.floor(
            Math.random() * 3
        ) + 3

    );

}


// OFICINAS
for (let i = 0; i < 12; i++) {

    createOffice(

        Math.random() * 800 - 400,

        Math.random() * -800

    );

}


// COCHES
for (let i = 0; i < 40; i++) {

    createCar(

        Math.random() * 800 - 400,

        Math.random() * -800

    );

}


// CAMIONES
for (let i = 0; i < 20; i++) {

    createTruck(

        Math.random() * 800 - 400,

        Math.random() * -800

    );

}


// CONTENEDORES
for (let i = 0; i < 35; i++) {

    createContainer(

        Math.random() * 800 - 400,

        Math.random() * -800

    );

}


// TORRES
for (let i = 0; i < 15; i++) {

    createTower(

        Math.random() * 800 - 400,

        Math.random() * -800

    );

}


// ======================================================
// OCTREE
// ======================================================

const worldOctree =
    new Octree();

worldOctree.fromGraphNode(scene);


// ======================================================
// JUGADOR
// ======================================================

const playerCollider =
    new Capsule(

        new THREE.Vector3(
            0,
            0.35,
            0
        ),

        new THREE.Vector3(
            0,
            1.7,
            0
        ),

        0.35

    );

const playerVelocity =
    new THREE.Vector3();

const playerDirection =
    new THREE.Vector3();

let playerOnFloor = false;

const GRAVITY = 30;


// ======================================================
// TECLADO
// ======================================================

const keyStates = {};

document.addEventListener(
    'keydown',
    (e) => {

        keyStates[e.code] = true;

    }
);

document.addEventListener(
    'keyup',
    (e) => {

        keyStates[e.code] = false;

    }
);


// ======================================================
// POINTER LOCK
// ======================================================

container.addEventListener(
    'click',
    () => {

        document.body
        .requestPointerLock();

    }
);

document.body.addEventListener(
    'mousemove',
    (event) => {

        if (
            document.pointerLockElement ===
            document.body
        ) {

            camera.rotation.y -=
                event.movementX / 500;

            camera.rotation.x -=
                event.movementY / 500;

            camera.rotation.x =
                Math.max(

                    -Math.PI / 2,

                    Math.min(
                        Math.PI / 2,
                        camera.rotation.x
                    )

                );

        }

    }
);


// ======================================================
// MOVIMIENTO
// ======================================================

function getForwardVector() {

    camera.getWorldDirection(
        playerDirection
    );

    playerDirection.y = 0;

    playerDirection.normalize();

    return playerDirection;

}

function getSideVector() {

    camera.getWorldDirection(
        playerDirection
    );

    playerDirection.y = 0;

    playerDirection.normalize();

    playerDirection.cross(camera.up);

    return playerDirection;

}

function controls(deltaTime) {

    const speedDelta =
        deltaTime *
        (playerOnFloor ? 25 : 8);

    if (keyStates['KeyW']) {

        playerVelocity.add(

            getForwardVector()
            .multiplyScalar(speedDelta)

        );

    }

    if (keyStates['KeyS']) {

        playerVelocity.add(

            getForwardVector()
            .multiplyScalar(-speedDelta)

        );

    }

    if (keyStates['KeyA']) {

        playerVelocity.add(

            getSideVector()
            .multiplyScalar(-speedDelta)

        );

    }

    if (keyStates['KeyD']) {

        playerVelocity.add(

            getSideVector()
            .multiplyScalar(speedDelta)

        );

    }

    if (
        playerOnFloor &&
        keyStates['Space']
    ) {

        playerVelocity.y = 15;

    }

}


// ======================================================
// COLISIONES
// ======================================================

function playerCollisions() {

    const result =
        worldOctree.capsuleIntersect(
            playerCollider
        );

    playerOnFloor = false;

    if (result) {

        playerOnFloor =
            result.normal.y > 0;

        if (!playerOnFloor) {

            playerVelocity.addScaledVector(

                result.normal,

                -result.normal.dot(
                    playerVelocity
                )

            );

        }

        playerCollider.translate(

            result.normal.multiplyScalar(
                result.depth
            )

        );

    }

}


// ======================================================
// UPDATE PLAYER
// ======================================================

function updatePlayer(deltaTime) {

    let damping =
        Math.exp(
            -4 * deltaTime
        ) - 1;

    if (!playerOnFloor) {

        playerVelocity.y -=
            GRAVITY * deltaTime;

        damping *= 0.1;

    }

    playerVelocity.addScaledVector(
        playerVelocity,
        damping
    );

    const deltaPosition =
        playerVelocity.clone()
        .multiplyScalar(deltaTime);

    playerCollider.translate(
        deltaPosition
    );

    playerCollisions();

    camera.position.copy(
        playerCollider.end
    );

}


// ======================================================
// ARMA
// ======================================================

let rifle;

const weaponLoader =
    new GLTFLoader();

weaponLoader.load(

    './assets/models/weapons/rifle.glb',

    (gltf) => {

        rifle = gltf.scene;

        rifle.scale.set(
            0.4,
            0.4,
            0.4
        );

        rifle.position.set(
            0.3,
            -0.3,
            -0.5
        );

        rifle.rotation.y =
            Math.PI;

        camera.add(rifle);

        scene.add(camera);

    }

);


// ======================================================
// ENEMIGOS
// ======================================================

const enemies = [];

const enemyLoader =
    new GLTFLoader();

enemyLoader.load(

    './assets/models/enemies/soldier.glb',

    (gltf) => {

        for (let i = 0; i < 150; i++) {

            const enemy =
                gltf.scene.clone();

            enemy.scale.set(
                1,
                1,
                1
            );

            enemy.position.set(

                Math.random() * 900 - 450,

                0,

                Math.random() * -900

            );

            enemy.rotation.y =
                Math.random() *
                Math.PI * 2;

            enemy.traverse((child) => {

                if (child.isMesh) {

                    child.castShadow = true;

                    child.receiveShadow = true;

                    child.material.map =
                        camouflageTexture;

                    child.material.needsUpdate = true;

                }

            });

            const box =
                new THREE.Box3()
                .setFromObject(enemy);

            enemy.position.y -=
                box.min.y;

            scene.add(enemy);

            enemies.push(enemy);

        }

    }

);


// ======================================================
// IA
// ======================================================

function updateEnemies() {

    enemies.forEach((enemy) => {

        const direction =
            new THREE.Vector3();

        direction.subVectors(
            camera.position,
            enemy.position
        );

        direction.y = 0;

        direction.normalize();

        enemy.position.addScaledVector(
            direction,
            0.03
        );

        enemy.lookAt(
            camera.position.x,
            enemy.position.y,
            camera.position.z
        );

    });

}


// ======================================================
// SONIDO
// ======================================================

const listener =
    new THREE.AudioListener();

camera.add(listener);

const gunSound =
    new THREE.Audio(listener);

const audioLoader =
    new THREE.AudioLoader();

audioLoader.load(

    './assets/sounds/gunshot.mp3',

    (buffer) => {

        gunSound.setBuffer(buffer);

        gunSound.setVolume(0.5);

    }

);


// ======================================================
// DISPARO
// ======================================================

const raycaster =
    new THREE.Raycaster();

document.addEventListener(
    'click',
    shoot
);

function shoot() {

    if (
        document.pointerLockElement !==
        document.body
    ) return;

    raycaster.setFromCamera(
        new THREE.Vector2(0, 0),
        camera
    );

    const intersects =
        raycaster.intersectObjects(
            enemies,
            true
        );

    if (intersects.length > 0) {

        let enemy =
            intersects[0].object;

        while (
            enemy.parent &&
            !enemies.includes(enemy)
        ) {

            enemy = enemy.parent;

        }

        scene.remove(enemy);

        const index =
            enemies.indexOf(enemy);

        if (index > -1) {

            enemies.splice(index, 1);

        }

    }

    if (gunSound.isPlaying) {

        gunSound.stop();

    }

    gunSound.play();

}


// ======================================================
// CROSSHAIR
// ======================================================

const crosshair =
    document.createElement('div');

crosshair.innerHTML = '+';

crosshair.style.position =
    'fixed';

crosshair.style.top = '50%';

crosshair.style.left = '50%';

crosshair.style.transform =
    'translate(-50%, -50%)';

crosshair.style.color =
    'white';

crosshair.style.fontSize =
    '30px';

crosshair.style.fontWeight =
    'bold';

crosshair.style.pointerEvents =
    'none';

document.body.appendChild(
    crosshair
);


// ======================================================
// DEBUG
// ======================================================

const helper =
    new OctreeHelper(
        worldOctree
    );

helper.visible = false;

scene.add(helper);

const gui = new GUI();

gui.add(helper, 'visible')
.name('Debug');


// ======================================================
// RESIZE
// ======================================================

window.addEventListener(
    'resize',
    () => {

        camera.aspect =
            window.innerWidth /
            window.innerHeight;

        camera.updateProjectionMatrix();

        renderer.setSize(

            window.innerWidth,

            window.innerHeight

        );

    }
);


// ======================================================
// CLOCK
// ======================================================

const clock =
    new THREE.Clock();


// ======================================================
// ANIMACIÓN
// ======================================================

function animate() {

    const deltaTime =
        Math.min(
            0.05,
            clock.getDelta()
        );

    controls(deltaTime);

    updatePlayer(deltaTime);

    updateEnemies();

    renderer.render(
        scene,
        camera
    );

    stats.update();

    requestAnimationFrame(
        animate
    );

}

animate();

