// ── 1. IMPORTS ──────────────────────────────────────────────
import * as THREE from 'three';
import { RoomEnvironment } from
  'https://unpkg.com/three@0.160.0/examples/jsm/environments/RoomEnvironment.js';
import * as Tone from 'https://cdn.jsdelivr.net/npm/tone@14.7.7/+esm';

// ── 2. CONSTANTS & KEY MAP ───────────────────────────────────
const TAU = Math.PI * 2;

const WHITE_PRESS  = new THREE.Color('#00d4ff');
const BLACK_PRESS  = new THREE.Color('#7B2FBE');
const REST_COLOR   = new THREE.Color('#000000');

const NOTE_DEFS = [
  { note: 'C',  midi: 'C4',  color: 'white', key: 'a' },
  { note: 'Cs', midi: 'C#4', color: 'black', key: 'w' },
  { note: 'D',  midi: 'D4',  color: 'white', key: 's' },
  { note: 'Ds', midi: 'D#4', color: 'black', key: 'e' },
  { note: 'E',  midi: 'E4',  color: 'white', key: 'd' },
  { note: 'F',  midi: 'F4',  color: 'white', key: 'f' },
  { note: 'Fs', midi: 'F#4', color: 'black', key: 't' },
  { note: 'G',  midi: 'G4',  color: 'white', key: 'g' },
  { note: 'Gs', midi: 'G#4', color: 'black', key: 'y' },
  { note: 'A',  midi: 'A4',  color: 'white', key: 'h' },
  { note: 'As', midi: 'A#4', color: 'black', key: 'u' },
  { note: 'B',  midi: 'B4',  color: 'white', key: 'j' }
];

const keyMap      = {};
const keyDataList = [];
const activeGlows = new Map();
let   isReady     = false;

// ── 3. SCENE SETUP (camera, renderer, lights) ────────────────
const scene = new THREE.Scene();
scene.background = new THREE.Color('#050508');

const camera = new THREE.PerspectiveCamera(
  60,
  window.innerWidth / window.innerHeight,
  0.1,
  200
);
const BASE_X = 0;
const BASE_Y = 6.5;
camera.position.set(BASE_X, BASE_Y, 14);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  alpha: false
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled        = true;
renderer.shadowMap.type           = THREE.PCFSoftShadowMap;
renderer.toneMapping              = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure      = 1.1;
renderer.outputColorSpace         = THREE.SRGBColorSpace;
document
  .getElementById('canvas-container')
  .appendChild(renderer.domElement);

const pmrem = new THREE.PMREMGenerator(renderer);
pmrem.compileEquirectangularShader();
scene.environment = pmrem
  .fromScene(new RoomEnvironment(), 0.04)
  .texture;

const spotLight       = new THREE.SpotLight('#FFF5E0', 3.2);
spotLight.position.set(0, 8, 1.5);
spotLight.angle       = Math.PI / 7;
spotLight.penumbra    = 0.75;
spotLight.decay       = 2.0;
spotLight.castShadow  = true;
spotLight.shadow.mapSize.set(2048, 2048);
spotLight.shadow.bias = -0.001;
scene.add(spotLight);

const hemi = new THREE.HemisphereLight('#1A1A2E', '#0D0D0D', 0.18);
scene.add(hemi);

const rimLight = new THREE.DirectionalLight('#3A86FF', 0.6);
rimLight.position.set(-4, 3, -5);
rimLight.castShadow = false;
scene.add(rimLight);

// ── 4. PIANO MESH BUILDER ────────────────────────────────────
const keyboardGroup = new THREE.Group();
keyboardGroup.rotation.x = THREE.MathUtils.degToRad(-15);
scene.add(keyboardGroup);

const spotTarget = new THREE.Object3D();
spotTarget.position.set(0, 0, 0);
keyboardGroup.add(spotTarget);
spotLight.target = spotTarget;

const chassisMat = new THREE.MeshPhysicalMaterial({
  color:              new THREE.Color('#111118'),
  roughness:          0.3,
  metalness:          0.85,
  clearcoat:          0.6,
  clearcoatRoughness: 0.2,
  reflectivity:       0.7,
  envMapIntensity:    1.2
});
const chassisGeo = new THREE.BoxGeometry(
  13.2, 1.6, 5.2
);
const chassis = new THREE.Mesh(chassisGeo, chassisMat);
chassis.position.set(0, -0.8, -0.5);
chassis.castShadow    = true;
chassis.receiveShadow = true;
keyboardGroup.add(chassis);

const reflectionMat = new THREE.MeshPhysicalMaterial({
  color:              new THREE.Color('#050508'),
  roughness:          0.0,
  metalness:          1.0,
  clearcoat:          1.0,
  clearcoatRoughness: 0.0,
  opacity:            0.6,
  transparent:        true
});
const reflectionGeo  = new THREE.PlaneGeometry(18, 12);
const reflectionMesh = new THREE.Mesh(reflectionGeo, reflectionMat);
reflectionMesh.rotation.x = -Math.PI / 2;
reflectionMesh.position.y = -1.61;
scene.add(reflectionMesh);

let xCursor = -5.5;

NOTE_DEFS.forEach((def) => {
  const isWhite = def.color === 'white';

  const w = isWhite ? 0.92 : 0.58;
  const h = isWhite ? 0.45 : 0.75;
  const d = isWhite ? 4.0  : 2.6;

  const mat = new THREE.MeshPhysicalMaterial({
    color:              new THREE.Color(
      isWhite ? '#F5F0E8' : '#0D0D0D'
    ),
    roughness:          isWhite ? 0.55 : 0.08,
    metalness:          isWhite ? 0.0  : 0.1,
    clearcoat:          isWhite ? 0.3  : 1.0,
    clearcoatRoughness: isWhite ? 0.6  : 0.05,
    reflectivity:       isWhite ? 0.15 : 0.9,
    emissive:           new THREE.Color('#000000'),
    emissiveIntensity:  0.0
  });

  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    mat
  );

  if (isWhite) {
    mesh.position.set(xCursor, 0, 0);
    xCursor += 1.0;
  } else {
    mesh.position.set(xCursor - 0.5, h * 0.5 + 0.225, -0.7);
  }

  mesh.castShadow    = true;
  mesh.receiveShadow = true;
  mesh.userData      = {
    targetY:          mesh.position.y,
    originalY:        mesh.position.y,
    isPressed:        false,
    pressColor:       isWhite ? WHITE_PRESS : BLACK_PRESS,
    targetIntensity:  isWhite ? 1.4 : 1.8,
    currentIntensity: 0.0
  };
  keyboardGroup.add(mesh);

  const glowColor =
    isWhite ? new THREE.Color('#00d4ff')
            : new THREE.Color('#7B2FBE');
  const glowMat = new THREE.MeshBasicMaterial({
    color:       glowColor,
    transparent: true,
    opacity:     0.0,
    depthWrite:  false
  });
  const glowMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(w * 0.9, 0.12),
    glowMat
  );
  glowMesh.position.set(0, h * 0.5 + 0.005, d * 0.5 - 0.06);
  glowMesh.rotation.x = -Math.PI / 2;
  mesh.add(glowMesh);

  const data = {
    mesh,
    glowMesh,
    note:  def.note,
    midi:  def.midi,
    key:   def.key,
    color: def.color
  };

  keyDataList.push(data);
  keyMap[def.key] = data;
});

// ── 5. AUDIO ENGINE (Tone.Sampler + FX chain) ────────────────
const sampleUrls = {};
NOTE_DEFS.forEach((def) => {
  sampleUrls[def.midi] = `${def.note}.mp3`;
});

let samplerLoadedResolve;
const samplerLoadedPromise = new Promise((resolve) => {
  samplerLoadedResolve = resolve;
});

const sampler = new Tone.Sampler({
  urls:    sampleUrls,
  baseUrl: './sounds/',
  onload:  () => {
    isReady = true;
    samplerLoadedResolve();
  }
});

const feedbackDelay = new Tone.FeedbackDelay({
  delayTime: '8n',
  feedback:  0.22,
  wet:       0.18
});

const reverb = new Tone.Reverb({
  decay:    3.4,
  preDelay: 0.04,
  wet:      0.38
});

const limiter = new Tone.Limiter(-1);

sampler.chain(feedbackDelay, reverb, limiter, Tone.Destination);

const audioReadyPromise = Promise.all([
  samplerLoadedPromise,
  reverb.ready
]);

// ── 6. INPUT HANDLERS (keyboard → audio + animation state) ───
let   toneUnlocked        = false;
let   toneStartedResolve;
const toneStartedPromise  = new Promise((resolve) => {
  toneStartedResolve = resolve;
});

function unlockAudio() {
  if (toneUnlocked) return;
  toneUnlocked = true;
  Tone.start().then(() => {
    toneStartedResolve();
    window.removeEventListener('keydown',   unlockAudio);
    window.removeEventListener('mousedown', unlockAudio);
  });
}

async function onKeyDown(e) {
  if (e.repeat) return;
  const keyData = keyMap[e.key.toLowerCase()];
  if (!keyData) return;
  if (keyData.mesh.userData.isPressed) return;

  keyData.mesh.userData.isPressed = true;
  keyData.mesh.userData.targetY   =
    keyData.mesh.userData.originalY - 0.05;

  activeGlows.set(keyData.glowMesh.uuid, {
    startTime: performance.now(),
    mesh:      keyData.glowMesh
  });

  await audioReadyPromise;
  await toneStartedPromise;
  sampler.triggerAttack(keyData.midi);
}

async function onKeyUp(e) {
  const keyData = keyMap[e.key.toLowerCase()];
  if (!keyData) return;
  if (!keyData.mesh.userData.isPressed) return;

  keyData.mesh.userData.isPressed = false;
  keyData.mesh.userData.targetY   =
    keyData.mesh.userData.originalY;

  await audioReadyPromise;
  await toneStartedPromise;
  sampler.triggerRelease(keyData.midi);
}

function onWindowResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

// ── 7. ANIMATION LOOP (lerp targets, renderer.render) ────────
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const delta = clock.getDelta();
  const now   = performance.now();
  const et    = clock.elapsedTime;

  for (let i = 0; i < keyDataList.length; i++) {
    const d    = keyDataList[i];
    const ud   = d.mesh.userData;
    const mat  = d.mesh.material;

    d.mesh.position.y = THREE.MathUtils.damp(
      d.mesh.position.y,
      ud.targetY,
      12,
      delta
    );

    const targetEmissive =
      ud.isPressed ? ud.pressColor : REST_COLOR;
    mat.emissive.lerp(targetEmissive, 0.14);

    const tgtInt = ud.isPressed ? ud.targetIntensity : 0.0;
    ud.currentIntensity = THREE.MathUtils.lerp(
      ud.currentIntensity, tgtInt, 0.14
    );
    mat.emissiveIntensity = ud.currentIntensity;
  }

  activeGlows.forEach((state, uuid) => {
    const t = (now - state.startTime) / 600;
    if (t >= 1) {
      state.mesh.material.opacity = 0;
      activeGlows.delete(uuid);
    } else {
      state.mesh.material.opacity = 0.85 * Math.pow(1 - t, 2);
    }
  });

  camera.position.x =
    BASE_X + Math.sin(et * 0.28 * TAU) * 0.018;
  camera.position.y =
    BASE_Y + Math.cos(et * 0.19 * TAU) * 0.012;
  camera.rotation.z =
    Math.sin(et * 0.23 * TAU) * 0.004;

  renderer.render(scene, camera);
}

// ── 8. BOOT SEQUENCE (init, resize, Tone.start gate) ─────────
function createLoadingOverlay() {
  const ov          = document.createElement('div');
  ov.id             = 'loading-overlay';
  ov.style.cssText  = [
    'position:fixed', 'inset:0', 'z-index:9999',
    'background:#050508',
    'color:#8a8aaa',
    'display:flex',
    'flex-direction:column',
    'align-items:center',
    'justify-content:center',
    'font-family:system-ui,sans-serif',
    'font-size:13px',
    'letter-spacing:0.18em',
    'text-transform:uppercase',
    'gap:16px'
  ].join(';');

  const bar        = document.createElement('div');
  bar.style.cssText = [
    'width:120px', 'height:1px',
    'background:linear-gradient(90deg,#00d4ff,#7B2FBE)',
    'animation:pulse 1.6s ease-in-out infinite alternate',
    'opacity:0.7'
  ].join(';');

  const style       = document.createElement('style');
  style.textContent =
    '@keyframes pulse{from{opacity:0.2}to{opacity:0.9}}';
  document.head.appendChild(style);

  ov.appendChild(bar);
  ov.appendChild(document.createTextNode('Loading samples'));
  document.body.appendChild(ov);
}

function removeLoadingOverlay() {
  const ov = document.getElementById('loading-overlay');
  if (!ov) return;
  ov.style.transition = 'opacity 0.6s ease';
  ov.style.opacity    = '0';
  setTimeout(() => ov.remove(), 700);
}

function init() {
  createLoadingOverlay();

  window.addEventListener('keydown',   unlockAudio,    { once: false });
  window.addEventListener('mousedown', unlockAudio,    { once: false });
  window.addEventListener('keydown',   onKeyDown);
  window.addEventListener('keyup',     onKeyUp);
  window.addEventListener('resize',    onWindowResize);

  audioReadyPromise.then(removeLoadingOverlay);

  animate();
}

init();