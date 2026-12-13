const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const WORLD_WIDTH = 2600;
const GRAVITY = 0.8;

const keys = {
  left: false,
  right: false,
};

const player = {
  x: 80,
  y: 380,
  width: 38,
  height: 48,
  vx: 0,
  vy: 0,
  speed: 5.2,
  jumpPower: 15,
  grounded: false,
  facing: 1,
};

const platforms = [
  { x: 0, y: 470, width: 650, height: 70 },
  { x: 720, y: 470, width: 480, height: 70 },
  { x: 1260, y: 470, width: 500, height: 70 },
  { x: 1820, y: 470, width: 780, height: 70 },
  { x: 300, y: 355, width: 180, height: 24 },
  { x: 820, y: 350, width: 170, height: 24 },
  { x: 1080, y: 290, width: 190, height: 24 },
  { x: 1430, y: 360, width: 180, height: 24 },
  { x: 1740, y: 300, width: 160, height: 24 },
  { x: 2050, y: 380, width: 160, height: 24 },
];

const coins = [
  { x: 350, y: 310, collected: false },
  { x: 410, y: 310, collected: false },
  { x: 850, y: 305, collected: false },
  { x: 910, y: 305, collected: false },
  { x: 1120, y: 245, collected: false },
  { x: 1180, y: 245, collected: false },
  { x: 1470, y: 315, collected: false },
  { x: 1770, y: 255, collected: false },
  { x: 2090, y: 335, collected: false },
];

const enemies = [
  { x: 520, y: 422, width: 42, height: 48, minX: 470, maxX: 610, vx: 1.2 },
  { x: 920, y: 422, width: 42, height: 48, minX: 750, maxX: 1140, vx: -1.3 },
  { x: 1480, y: 422, width: 42, height: 48, minX: 1320, maxX: 1700, vx: 1.4 },
  { x: 2180, y: 422, width: 42, height: 48, minX: 1880, maxX: 2380, vx: -1.5 },
];

const goal = { x: 2480, y: 380, width: 50, height: 90 };

let cameraX = 0;
let score = 0;
let lives = 3;
let state = "playing";
let invincibleTimer = 0;

function rectsOverlap(a, b) {
  return a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y;
}

function jump() {
  if (player.grounded && state === "playing") {
    player.vy = -player.jumpPower;
    player.grounded = false;
  }
}

function resetPlayer() {
  player.x = 80;
  player.y = 380;
  player.vx = 0;
  player.vy = 0;
  cameraX = 0;
  invincibleTimer = 90;
}

function restartGame() {
  resetPlayer();
  score = 0;
  lives = 3;
  state = "playing";
  coins.forEach((coin) => {
    coin.collected = false;
  });
}

function update() {
  if (state !== "playing") return;

  if (keys.left) {
    player.vx = -player.speed;
    player.facing = -1;
  } else if (keys.right) {
    player.vx = player.speed;
    player.facing = 1;
  } else {
    player.vx *= 0.75;
  }

  player.x += player.vx;
  player.x = Math.max(0, Math.min(WORLD_WIDTH - player.width, player.x));

  player.vy += GRAVITY;
  player.y += player.vy;
  player.grounded = false;

  for (const platform of platforms) {
    if (
      player.vy >= 0 &&
      player.x + player.width > platform.x &&
      player.x < platform.x + platform.width &&
      player.y + player.height >= platform.y &&
      player.y + player.height - player.vy <= platform.y
    ) {
      player.y = platform.y - player.height;
      player.vy = 0;
      player.grounded = true;
    }
  }

  if (player.y > canvas.height + 150) {
    lives -= 1;
    if (lives <= 0) {
      state = "gameover";
    } else {
      resetPlayer();
    }
  }

  for (const coin of coins) {
    const coinBox = { x: coin.x - 12, y: coin.y - 12, width: 24, height: 24 };
    if (!coin.collected && rectsOverlap(player, coinBox)) {
      coin.collected = true;
      score += 100;
    }
  }

  for (const enemy of enemies) {
    enemy.x += enemy.vx;
    if (enemy.x <= enemy.minX || enemy.x + enemy.width >= enemy.maxX) {
      enemy.vx *= -1;
    }

    if (invincibleTimer > 0) {
      invincibleTimer -= 1;
      continue;
    }

    if (rectsOverlap(player, enemy)) {
      const stomped =
        player.vy > 0 &&
        player.y + player.height - enemy.y < 24;

      if (stomped) {
        enemy.x = enemy.minX;
        player.vy = -9;
        score += 200;
      } else {
        lives -= 1;
        if (lives <= 0) {
          state = "gameover";
        } else {
          resetPlayer();
        }
      }
    }
  }

  if (rectsOverlap(player, goal)) {
    state = "clear";
  }

  const targetCamera = player.x - canvas.width * 0.35;
  cameraX += (Math.max(0, Math.min(WORLD_WIDTH - canvas.width, targetCamera)) - cameraX) * 0.1;
}

function drawSky() {
  const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
  gradient.addColorStop(0, "#70c7ee");
  gradient.addColorStop(1, "#dff4ff");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "rgba(255, 255, 255, 0.75)";
  for (let i = 0; i < 7; i += 1) {
    const x = i * 360 - (cameraX * 0.25) % 360;
    ctx.beginPath();
    ctx.arc(x, 95 + (i % 2) * 45, 35, 0, Math.PI * 2);
    ctx.arc(x + 38, 95 + (i % 2) * 45, 48, 0, Math.PI * 2);
    ctx.arc(x + 82, 95 + (i % 2) * 45, 32, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawWorld() {
  ctx.save();
  ctx.translate(-cameraX, 0);

  for (const platform of platforms) {
    ctx.fillStyle = "#5d4037";
    ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
    ctx.fillStyle = "#55b94d";
    ctx.fillRect(platform.x, platform.y, platform.width, 12);
    ctx.fillStyle = "#78d66e";
    ctx.fillRect(platform.x, platform.y, platform.width, 5);
  }

  for (const coin of coins) {
    if (!coin.collected) {
      ctx.fillStyle = "#ffd43b";
      ctx.beginPath();
      ctx.arc(coin.x, coin.y, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#d89b00";
      ctx.lineWidth = 3;
      ctx.stroke();
    }
  }

  for (const enemy of enemies) {
    ctx.fillStyle = "#7b2cbf";
    ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);
    ctx.fillStyle = "#e0aaff";
    ctx.fillRect(enemy.x + 7, enemy.y + 10, 8, 8);
    ctx.fillRect(enemy.x + 27, enemy.y + 10, 8, 8);
    ctx.fillStyle = "#3c096c";
    ctx.fillRect(enemy.x + 10, enemy.y + 36, 22, 5);
  }

  ctx.fillStyle = "#ef476f";
  ctx.fillRect(goal.x, goal.y, goal.width, goal.height);
  ctx.fillStyle = "#ffd166";
  ctx.beginPath();
  ctx.moveTo(goal.x + goal.width, goal.y);
  ctx.lineTo(goal.x + goal.width + 70, goal.y + 20);
  ctx.lineTo(goal.x + goal.width, goal.y + 40);
  ctx.closePath();
  ctx.fill();

  if (invincibleTimer === 0 || Math.floor(invincibleTimer / 6) % 2 === 0) {
    ctx.fillStyle = "#2563eb";
    ctx.fillRect(player.x, player.y, player.width, player.height);
    ctx.fillStyle = "#93c5fd";
    ctx.fillRect(player.x + 6, player.y + 8, 26, 12);
    ctx.fillStyle = "#17213a";
    const eyeX = player.facing === 1 ? player.x + 25 : player.x + 9;
    ctx.fillRect(eyeX, player.y + 10, 5, 5);
  }

  ctx.restore();
}

function drawHud() {
  ctx.fillStyle = "rgba(23, 33, 58, 0.85)";
  ctx.fillRect(16, 16, 250, 52);
  ctx.fillStyle = "white";
  ctx.font = "700 20px system-ui";
  ctx.fillText(`スコア ${score}`, 32, 49);
  ctx.fillText(`ライフ ${"♥".repeat(lives)}`, 150, 49);
}

function drawOverlay(title, subtitle) {
  ctx.fillStyle = "rgba(23, 33, 58, 0.78)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "white";
  ctx.textAlign = "center";
  ctx.font = "800 64px system-ui";
  ctx.fillText(title, canvas.width / 2, 230);
  ctx.font = "700 24px system-ui";
  ctx.fillText(subtitle, canvas.width / 2, 285);
  ctx.textAlign = "left";
}

function draw() {
  drawSky();
  drawWorld();
  drawHud();

  if (state === "clear") {
    drawOverlay("クリア！", "Enterキーでリスタート");
  } else if (state === "gameover") {
    drawOverlay("ゲームオーバー", "Enterキーでリスタート");
  }
}

function gameLoop() {
  update();
  draw();
  requestAnimationFrame(gameLoop);
}

window.addEventListener("keydown", (event) => {
  if (["ArrowLeft", "a", "A"].includes(event.key)) keys.left = true;
  if (["ArrowRight", "d", "D"].includes(event.key)) keys.right = true;
  if (["ArrowUp", "w", "W", " "].includes(event.key)) {
    event.preventDefault();
    jump();
  }
  if (event.key === "Enter" && state !== "playing") restartGame();
});

window.addEventListener("keyup", (event) => {
  if (["ArrowLeft", "a", "A"].includes(event.key)) keys.left = false;
  if (["ArrowRight", "d", "D"].includes(event.key)) keys.right = false;
});

function bindHoldButton(id, direction) {
  const button = document.getElementById(id);
  button.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    button.setPointerCapture(event.pointerId);
    keys[direction] = true;
  });
  button.addEventListener("pointerup", () => {
    keys[direction] = false;
  });
  button.addEventListener("pointercancel", () => {
    keys[direction] = false;
  });
  button.addEventListener("lostpointercapture", () => {
    keys[direction] = false;
  });
}

bindHoldButton("leftButton", "left");
bindHoldButton("rightButton", "right");
document.getElementById("jumpButton").addEventListener("pointerdown", (event) => {
  event.preventDefault();
  jump();
});

gameLoop();
