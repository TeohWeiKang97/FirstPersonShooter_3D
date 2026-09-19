const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const hpPlayerEl = document.getElementById("playerHp");
const hpEnemyEl = document.getElementById("enemyHp");
const messageEl = document.getElementById("message");
const restartBtn = document.getElementById("restartBtn");

const MAP = [
  "111111111111",
  "100000000001",
  "101111001101",
  "100000000001",
  "100011100001",
  "100000000001",
  "101100011101",
  "100000000001",
  "111111111111"
];

const TILE = 1;
const FOV = Math.PI / 3;
const MAX_DIST = 16;
const PLAYER_RADIUS = 0.2;
const MOVE_SPEED = 2.5;
const TURN_SPEED = 2.2;

const keys = { ArrowUp: false, ArrowDown: false, ArrowLeft: false, ArrowRight: false, Space: false };
let previousTime = performance.now();
let running = true;

const state = {
  player: {
    x: 1.5,
    y: 1.5,
    angle: 0,
    hp: 100,
    cooldown: 0
  },
  enemy: {
    x: 10.5,
    y: 7.5,
    angle: Math.PI,
    hp: 100,
    cooldown: 0,
    strafeDir: 1,
    strafeTimer: 0
  }
};

function isWall(x, y) {
  const gx = Math.floor(x);
  const gy = Math.floor(y);
  if (gy < 0 || gy >= MAP.length || gx < 0 || gx >= MAP[0].length) {
    return true;
  }
  return MAP[gy][gx] === "1";
}

function castRay(originX, originY, angle) {
  const step = 0.02;
  let dist = 0;
  while (dist < MAX_DIST) {
    const rx = originX + Math.cos(angle) * dist;
    const ry = originY + Math.sin(angle) * dist;
    if (isWall(rx, ry)) {
      return { dist, hitX: rx, hitY: ry };
    }
    dist += step;
  }
  return { dist: MAX_DIST, hitX: originX + Math.cos(angle) * MAX_DIST, hitY: originY + Math.sin(angle) * MAX_DIST };
}

function moveEntity(entity, amount) {
  const nx = entity.x + Math.cos(entity.angle) * amount;
  const ny = entity.y + Math.sin(entity.angle) * amount;
  if (!isWall(nx + Math.sign(amount) * PLAYER_RADIUS, entity.y) && !isWall(nx - Math.sign(amount) * PLAYER_RADIUS, entity.y)) {
    entity.x = nx;
  }
  if (!isWall(entity.x, ny + Math.sign(amount) * PLAYER_RADIUS) && !isWall(entity.x, ny - Math.sign(amount) * PLAYER_RADIUS)) {
    entity.y = ny;
  }
}

function canSee(from, to) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const angle = Math.atan2(dy, dx);
  const dist = Math.hypot(dx, dy);
  const ray = castRay(from.x, from.y, angle);
  return ray.dist >= dist - 0.1;
}

function tryShoot(shooter, target) {
  if (shooter.cooldown > 0 || shooter.hp <= 0 || target.hp <= 0) {
    return false;
  }
  shooter.cooldown = 0.45;
  if (canSee(shooter, target)) {
    const toTarget = Math.atan2(target.y - shooter.y, target.x - shooter.x);
    const diff = normalizeAngle(toTarget - shooter.angle);
    // Give the player wider hit tolerance so spacebar shots feel responsive.
    const aimTolerance = shooter === state.player ? 0.55 : 0.2;
    if (Math.abs(diff) < aimTolerance) {
      target.hp = Math.max(0, target.hp - 20);
      if (shooter === state.player) {
        messageEl.textContent = "Hit!";
      }
      return true;
    }
  }
  if (shooter === state.player) {
    messageEl.textContent = "Missed - keep the enemy roughly in front of you.";
  }
  return false;
}

function normalizeAngle(a) {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

function updatePlayer(dt) {
  const p = state.player;
  if (keys.ArrowLeft) p.angle -= TURN_SPEED * dt;
  if (keys.ArrowRight) p.angle += TURN_SPEED * dt;
  if (keys.ArrowUp) moveEntity(p, MOVE_SPEED * dt);
  if (keys.ArrowDown) moveEntity(p, -MOVE_SPEED * dt);
  p.cooldown = Math.max(0, p.cooldown - dt);
}

function updateEnemy(dt) {
  const enemy = state.enemy;
  const player = state.player;
  enemy.cooldown = Math.max(0, enemy.cooldown - dt);

  if (enemy.hp <= 0) return;

  const dx = player.x - enemy.x;
  const dy = player.y - enemy.y;
  const dist = Math.hypot(dx, dy);
  const targetAngle = Math.atan2(dy, dx);
  const diff = normalizeAngle(targetAngle - enemy.angle);
  enemy.angle += Math.max(-1.8 * dt, Math.min(1.8 * dt, diff));

  if (dist > 2.5) {
    moveEntity(enemy, 1.65 * dt);
  } else {
    enemy.strafeTimer -= dt;
    if (enemy.strafeTimer <= 0) {
      enemy.strafeDir *= -1;
      enemy.strafeTimer = 0.8 + Math.random() * 0.5;
    }
    const strafeAngle = enemy.angle + Math.PI / 2;
    const sx = enemy.x + Math.cos(strafeAngle) * enemy.strafeDir * 1.1 * dt;
    const sy = enemy.y + Math.sin(strafeAngle) * enemy.strafeDir * 1.1 * dt;
    if (!isWall(sx, sy)) {
      enemy.x = sx;
      enemy.y = sy;
    }
  }

  if (dist < 8 && Math.abs(diff) < 0.2 && canSee(enemy, player)) {
    tryShoot(enemy, player);
  }
}

function updateGameState() {
  hpPlayerEl.textContent = String(state.player.hp);
  hpEnemyEl.textContent = String(state.enemy.hp);

  if (state.player.hp <= 0 && running) {
    running = false;
    messageEl.textContent = "You were eliminated. Press restart to try again.";
    restartBtn.classList.remove("hidden");
  } else if (state.enemy.hp <= 0 && running) {
    running = false;
    messageEl.textContent = "Victory! You defeated the computer opponent.";
    restartBtn.classList.remove("hidden");
  }
}

function drawBackground() {
  const w = canvas.width;
  const h = canvas.height;
  ctx.fillStyle = "#2f4a7c";
  ctx.fillRect(0, 0, w, h / 2);
  ctx.fillStyle = "#3a3330";
  ctx.fillRect(0, h / 2, w, h / 2);
}

function draw3DView() {
  const w = canvas.width;
  const h = canvas.height;
  drawBackground();

  for (let x = 0; x < w; x++) {
    const ratio = x / w;
    const angle = state.player.angle - FOV / 2 + ratio * FOV;
    const ray = castRay(state.player.x, state.player.y, angle);
    const correctedDist = ray.dist * Math.cos(angle - state.player.angle);
    const wallHeight = Math.min(h, (h * 0.95) / Math.max(0.001, correctedDist));
    const shade = Math.max(30, 230 - correctedDist * 28);
    ctx.fillStyle = `rgb(${shade * 0.55}, ${shade * 0.7}, ${shade})`;
    ctx.fillRect(x, (h - wallHeight) / 2, 1, wallHeight);
  }

  drawEnemySprite();
  drawCrosshair();
}

function drawEnemySprite() {
  const p = state.player;
  const e = state.enemy;
  if (e.hp <= 0) return;

  const dx = e.x - p.x;
  const dy = e.y - p.y;
  const dist = Math.hypot(dx, dy);
  const angleToEnemy = Math.atan2(dy, dx);
  const rel = normalizeAngle(angleToEnemy - p.angle);
  if (Math.abs(rel) > FOV / 2) return;

  const wallRay = castRay(p.x, p.y, angleToEnemy);
  if (wallRay.dist < dist - 0.15) return;

  const size = (canvas.height * 0.9) / Math.max(0.8, dist);
  const x = ((rel + FOV / 2) / FOV) * canvas.width;
  const y = canvas.height / 2;

  ctx.fillStyle = "#d94a48";
  ctx.fillRect(x - size / 4, y - size / 2, size / 2, size);
  ctx.fillStyle = "#f4cdce";
  ctx.fillRect(x - size / 8, y - size / 2 - size / 5, size / 4, size / 5);
}

function drawCrosshair() {
  const cx = canvas.width / 2;
  const cy = canvas.height / 2;
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 12, cy);
  ctx.lineTo(cx + 12, cy);
  ctx.moveTo(cx, cy - 12);
  ctx.lineTo(cx, cy + 12);
  ctx.stroke();
}

function gameLoop(now) {
  const dt = Math.min(0.05, (now - previousTime) / 1000);
  previousTime = now;

  if (running) {
    updatePlayer(dt);
    updateEnemy(dt);
    if (keys.Space) {
      tryShoot(state.player, state.enemy);
    }
    updateGameState();
  }

  draw3DView();
  requestAnimationFrame(gameLoop);
}

function resetGame() {
  state.player.x = 1.5;
  state.player.y = 1.5;
  state.player.angle = 0;
  state.player.hp = 100;
  state.player.cooldown = 0;

  state.enemy.x = 10.5;
  state.enemy.y = 7.5;
  state.enemy.angle = Math.PI;
  state.enemy.hp = 100;
  state.enemy.cooldown = 0;
  state.enemy.strafeDir = 1;
  state.enemy.strafeTimer = 0;

  running = true;
  messageEl.textContent = "Defeat the computer opponent.";
  restartBtn.classList.add("hidden");
  updateGameState();
}

function controlKey(event) {
  if (event.code in keys) return event.code;
  if (event.keyCode === 32) return "Space";
  if (event.key === " " || event.key === "Space" || event.key === "Spacebar") return "Space";
  return null;
}

window.addEventListener("keydown", (event) => {
  const key = controlKey(event);
  if (key) {
    keys[key] = true;
    if (key === "Space" && running) {
      tryShoot(state.player, state.enemy);
    }
    event.preventDefault();
  }
}, true);

window.addEventListener("keyup", (event) => {
  const key = controlKey(event);
  if (key) {
    keys[key] = false;
    event.preventDefault();
  }
}, true);

restartBtn.addEventListener("click", resetGame);
updateGameState();
requestAnimationFrame(gameLoop);
