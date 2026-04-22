import * as THREE from 'three';

// 🧠 1. AUDIO ENGINE SETUP
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
const audioBuffers = {};

// Function to load sounds into memory
async function loadSound(note) {
    try {
        const response = await fetch(`sounds/${note}.mp3`);
        const arrayBuffer = await response.arrayBuffer();
        const audioBuffer = await audioCtx.decodeAudioData(arrayBuffer);
        audioBuffers[note] = audioBuffer;
    } catch (e) {
        console.warn(`Could not load sound for ${note}. Check if sounds/${note}.mp3 exists.`);
    }
}

// 🧠 2. CORE 3D SETUP
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x050505);
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 8, 12);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
document.getElementById('canvas-container').appendChild(renderer.domElement);

// 🎨 3. LIGHTING
scene.add(new THREE.AmbientLight(0xffffff, 0.5));
const spotLight = new THREE.SpotLight(0xffffff, 700);
spotLight.position.set(5, 15, 10);
spotLight.castShadow = true;
scene.add(spotLight);

// 🎹 4. PIANO GENERATION & LOADING
const keys = [];
const keyMap = {};
const notes = [
    { note: 'C',  color: 'white', key: 'a' }, { note: 'Cs', color: 'black', key: 'w' },
    { note: 'D',  color: 'white', key: 's' }, { note: 'Ds', color: 'black', key: 'e' },
    { note: 'E',  color: 'white', key: 'd' }, { note: 'F',  color: 'white', key: 'f' },
    { note: 'Fs', color: 'black', key: 't' }, { note: 'G',  color: 'white', key: 'g' },
    { note: 'Gs', color: 'black', key: 'y' }, { note: 'A',  color: 'white', key: 'h' },
    { note: 'As', color: 'black', key: 'u' }, { note: 'B',  color: 'white', key: 'j' }
];

let xPos = -6;
notes.forEach((item) => {
    loadSound(item.note); // Trigger loading for each note
    
    const isWhite = item.color === 'white';
    const geometry = new THREE.BoxGeometry(isWhite ? 0.9 : 0.6, isWhite ? 0.5 : 0.8, isWhite ? 4 : 2.5);
    const material = new THREE.MeshStandardMaterial({ 
        color: isWhite ? 0xffffff : 0x111111,
        roughness: 0.2,
        metalness: 0.1
    });

    const keyMesh = new THREE.Mesh(geometry, material);
    isWhite ? keyMesh.position.set(xPos, 0, 0) : keyMesh.position.set(xPos - 0.5, 0.4, -0.75);
    if (isWhite) xPos += 1.1;

    keyMesh.castShadow = keyMesh.receiveShadow = true;
    scene.add(keyMesh);
    
    const data = { mesh: keyMesh, originalY: keyMesh.position.y, ...item };
    keys.push(data);
    keyMap[item.key] = data;
});

// 🎯 5. THE "PLAY" LOGIC (Audio + Visual)
function playNote(keyData) {
    if (!keyData) return;

    // Restart Audio Context if suspended (Browser security)
    if (audioCtx.state === 'suspended') audioCtx.resume();

    // 🔊 Audio Trigger
    if (audioBuffers[keyData.note]) {
        const source = audioCtx.createBufferSource();
        source.buffer = audioBuffers[keyData.note];
        source.connect(audioCtx.destination);
        source.start(0);
    }

    // ✨ Visual Trigger
    keyData.mesh.position.y = keyData.originalY - 0.2;
    keyData.mesh.material.emissive.setHex(0x444444);
}

function stopNote(keyData) {
    if (!keyData) return;
    keyData.mesh.position.y = keyData.originalY;
    keyData.mesh.material.emissive.setHex(0x000000);
}

// 🔄 EVENTS
window.addEventListener('keydown', (e) => { if (!e.repeat) playNote(keyMap[e.key.toLowerCase()]); });
window.addEventListener('keyup', (e) => stopNote(keyMap[e.key.toLowerCase()]));

function animate() { requestAnimationFrame(animate); renderer.render(scene, camera); }
animate();