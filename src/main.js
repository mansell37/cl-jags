import * as THREE from 'three';
import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { CARS } from './cars.js';
import { buildCar } from './carFactory.js';
import { buildGarage, buildBay, HALL } from './garage.js';

const IS_TOUCH = 'ontouchstart' in window && navigator.maxTouchPoints > 0;

// ---------- Renderer / scene ----------
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x191b1f);
scene.fog = new THREE.Fog(0x191b1f, 22, 70);

const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.25;

const camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 120);
camera.position.set(0, 1.65, 2.5);
camera.rotation.y = Math.PI; // face down the hall toward the cars

// ---------- World ----------
buildGarage(scene, CARS.length);

// Each bay gets the procedural car; if the car has a downloaded 3D model
// (car.modelFile in public/models/), it replaces the procedural one when it
// loads — auto-scaled to the car's real length and sat on the floor.
const gltfLoader = new GLTFLoader();
const bays = [];
CARS.forEach((car, i) => {
  const carGroup = buildCar(car);
  const bay = buildBay(scene, i, car, carGroup);
  bays.push({ car, ...bay });

  if (car.modelFile) {
    gltfLoader.load(
      `models/${car.modelFile}`,
      (gltf) => {
        const model = gltf.scene;
        model.rotation.y = car.modelRotationY ?? 0;
        model.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(model);
        const size = box.getSize(new THREE.Vector3());
        const targetLen = carGroup.userData.length;
        const s = (car.modelScale ?? 1) * (targetLen / Math.max(size.x, size.z));
        model.scale.setScalar(s);
        model.position.y = -box.min.y * s + (car.modelYOffset ?? 0);
        model.position.x = -((box.min.x + box.max.x) / 2) * s;
        model.position.z = -((box.min.z + box.max.z) / 2) * s;
        model.traverse((o) => {
          if (o.isMesh) {
            o.castShadow = true;
            o.receiveShadow = true;
          }
        });
        carGroup.clear();
        carGroup.add(model);
      },
      undefined,
      () => {
        console.warn(`Model for ${car.id} failed to load; keeping procedural car.`);
      },
    );
  }
});

// ---------- Controls ----------
const controls = new PointerLockControls(camera, renderer.domElement);
const blocker = document.getElementById('blocker');
const hud = document.getElementById('hud');

// Some contexts (embedded panes, iframes) block the Pointer Lock API.
// When that happens we fall back to drag-to-look mouse controls.
let fallbackMode = false;
let entered = false;

function showHud() {
  entered = true;
  blocker.classList.add('hidden');
  hud.classList.remove('hidden');
}
function showMenu() {
  entered = false;
  blocker.classList.remove('hidden');
  hud.classList.add('hidden');
}
function isActive() {
  return controls.isLocked || ((IS_TOUCH || fallbackMode) && entered);
}

function enterGarage() {
  if (IS_TOUCH || fallbackMode) {
    showHud();
  } else {
    try {
      controls.lock();
    } catch {
      fallbackMode = true;
      showHud();
    }
  }
}
blocker.addEventListener('click', enterGarage);
controls.addEventListener('lock', showHud);
controls.addEventListener('unlock', showMenu);
document.addEventListener('pointerlockerror', () => {
  fallbackMode = true;
  showHud();
});
document.addEventListener('keydown', (e) => {
  if (e.code === 'Escape' && fallbackMode && entered) showMenu();
});

// Drag-to-look for fallback mode
let dragging = false;
renderer.domElement.addEventListener('mousedown', () => { dragging = true; });
window.addEventListener('mouseup', () => { dragging = false; });
renderer.domElement.addEventListener('mousemove', (e) => {
  if (!fallbackMode || !entered || !dragging) return;
  euler.setFromQuaternion(camera.quaternion);
  euler.y -= e.movementX * 0.0035;
  euler.x = THREE.MathUtils.clamp(euler.x - e.movementY * 0.0035, -1.4, 1.4);
  camera.quaternion.setFromEuler(euler);
});

const keys = {};
document.addEventListener('keydown', (e) => { keys[e.code] = true; });
document.addEventListener('keyup', (e) => { keys[e.code] = false; });

// Touch: left half = virtual joystick (move), right half = drag to look
const touchState = { moveId: null, moveStart: null, moveVec: { x: 0, y: 0 }, lookId: null, lookLast: null };
const euler = new THREE.Euler(0, 0, 0, 'YXZ');

if (IS_TOUCH) {
  renderer.domElement.addEventListener('touchstart', (e) => {
    for (const t of e.changedTouches) {
      if (t.clientX < window.innerWidth / 2 && touchState.moveId === null) {
        touchState.moveId = t.identifier;
        touchState.moveStart = { x: t.clientX, y: t.clientY };
      } else if (touchState.lookId === null) {
        touchState.lookId = t.identifier;
        touchState.lookLast = { x: t.clientX, y: t.clientY };
      }
    }
  }, { passive: true });

  renderer.domElement.addEventListener('touchmove', (e) => {
    for (const t of e.changedTouches) {
      if (t.identifier === touchState.moveId) {
        const dx = (t.clientX - touchState.moveStart.x) / 60;
        const dy = (t.clientY - touchState.moveStart.y) / 60;
        touchState.moveVec.x = THREE.MathUtils.clamp(dx, -1, 1);
        touchState.moveVec.y = THREE.MathUtils.clamp(dy, -1, 1);
      } else if (t.identifier === touchState.lookId) {
        const dx = t.clientX - touchState.lookLast.x;
        const dy = t.clientY - touchState.lookLast.y;
        touchState.lookLast = { x: t.clientX, y: t.clientY };
        euler.setFromQuaternion(camera.quaternion);
        euler.y -= dx * 0.004;
        euler.x = THREE.MathUtils.clamp(euler.x - dy * 0.004, -1.4, 1.4);
        camera.quaternion.setFromEuler(euler);
      }
    }
  }, { passive: true });

  const endTouch = (e) => {
    for (const t of e.changedTouches) {
      if (t.identifier === touchState.moveId) {
        touchState.moveId = null;
        touchState.moveVec.x = 0;
        touchState.moveVec.y = 0;
      } else if (t.identifier === touchState.lookId) {
        touchState.lookId = null;
      }
    }
  };
  renderer.domElement.addEventListener('touchend', endTouch);
  renderer.domElement.addEventListener('touchcancel', endTouch);
}

// ---------- Movement ----------
const velocity = new THREE.Vector3();
const SPEED = 4.2;
const SPRINT = 7.5;
const hallLen = HALL.firstBayZ + CARS.length * HALL.baySpacing + 4;

function updateMovement(dt) {
  if (!isActive()) return;

  let fwd = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0);
  let side = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
  if (IS_TOUCH) {
    fwd += -touchState.moveVec.y;
    side += touchState.moveVec.x;
  }

  const speed = keys.ShiftLeft || keys.ShiftRight ? SPRINT : SPEED;
  const damp = Math.exp(-10 * dt);
  velocity.x = velocity.x * damp + side * speed * (1 - damp);
  velocity.z = velocity.z * damp + fwd * speed * (1 - damp);

  // Move in camera-yaw space, locked to the ground plane
  const yaw = new THREE.Euler().setFromQuaternion(camera.quaternion, 'YXZ').y;
  const dx = (Math.sin(yaw) * -velocity.z + Math.cos(yaw) * velocity.x) * dt;
  const dz = (Math.cos(yaw) * -velocity.z - Math.sin(yaw) * velocity.x) * dt;

  const pos = camera.position;
  pos.x += dx;
  pos.z += dz;

  // Keep inside the hall
  pos.x = THREE.MathUtils.clamp(pos.x, -HALL.halfWidth + 0.6, HALL.halfWidth - 0.6);
  pos.z = THREE.MathUtils.clamp(pos.z, 1.0, hallLen - 1.0);
  pos.y = 1.65;

  // Simple circular colliders around each car
  for (const bay of bays) {
    const ox = pos.x - bay.x;
    const oz = pos.z - bay.z;
    const d = Math.hypot(ox, oz);
    if (d < bay.radius && d > 0.0001) {
      const push = (bay.radius - d);
      pos.x += (ox / d) * push;
      pos.z += (oz / d) * push;
    }
  }
}

// ---------- Info card ----------
const infoPanel = document.getElementById('infoPanel');
let shownCarId = null;

function renderInfoCard(bay) {
  const c = bay.car;
  const facts = c.facts.map((f) => `<li>${f}</li>`).join('');
  const story = c.story ? `<p class="story">“${c.story}”</p>` : '';
  infoPanel.innerHTML = `
    <div class="year">${c.year}</div>
    <h2>${c.make} ${c.model}</h2>
    <p class="trim">${c.trim} · <span class="chip" style="background:#${c.colorHex.toString(16).padStart(6, '0')}"></span> ${c.colorName}</p>
    <dl>
      <dt>Engine</dt><dd>${c.engine}</dd>
      <dt>Power</dt><dd>${c.power}</dd>
      <dt>Drive</dt><dd>${c.drivetrain}</dd>
      <dt>Owner</dt><dd>${c.owner}</dd>
    </dl>
    <ul class="facts">${facts}</ul>
    ${story}
  `;
}

function updateInfoCard() {
  let nearest = null;
  let nearestD = Infinity;
  for (const bay of bays) {
    const d = Math.hypot(camera.position.x - bay.x, camera.position.z - bay.z);
    if (d < nearestD) {
      nearestD = d;
      nearest = bay;
    }
  }
  const visible = nearest && nearestD < 5.6 && isActive();
  if (visible) {
    if (shownCarId !== nearest.car.id) {
      shownCarId = nearest.car.id;
      renderInfoCard(nearest);
    }
    infoPanel.classList.add('visible');
  } else {
    infoPanel.classList.remove('visible');
    if (!visible) shownCarId = null;
  }
}

window.__garage = { camera, bays, scene }; // console debugging handle

// ---------- Loop ----------
const clock = new THREE.Clock();
function animate() {
  const dt = Math.min(clock.getDelta(), 0.05);
  updateMovement(dt);
  updateInfoCard();
  renderer.render(scene, camera);
}
renderer.setAnimationLoop(animate);

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Populate the start-screen car list
const listEl = document.getElementById('carList');
if (listEl) {
  listEl.textContent = CARS.map((c) => `${c.year} ${c.make} ${c.model}`).join('  ·  ');
}
const controlsHint = document.getElementById('controlsHint');
if (controlsHint && IS_TOUCH) {
  controlsHint.textContent = 'Left side: drag to walk · Right side: drag to look';
}
