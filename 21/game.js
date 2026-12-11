// CASTLE DEFENDERS — 3D Tower Defense Strategy Game
const SAVE_KEY = "castle_defenders_save_v1";

// --- Sound Effects (Web Audio API) ---
class SoundFX {
  constructor() {
    this.enabled = true;
    this.ctx = null;
  }
  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }
  play(type) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.connect(gain);
    gain.connect(this.ctx.destination);

    if (type === "place") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(520, now + 0.08);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      osc.start(now);
      osc.stop(now + 0.1);
    } else if (type === "arrow") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(700, now);
      osc.frequency.exponentialRampToValueAtTime(280, now + 0.07);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      osc.start(now);
      osc.stop(now + 0.08);
    } else if (type === "sword") {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.06);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      osc.start(now);
      osc.stop(now + 0.07);
    } else if (type === "fireball") {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(120, now + 0.16);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
      osc.start(now);
      osc.stop(now + 0.17);
    } else if (type === "cannon") {
      osc.type = "square";
      osc.frequency.setValueAtTime(110, now);
      osc.frequency.exponentialRampToValueAtTime(40, now + 0.22);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.start(now);
      osc.stop(now + 0.24);
    } else if (type === "coin") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.setValueAtTime(1174, now + 0.05);
      gain.gain.setValueAtTime(0.07, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.start(now);
      osc.stop(now + 0.14);
    } else if (type === "wave") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(260, now);
      osc.frequency.setValueAtTime(390, now + 0.1);
      osc.frequency.setValueAtTime(520, now + 0.2);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      osc.start(now);
      osc.stop(now + 0.35);
    }
  }
}
const sfx = new SoundFX();

// --- Game Definitions ---
const TILE_SIZE = 2;
const GRID_HALF = 6; // -6..6 => 13x13 grid

const UNIT_DEFS = {
  swordsman: {
    name: "Swordsman",
    category: "unit",
    cost: 40,
    hp: 150,
    damage: 26,
    range: 3.0,
    cooldown: 0.75,
    color: 0x38bdf8,
    projectile: null,
  },
  archer: {
    name: "Archer",
    category: "unit",
    cost: 70,
    hp: 100,
    damage: 28,
    range: 11.0,
    cooldown: 0.85,
    color: 0x22c55e,
    projectile: { speed: 24, color: 0xfef08a, splash: 0, sound: "arrow" },
  },
  knight: {
    name: "Knight",
    category: "unit",
    cost: 110,
    hp: 340,
    damage: 45,
    range: 3.2,
    cooldown: 0.85,
    color: 0xf59e0b,
    projectile: null,
  },
  mage: {
    name: "Mage",
    category: "unit",
    cost: 140,
    hp: 100,
    damage: 48,
    range: 9.5,
    cooldown: 1.2,
    color: 0xa855f7,
    projectile: { speed: 18, color: 0xf97316, splash: 2.6, sound: "fireball" },
  },
  cannon: {
    name: "Cannon",
    category: "unit",
    cost: 180,
    hp: 160,
    damage: 75,
    range: 11.5,
    cooldown: 1.85,
    color: 0x475569,
    projectile: { speed: 16, color: 0x1e293b, splash: 3.8, sound: "cannon" },
  },
  wood_wall: {
    name: "Wooden Wall",
    category: "wall",
    cost: 30,
    hp: 200,
    damage: 0,
    range: 0,
    cooldown: 0,
    color: 0x92400e,
    thorns: 0,
  },
  stone_wall: {
    name: "Stone Wall",
    category: "wall",
    cost: 70,
    hp: 450,
    damage: 0,
    range: 0,
    cooldown: 0,
    color: 0x64748b,
    thorns: 0,
  },
  iron_wall: {
    name: "Iron Wall",
    category: "wall",
    cost: 120,
    hp: 850,
    damage: 0,
    range: 0,
    cooldown: 0,
    color: 0x94a3b8,
    thorns: 0,
  },
  magic_wall: {
    name: "Magic Wall",
    category: "wall",
    cost: 160,
    hp: 600,
    damage: 0,
    range: 0,
    cooldown: 0,
    color: 0x7e22ce,
    thorns: 22,
  },
};

const ENEMY_DEFS = {
  zombie: { name: "Zombie", hp: 60, speed: 2.0, damage: 10, reward: 18, scale: 1.0, color: 0x4ade80, ranged: false },
  fast_zombie: { name: "Fast Zombie", hp: 45, speed: 3.6, damage: 9, reward: 22, scale: 0.9, color: 0xa3e635, ranged: false },
  skeleton: { name: "Skeleton", hp: 55, speed: 2.2, damage: 12, reward: 25, scale: 0.95, color: 0xe2e8f0, ranged: true, range: 6.0 },
  giant_orc: { name: "Giant Orc", hp: 200, speed: 1.45, damage: 22, reward: 50, scale: 1.55, color: 0x15803d, ranged: false },
  zombie_brute: { name: "Zombie Brute", hp: 260, speed: 1.3, damage: 26, reward: 65, scale: 1.7, color: 0x166534, ranged: false },
  dragon_boss: { name: "Dragon Boss", hp: 900, speed: 1.15, damage: 35, reward: 300, scale: 2.5, color: 0xdc2626, ranged: true, range: 7.0 },
};

// --- DOM Elements ---
const canvas = document.getElementById("three-canvas");
const coinsEl = document.getElementById("coins-display");
const waveEl = document.getElementById("wave-display");
const castleHpEl = document.getElementById("castle-hp-display");
const enemyCountEl = document.getElementById("enemy-count-display");
const startWaveBtn = document.getElementById("start-wave-btn");
const speedBtn = document.getElementById("speed-btn");
const soundBtn = document.getElementById("sound-btn");
const resetSaveBtn = document.getElementById("reset-save-btn");
const modalOverlay = document.getElementById("modal-overlay");
const modalTitle = document.getElementById("modal-title");
const modalText = document.getElementById("modal-text");
const modalContinueBtn = document.getElementById("modal-continue-btn");
const modalRestartBtn = document.getElementById("modal-restart-btn");

// --- Three.js Setup ---
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0f172a);
scene.fog = new THREE.FogExp2(0x0f172a, 0.014);

const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 200);
camera.position.set(0, 22, 24);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const controls = new THREE.OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.maxPolarAngle = Math.PI / 2.25;
controls.minDistance = 12;
controls.maxDistance = 42;
controls.mouseButtons = {
  LEFT: null,
  MIDDLE: THREE.MOUSE.DOLLY,
  RIGHT: THREE.MOUSE.ROTATE,
};

// Lights
const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 0.75);
scene.add(hemiLight);

const dirLight = new THREE.DirectionalLight(0xfffbeb, 1.25);
dirLight.position.set(18, 28, 16);
dirLight.castShadow = true;
dirLight.shadow.mapSize.width = 2048;
dirLight.shadow.mapSize.height = 2048;
dirLight.shadow.camera.near = 5;
dirLight.shadow.camera.far = 75;
const d = 22;
dirLight.shadow.camera.left = -d;
dirLight.shadow.camera.right = d;
dirLight.shadow.camera.top = d;
dirLight.shadow.camera.bottom = -d;
scene.add(dirLight);

// --- Environment & Map ---
const buildableTiles = [];
const tileMeshes = [];

function isPathTile(gx, gz) {
  return (gx === 0 && Math.abs(gz) >= 2) || (gz === 0 && Math.abs(gx) >= 2);
}

function isCastleTile(gx, gz) {
  return Math.abs(gx) <= 1 && Math.abs(gz) <= 1;
}

function buildEnvironment() {
  // Base ground
  const groundGeo = new THREE.PlaneGeometry(70, 70);
  const groundMat = new THREE.MeshStandardMaterial({ color: 0x1e3a24, roughness: 0.95 });
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.05;
  ground.receiveShadow = true;
  scene.add(ground);

  // River running along z = -8
  const riverGeo = new THREE.PlaneGeometry(70, 2.6);
  const riverMat = new THREE.MeshStandardMaterial({
    color: 0x0284c7,
    roughness: 0.2,
    metalness: 0.35,
  });
  const river = new THREE.Mesh(riverGeo, riverMat);
  river.rotation.x = -Math.PI / 2;
  river.position.set(0, -0.01, -8);
  scene.add(river);

  // Wooden bridge over river on North path (gx = 0, z = -8)
  const bridgeGeo = new THREE.BoxGeometry(2.4, 0.25, 3.2);
  const bridgeMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.85 });
  const bridge = new THREE.Mesh(bridgeGeo, bridgeMat);
  bridge.position.set(0, 0.1, -8);
  bridge.castShadow = true;
  bridge.receiveShadow = true;
  scene.add(bridge);

  // Grid Tiles
  const tileGeo = new THREE.BoxGeometry(TILE_SIZE - 0.12, 0.12, TILE_SIZE - 0.12);
  for (let gx = -GRID_HALF; gx <= GRID_HALF; gx++) {
    for (let gz = -GRID_HALF; gz <= GRID_HALF; gz++) {
      if (isCastleTile(gx, gz)) continue;
      const onPath = isPathTile(gx, gz);
      const mat = new THREE.MeshStandardMaterial({
        color: onPath ? 0x78553a : (gx + gz) % 2 === 0 ? 0x24472b : 0x295031,
        roughness: 0.9,
      });
      const tile = new THREE.Mesh(tileGeo, mat);
      tile.position.set(gx * TILE_SIZE, 0, gz * TILE_SIZE);
      tile.receiveShadow = true;
      tile.userData = { gx, gz, onPath };
      scene.add(tile);
      tileMeshes.push(tile);
      buildableTiles.push({ gx, gz, onPath });
    }
  }

  // Central Castle
  const castleGroup = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.8 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.6 });

  const keep = new THREE.Mesh(new THREE.BoxGeometry(4.6, 3.6, 4.6), stoneMat);
  keep.position.y = 1.8;
  keep.castShadow = true;
  keep.receiveShadow = true;
  castleGroup.add(keep);

  const towerOffsets = [
    [-2.2, -2.2],
    [2.2, -2.2],
    [-2.2, 2.2],
    [2.2, 2.2],
  ];
  for (const [tx, tz] of towerOffsets) {
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.85, 4.6, 10), stoneMat);
    tower.position.set(tx, 2.3, tz);
    tower.castShadow = true;
    castleGroup.add(tower);

    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.0, 1.4, 10), roofMat);
    roof.position.set(tx, 5.2, tz);
    roof.castShadow = true;
    castleGroup.add(roof);
  }
  scene.add(castleGroup);

  // Decorative Trees & Rocks around the perimeter
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x166534 });
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.9 });

  for (let i = 0; i < 36; i++) {
    const angle = (i / 36) * Math.PI * 2;
    const dist = 16 + (i % 3) * 3.5;
    const tx = Math.cos(angle) * dist;
    const tz = Math.sin(angle) * dist;
    if (Math.abs(tx) < 2.2 || Math.abs(tz) < 2.2 || Math.abs(tz + 8) < 2) continue;

    if (i % 3 === 0) {
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.8 + (i % 2) * 0.4), rockMat);
      rock.position.set(tx, 0.4, tz);
      rock.castShadow = true;
      scene.add(rock);
    } else {
      const tree = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 1.4, 6), trunkMat);
      trunk.position.y = 0.7;
      trunk.castShadow = true;
      const leaves = new THREE.Mesh(new THREE.ConeGeometry(1.2, 2.6, 7), leafMat);
      leaves.position.y = 2.4;
      leaves.castShadow = true;
      tree.add(trunk, leaves);
      tree.position.set(tx, 0, tz);
      scene.add(tree);
    }
  }
}

// Hover Indicator
const hoverGeo = new THREE.RingGeometry(0.65, 0.88, 4);
const hoverMat = new THREE.MeshBasicMaterial({ color: 0x22c55e, side: THREE.DoubleSide });
const hoverMesh = new THREE.Mesh(hoverGeo, hoverMat);
hoverMesh.rotation.x = -Math.PI / 2;
hoverMesh.rotation.z = Math.PI / 4;
hoverMesh.position.y = 0.12;
hoverMesh.visible = false;
scene.add(hoverMesh);

// --- Game State ---
let state = {
  coins: 500,
  wave: 1,
  castleHp: 500,
  maxCastleHp: 500,
  selectedTool: "swordsman",
  speed: 1,
  waveActive: false,
  gameOver: false,
  victoryShown: false,
  upgrades: {
    damage: 1,
    speed: 1,
    unitHp: 1,
    wallHp: 1,
    castleHp: 1,
  },
  structures: [],
  enemies: [],
  projectiles: [],
  spawnQueue: [],
  spawnTimer: 0,
};

function createStructureMesh(type) {
  const def = UNIT_DEFS[type];
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: def.color, roughness: 0.6 });

  if (def.category === "wall") {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.35, 1.75), mat);
    wall.position.y = 0.72;
    wall.castShadow = true;
    wall.receiveShadow = true;
    group.add(wall);
    if (type === "magic_wall") {
      const crystal = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.35),
        new THREE.MeshBasicMaterial({ color: 0xe879f9 })
      );
      crystal.position.y = 1.7;
      group.add(crystal);
    }
  } else if (type === "cannon") {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.7, 0.6, 8), mat);
    base.position.y = 0.35;
    base.castShadow = true;
    const barrel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.25, 0.3, 1.2, 8),
      new THREE.MeshStandardMaterial({ color: 0x0f172a })
    );
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.75, 0.35);
    barrel.castShadow = true;
    group.add(base, barrel);
  } else {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.45, 1.1, 8), mat);
    body.position.y = 0.6;
    body.castShadow = true;
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.3, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0xfde68a })
    );
    head.position.y = 1.35;
    head.castShadow = true;
    group.add(body, head);
  }
  return group;
}

function createEnemyMesh(type) {
  const def = ENEMY_DEFS[type];
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: def.color, roughness: 0.7 });

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.75 * def.scale, 1.15 * def.scale, 0.65 * def.scale),
    mat
  );
  body.position.y = 0.6 * def.scale;
  body.castShadow = true;
  group.add(body);

  const head = new THREE.Mesh(
    new THREE.BoxGeometry(0.5 * def.scale, 0.5 * def.scale, 0.5 * def.scale),
    mat
  );
  head.position.y = 1.45 * def.scale;
  head.castShadow = true;
  group.add(head);

  if (type === "dragon_boss") {
    const wingMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, side: THREE.DoubleSide });
    const wingL = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.2), wingMat);
    wingL.position.set(-1.3, 2.0, 0);
    wingL.rotation.y = 0.4;
    const wingR = wingL.clone();
    wingR.position.set(1.3, 2.0, 0);
    wingR.rotation.y = -0.4;
    group.add(wingL, wingR);
  }
  return group;
}

function getStructureAt(gx, gz) {
  return state.structures.find((s) => s.gx === gx && s.gz === gz);
}

function placeStructure(gx, gz, type, skipCost = false) {
  const def = UNIT_DEFS[type];
  if (!def) return false;
  if (getStructureAt(gx, gz)) return false;

  if (!skipCost) {
    if (state.coins < def.cost) return false;
    state.coins -= def.cost;
    sfx.play("place");
  }

  const hpMult =
    def.category === "wall"
      ? 1 + (state.upgrades.wallHp - 1) * 0.25
      : 1 + (state.upgrades.unitHp - 1) * 0.2;
  const maxHp = Math.round(def.hp * hpMult);

  const mesh = createStructureMesh(type);
  mesh.position.set(gx * TILE_SIZE, 0, gz * TILE_SIZE);
  scene.add(mesh);

  state.structures.push({
    type,
    gx,
    gz,
    x: gx * TILE_SIZE,
    z: gz * TILE_SIZE,
    hp: maxHp,
    maxHp,
    cooldownTimer: 0,
    mesh,
  });

  if (!skipCost) {
    saveGame();
    updateUI();
  }
  return true;
}

function sellStructure(gx, gz) {
  const idx = state.structures.findIndex((s) => s.gx === gx && s.gz === gz);
  if (idx === -1) return;
  const s = state.structures[idx];
  const refund = Math.floor(UNIT_DEFS[s.type].cost * 0.5);
  state.coins += refund;
  scene.remove(s.mesh);
  state.structures.splice(idx, 1);
  sfx.play("coin");
  saveGame();
  updateUI();
}

// --- Waves ---
function buildWaveQueue(wave) {
  const q = [];
  if (wave === 1) {
    for (let i = 0; i < 5; i++) q.push("zombie");
  } else if (wave === 2) {
    for (let i = 0; i < 10; i++) q.push("zombie");
  } else if (wave === 3) {
    for (let i = 0; i < 8; i++) q.push("zombie");
    for (let i = 0; i < 5; i++) q.push("skeleton");
  } else if (wave === 4) {
    for (let i = 0; i < 8; i++) q.push("fast_zombie");
    for (let i = 0; i < 4; i++) q.push("giant_orc");
  } else if (wave === 5) {
    q.push("dragon_boss");
    for (let i = 0; i < 3; i++) q.push("zombie_brute");
  } else {
    const count = 10 + wave * 2;
    for (let i = 0; i < count; i++) {
      const r = Math.random();
      if (wave % 5 === 0 && i === 0) q.push("dragon_boss");
      else if (r < 0.2) q.push("zombie_brute");
      else if (r < 0.4) q.push("giant_orc");
      else if (r < 0.65) q.push("skeleton");
      else if (r < 0.85) q.push("fast_zombie");
      else q.push("zombie");
    }
  }
  return q;
}

function startWave() {
  if (state.waveActive || state.gameOver) return;
  state.waveActive = true;
  state.spawnQueue = buildWaveQueue(state.wave);
  state.spawnTimer = 0.3;
  sfx.play("wave");
  updateUI();
}

const SPAWN_POINTS = [
  { x: 0, z: -15 },
  { x: 0, z: 15 },
  { x: 15, z: 0 },
  { x: -15, z: 0 },
];

function spawnEnemy(type) {
  const def = ENEMY_DEFS[type];
  const sp = SPAWN_POINTS[Math.floor(Math.random() * SPAWN_POINTS.length)];
  const scale = 1 + Math.max(0, state.wave - 1) * 0.12;
  const mesh = createEnemyMesh(type);
  mesh.position.set(sp.x, 0, sp.z);
  scene.add(mesh);

  state.enemies.push({
    type,
    x: sp.x,
    z: sp.z,
    hp: Math.round(def.hp * scale),
    maxHp: Math.round(def.hp * scale),
    speed: def.speed,
    damage: def.damage * (1 + Math.max(0, state.wave - 1) * 0.06),
    reward: def.reward,
    ranged: def.ranged,
    range: def.range || 1.6,
    cooldownTimer: 0,
    mesh,
  });
}

// --- Upgrades ---
function getUpgradeCost(key) {
  const lvl = state.upgrades[key];
  const base = key === "castleHp" ? 120 : key === "wallHp" ? 90 : 100;
  return Math.round(base * Math.pow(1.45, lvl - 1));
}

function buyUpgrade(key) {
  const cost = getUpgradeCost(key);
  if (state.coins < cost) return;
  state.coins -= cost;
  state.upgrades[key] += 1;

  if (key === "castleHp") {
    state.maxCastleHp += 100;
    state.castleHp = Math.min(state.maxCastleHp, state.castleHp + 100);
  }
  sfx.play("coin");
  saveGame();
  updateUI();
}

// --- Save / Load ---
function saveGame() {
  const data = {
    coins: state.coins,
    wave: state.wave,
    castleHp: state.castleHp,
    maxCastleHp: state.maxCastleHp,
    upgrades: state.upgrades,
    structures: state.structures.map((s) => ({ type: s.type, gx: s.gx, gz: s.gz })),
  };
  localStorage.setItem(SAVE_KEY, JSON.stringify(data));
}

function loadGame() {
  const raw = localStorage.getItem(SAVE_KEY);
  if (!raw) return;
  try {
    const data = JSON.parse(raw);
    state.coins = data.coins ?? 500;
    state.wave = data.wave ?? 1;
    state.maxCastleHp = data.maxCastleHp ?? 500;
    state.castleHp = data.castleHp ?? state.maxCastleHp;
    if (data.upgrades) state.upgrades = { ...state.upgrades, ...data.upgrades };
    if (Array.isArray(data.structures)) {
      for (const s of data.structures) {
        placeStructure(s.gx, s.gz, s.type, true);
      }
    }
  } catch {
    // Ignore corrupted save
  }
}

function resetSave() {
  localStorage.removeItem(SAVE_KEY);
  location.reload();
}

// --- UI Updates ---
function updateUI() {
  coinsEl.textContent = state.coins;
  waveEl.textContent = state.wave;
  castleHpEl.textContent = `${Math.max(0, Math.ceil(state.castleHp))} / ${state.maxCastleHp}`;
  enemyCountEl.textContent = state.enemies.length + state.spawnQueue.length;

  startWaveBtn.disabled = state.waveActive || state.gameOver;
  startWaveBtn.textContent = state.waveActive ? `Wave ${state.wave}...` : `Start Wave ${state.wave}`;
  speedBtn.textContent = `${state.speed}x`;
  soundBtn.textContent = sfx.enabled ? "🔊" : "🔇";

  // Upgrade labels
  document.getElementById("upg-damage-cost").textContent = `${getUpgradeCost("damage")} Coins`;
  document.getElementById("upg-damage-lvl").textContent = `Lv ${state.upgrades.damage} (+${(state.upgrades.damage - 1) * 20}%)`;

  document.getElementById("upg-speed-cost").textContent = `${getUpgradeCost("speed")} Coins`;
  document.getElementById("upg-speed-lvl").textContent = `Lv ${state.upgrades.speed} (+${(state.upgrades.speed - 1) * 15}%)`;

  document.getElementById("upg-unitHp-cost").textContent = `${getUpgradeCost("unitHp")} Coins`;
  document.getElementById("upg-unitHp-lvl").textContent = `Lv ${state.upgrades.unitHp} (+${(state.upgrades.unitHp - 1) * 20}%)`;

  document.getElementById("upg-wallHp-cost").textContent = `${getUpgradeCost("wallHp")} Coins`;
  document.getElementById("upg-wallHp-lvl").textContent = `Lv ${state.upgrades.wallHp} (+${(state.upgrades.wallHp - 1) * 25}%)`;

  document.getElementById("upg-castleHp-cost").textContent = `${getUpgradeCost("castleHp")} Coins`;
  document.getElementById("upg-castleHp-lvl").textContent = `Lv ${state.upgrades.castleHp} (+${(state.upgrades.castleHp - 1) * 100})`;
}

// --- Input & Raycasting ---
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();
let hoveredTile = null;

window.addEventListener("mousemove", (e) => {
  mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(mouse, camera);
  const hits = raycaster.intersectObjects(tileMeshes);
  if (hits.length > 0) {
    const { gx, gz } = hits[0].object.userData;
    hoveredTile = { gx, gz };
    hoverMesh.position.set(gx * TILE_SIZE, 0.12, gz * TILE_SIZE);
    const occupied = Boolean(getStructureAt(gx, gz));
    const isSell = state.selectedTool === "sell";
    hoverMesh.material.color.setHex(
      isSell ? (occupied ? 0xf87171 : 0x64748b) : occupied ? 0xef4444 : 0x22c55e
    );
    hoverMesh.visible = true;
  } else {
    hoveredTile = null;
    hoverMesh.visible = false;
  }
});

canvas.addEventListener("click", () => {
  if (!hoveredTile || state.gameOver) return;
  if (state.selectedTool === "sell") {
    sellStructure(hoveredTile.gx, hoveredTile.gz);
  } else {
    placeStructure(hoveredTile.gx, hoveredTile.gz, state.selectedTool);
  }
});

// Tab & Shop listeners
document.querySelectorAll(".tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    if (btn.dataset.tool === "sell") {
      state.selectedTool = "sell";
      document.querySelectorAll(".shop-card").forEach((c) => c.classList.remove("active"));
      btn.classList.add("active");
      return;
    }
    document.getElementById("sell-btn").classList.remove("active");
    document.querySelectorAll(".tab-btn[data-tab]").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    document.querySelectorAll(".shop-grid").forEach((g) => g.classList.add("hidden"));
    document.getElementById(`tab-${btn.dataset.tab}`).classList.remove("hidden");
  });
});

document.querySelectorAll(".shop-card").forEach((card) => {
  card.addEventListener("click", () => {
    state.selectedTool = card.dataset.tool;
    document.getElementById("sell-btn").classList.remove("active");
    document.querySelectorAll(".shop-card").forEach((c) => c.classList.remove("active"));
    card.classList.add("active");
  });
});

document.querySelectorAll(".upgrade-card").forEach((card) => {
  card.addEventListener("click", () => buyUpgrade(card.dataset.upgrade));
});

startWaveBtn.addEventListener("click", startWave);
speedBtn.addEventListener("click", () => {
  state.speed = state.speed === 1 ? 2 : 1;
  updateUI();
});
soundBtn.addEventListener("click", () => {
  sfx.enabled = !sfx.enabled;
  updateUI();
});
resetSaveBtn.addEventListener("click", resetSave);
modalRestartBtn.addEventListener("click", resetSave);
modalContinueBtn.addEventListener("click", () => {
  modalOverlay.classList.add("hidden");
});

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// --- Main Simulation Loop ---
function update(dt) {
  if (state.gameOver) return;
  const step = dt * state.speed;

  // Spawning
  if (state.waveActive && state.spawnQueue.length > 0) {
    state.spawnTimer -= step;
    if (state.spawnTimer <= 0) {
      spawnEnemy(state.spawnQueue.shift());
      state.spawnTimer = Math.max(0.45, 1.3 - state.wave * 0.05);
      updateUI();
    }
  }

  const dmgMult = 1 + (state.upgrades.damage - 1) * 0.2;
  const spdMult = 1 + (state.upgrades.speed - 1) * 0.15;

  // Structures attacking
  for (const s of state.structures) {
    const def = UNIT_DEFS[s.type];
    if (def.damage <= 0) continue;
    s.cooldownTimer = Math.max(0, s.cooldownTimer - step);
    if (s.cooldownTimer > 0) continue;

    let nearest = null;
    let bestDist = def.range;
    for (const e of state.enemies) {
      const dist = Math.hypot(e.x - s.x, e.z - s.z);
      if (dist <= bestDist) {
        bestDist = dist;
        nearest = e;
      }
    }
    if (!nearest) continue;

    s.cooldownTimer = def.cooldown / spdMult;
    s.mesh.lookAt(nearest.x, s.mesh.position.y, nearest.z);

    if (def.projectile) {
      const pMesh = new THREE.Mesh(
        new THREE.SphereGeometry(def.projectile.splash > 0 ? 0.28 : 0.16, 6, 6),
        new THREE.MeshBasicMaterial({ color: def.projectile.color })
      );
      pMesh.position.set(s.x, 1.2, s.z);
      scene.add(pMesh);
      state.projectiles.push({
        x: s.x,
        y: 1.2,
        z: s.z,
        target: nearest,
        speed: def.projectile.speed,
        damage: def.damage * dmgMult,
        splash: def.projectile.splash,
        fromEnemy: false,
        mesh: pMesh,
      });
      sfx.play(def.projectile.sound);
    } else {
      nearest.hp -= def.damage * dmgMult;
      sfx.play("sword");
    }
  }

  // Projectiles
  for (let i = state.projectiles.length - 1; i >= 0; i--) {
    const p = state.projectiles[i];
    const tx = p.target ? p.target.x : 0;
    const tz = p.target ? p.target.z : 0;
    const dx = tx - p.x;
    const dz = tz - p.z;
    const dist = Math.hypot(dx, dz);

    if (dist < 0.6 || (p.target && p.target.hp <= 0)) {
      if (p.fromEnemy) {
        if (p.target && p.target.hp > 0) {
          p.target.hp -= p.damage;
        } else if (!p.target) {
          state.castleHp -= p.damage;
        }
      } else if (p.splash > 0) {
        for (const e of state.enemies) {
          if (Math.hypot(e.x - tx, e.z - tz) <= p.splash) {
            e.hp -= p.damage;
          }
        }
      } else if (p.target) {
        p.target.hp -= p.damage;
      }
      scene.remove(p.mesh);
      state.projectiles.splice(i, 1);
      continue;
    }

    p.x += (dx / dist) * p.speed * step;
    p.z += (dz / dist) * p.speed * step;
    p.mesh.position.set(p.x, p.y, p.z);
  }

  // Enemies
  for (let i = state.enemies.length - 1; i >= 0; i--) {
    const e = state.enemies[i];
    if (e.hp <= 0) {
      state.coins += e.reward;
      scene.remove(e.mesh);
      state.enemies.splice(i, 1);
      sfx.play("coin");
      updateUI();
      continue;
    }

    e.cooldownTimer = Math.max(0, e.cooldownTimer - step);

    // Find blocking structure
    let blocker = null;
    let blockerDist = 999;
    for (const s of state.structures) {
      const d = Math.hypot(s.x - e.x, s.z - e.z);
      if (d <= (e.ranged ? e.range : 1.5) && d < blockerDist) {
        blockerDist = d;
        blocker = s;
      }
    }

    const castleDist = Math.hypot(e.x, e.z);
    if (blocker) {
      if (e.cooldownTimer <= 0) {
        e.cooldownTimer = 1.0;
        blocker.hp -= e.damage;
        const sDef = UNIT_DEFS[blocker.type];
        if (sDef.thorns) e.hp -= sDef.thorns;
        if (blocker.hp <= 0) {
          scene.remove(blocker.mesh);
          state.structures = state.structures.filter((s) => s !== blocker);
        }
      }
    } else if (castleDist <= (e.ranged ? e.range : 2.8)) {
      if (e.cooldownTimer <= 0) {
        e.cooldownTimer = 1.1;
        state.castleHp -= e.damage;
        updateUI();
        if (state.castleHp <= 0) {
          state.castleHp = 0;
          state.gameOver = true;
          modalTitle.textContent = "Defeat!";
          modalText.textContent = `Your castle fell on Wave ${state.wave}.`;
          modalContinueBtn.classList.add("hidden");
          modalOverlay.classList.remove("hidden");
          updateUI();
          return;
        }
      }
    } else {
      const dx = -e.x;
      const dz = -e.z;
      const len = Math.hypot(dx, dz);
      e.x += (dx / len) * e.speed * step;
      e.z += (dz / len) * e.speed * step;
      e.mesh.position.set(e.x, 0, e.z);
      e.mesh.lookAt(0, 0, 0);
    }
  }

  // Wave Clear
  if (state.waveActive && state.spawnQueue.length === 0 && state.enemies.length === 0) {
    state.waveActive = false;
    const bonus = 50 + state.wave * 20;
    state.coins += bonus;
    if (state.wave === 5 && !state.victoryShown) {
      state.victoryShown = true;
      modalTitle.textContent = "Victory!";
      modalText.textContent = "You defeated the Dragon Boss! Continue into Endless Mode?";
      modalContinueBtn.classList.remove("hidden");
      modalOverlay.classList.remove("hidden");
    }
    state.wave += 1;
    saveGame();
    updateUI();
  }
}

buildEnvironment();
loadGame();
updateUI();

let lastTime = performance.now();
function animate(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  update(dt);
  controls.update();
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}
requestAnimationFrame(animate);
