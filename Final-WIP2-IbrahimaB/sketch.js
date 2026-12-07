// =========================================================
// AIR HOCKEY CHALLENGE: 4-PLAYER FREE-FOR-ALL - p5.js
// =========================================================
// ATTRIBUTION:
// - Official p5.js Reference (https://p5js.org/reference/):
//   Used standard p5.js functions including dist(), constrain(),
//   atan2(), cos(), sin(), millis(), rectMode(), and ellipse().
// - Basic circle collision velocity bounce concept inspired by:
//   https://editor.p5js.org/caseya27/sketches/NdX2URPp8
//   https://editor.p5js.org/pricb175/sketches/tLWUqBp9P
// Over 90% of this code (4-goal square rink, 4-player scoring,
// difficulty selector for all 3 CPUs, corner-free AI & puck
// physics, arrays, loops, timer, and UI screens) is written
// originally for simplicity.
// =========================================================

// Game states: "START", "PLAY", "WIN", "LOSE"
let gameState = "START";

// 4-Player Scores (Index 0 = Blue You, 1 = Red CPU, 2 = Yellow CPU, 3 = Green CPU)
let scores = [0, 0, 0, 0];
let maxScore = 10;

// Timer variables (60-second countdown)
let timeLeft = 60;
let lastSecond = 0;

// Difficulty setting applied to ALL 3 CPUs
let cpuDifficulty = "MEDIUM";
let cpuSpeeds = {
  EASY: 2.3,
  MEDIUM: 3.8,
  HARD: 5.4
};

// Square rink boundaries
let rinkLeft = 110;
let rinkRight = 570;
let rinkTop = 70;
let rinkBottom = 530;
let goalSize = 140; // Width/height of each of the 4 goals

// Puck object
let puck = {
  x: 340,
  y: 300,
  vx: 4,
  vy: 3,
  radius: 15
};

// Player Striker (Blue - Bottom Goal)
let player = {
  x: 340,
  y: 470,
  radius: 28
};

// ARRAY of the 3 CPU Strikers (Red = Top, Yellow = Left, Green = Right)
let cpus = [
  { name: "Red",    x: 340, y: 130, radius: 28, speed: 3.8, side: "TOP",   r: 235, g: 45,  b: 45  },
  { name: "Yellow", x: 170, y: 300, radius: 28, speed: 3.8, side: "LEFT",  r: 245, g: 205, b: 20  },
  { name: "Green",  x: 510, y: 300, radius: 28, speed: 3.8, side: "RIGHT", r: 30,  g: 195, b: 75  }
];

// ARRAY of coordinates for the square air-table vent grid
let ventCoords = [180, 240, 300, 360, 420, 500];

// Runs once at startup to build the canvas and set initial CPU speeds
function setup() {
  createCanvas(680, 580);
  textAlign(CENTER, CENTER);
  applyDifficulty(cpuDifficulty);
}

// Runs every frame and switches between Start, Play, Win, and Lose screens
function draw() {
  if (gameState === "START") {
    drawStartScreen();
  } else if (gameState === "PLAY") {
    playGame();
  } else if (gameState === "WIN") {
    drawWinScreen();
  } else if (gameState === "LOSE") {
    drawLoseScreen();
  }
}

// Sets the chosen difficulty speed for all 3 CPU strikers using a for loop
function applyDifficulty(level) {
  cpuDifficulty = level;
  for (let i = 0; i < cpus.length; i++) {
    cpus[i].speed = cpuSpeeds[level];
  }
}

// ---------------------------------------------------------
// 1. START SCREEN
// ---------------------------------------------------------
function drawStartScreen() {
  background(0); // Black screen

  fill(255);
  textSize(32);
  text("AIR HOCKEY CHALLENGE", width / 2, 110);

  fill(180);
  textSize(18);
  text("4-PLAYER SQUARE RINK MODE", width / 2, 150);

  // Difficulty selector for all 3 CPUs
  textSize(16);
  fill(220);
  text("Select Speed for All 3 CPUs (Red, Yellow, Green):", width / 2, 215);

  let levels = ["EASY", "MEDIUM", "HARD"];
  let btnX = [width / 2 - 135, width / 2, width / 2 + 135];

  for (let i = 0; i < levels.length; i++) {
    let lvl = levels[i];
    if (cpuDifficulty === lvl) {
      fill(255, 210, 0);
    } else {
      fill(70);
    }
    rectMode(CENTER);
    rect(btnX[i], 260, 115, 40, 8);

    if (cpuDifficulty === lvl) {
      fill(0);
    } else {
      fill(255);
    }
    textSize(15);
    text(lvl, btnX[i], 260);
  }

  // Red Start Button
  fill(220, 30, 30);
  rectMode(CENTER);
  rect(width / 2, 365, 300, 62, 10);

  fill(255);
  textSize(18);
  text("Click here to start the game!", width / 2, 365);
}

// ---------------------------------------------------------
// 2. MAIN GAMEPLAY
// ---------------------------------------------------------
function playGame() {
  drawSquareRink();
  updateTimer();
  movePlayer();
  moveCPUs();
  movePuck();
  drawObjects();
  checkGameOver();
}

function drawSquareRink() {
  background(30, 36, 46); // Dark cabinet background

  let rinkW = rinkRight - rinkLeft;
  let rinkH = rinkBottom - rinkTop;
  let centerX = (rinkLeft + rinkRight) / 2;
  let centerY = (rinkTop + rinkBottom) / 2;

  // Outer wood/metal frame around the square table
  fill(145, 95, 50);
  rectMode(CORNER);
  rect(rinkLeft - 14, rinkTop - 14, rinkW + 28, rinkH + 28, 14);

  // White square playing surface
  fill(248, 250, 252);
  stroke(25, 30, 38);
  strokeWeight(5);
  rect(rinkLeft, rinkTop, rinkW, rinkH, 8);

  // NESTED FOR LOOPS + ARRAY: Draws air-table airflow vent dots
  fill(205, 215, 225);
  noStroke();
  for (let i = 0; i < ventCoords.length; i++) {
    for (let j = 0; j < ventCoords.length; j++) {
      let vx = map(ventCoords[i], 180, 500, rinkLeft + 55, rinkRight - 55);
      let vy = map(ventCoords[j], 180, 500, rinkTop + 55, rinkBottom - 55);
      ellipse(vx, vy, 4, 4);
    }
  }

  // Center circle and cross lines
  noFill();
  stroke(170, 195, 220);
  strokeWeight(3);
  ellipse(centerX, centerY, 120, 120);
  line(rinkLeft + 10, centerY, rinkRight - 10, centerY);
  line(centerX, rinkTop + 10, centerX, rinkBottom - 10);

  // FOUR GOALS (One on each side of the square)
  noStroke();
  fill(0, 105, 255);
  rect(centerX - goalSize / 2, rinkBottom - 4, goalSize, 10, 4);

  fill(235, 45, 45);
  rect(centerX - goalSize / 2, rinkTop - 6, goalSize, 10, 4);

  fill(245, 205, 20);
  rect(rinkLeft - 6, centerY - goalSize / 2, 10, goalSize, 4);

  fill(30, 195, 75);
  rect(rinkRight - 4, centerY - goalSize / 2, 10, goalSize, 4);

  // Scoreboard along the top
  fill(255);
  textSize(17);
  text("Blue (You): " + scores[0], 115, 25);
  text("Red: " + scores[1], 255, 25);
  text("Yellow: " + scores[2], 370, 25);
  text("Green: " + scores[3], 490, 25);
}

function updateTimer() {
  if (millis() - lastSecond >= 1000) {
    timeLeft--;
    lastSecond = millis();
  }

  if (timeLeft <= 10) {
    fill(255, 60, 60);
  } else if (timeLeft <= 30) {
    fill(255, 215, 0);
  } else {
    fill(255);
  }

  textSize(18);
  text("Time: " + timeLeft, width - 65, 25);
}

// Moves your Blue striker with the mouse inside the bottom zone
function movePlayer() {
  let centerY = (rinkTop + rinkBottom) / 2;
  player.x = constrain(mouseX, rinkLeft + player.radius, rinkRight - player.radius);
  player.y = constrain(mouseY, centerY + 20, rinkBottom - player.radius);
}

// Helper: returns true if a point (x, y) is in any of the 4 square corners
function isNearCorner(x, y, margin) {
  let nearLeft = x < rinkLeft + margin;
  let nearRight = x > rinkRight - margin;
  let nearTop = y < rinkTop + margin;
  let nearBottom = y > rinkBottom - margin;
  return (nearLeft || nearRight) && (nearTop || nearBottom);
}

// FOR LOOP moves all 3 CPU strikers and prevents corner camping/chasing
function moveCPUs() {
  let centerX = (rinkLeft + rinkRight) / 2;
  let centerY = (rinkTop + rinkBottom) / 2;
  let puckInCorner = isNearCorner(puck.x, puck.y, puck.radius + 55);

  for (let i = 0; i < cpus.length; i++) {
    let cpu = cpus[i];
    let cpuInCorner = isNearCorner(cpu.x, cpu.y, cpu.radius + 26);

    if (cpuInCorner) {
      // Immediately pull out of any corner toward the center
      let angleToCenter = atan2(centerY - cpu.y, centerX - cpu.x);
      cpu.x += cos(angleToCenter) * cpu.speed;
      cpu.y += sin(angleToCenter) * cpu.speed;
    } else if (cpu.side === "TOP") {
      // If puck sits in a corner, Red CPU guards its goal lane instead of chasing into corners
      let aimX = puckInCorner ? centerX : constrain(puck.x, centerX - 110, centerX + 110);
      if (aimX > cpu.x + 5) cpu.x += cpu.speed * 0.85;
      if (aimX < cpu.x - 5) cpu.x -= cpu.speed * 0.85;

      let targetY = rinkTop + 58;
      if (!puckInCorner && puck.y < centerY - 25) {
        targetY = min(puck.y, centerY - 50);
      }
      if (cpu.y < targetY - 4) cpu.y += cpu.speed * 0.7;
      if (cpu.y > targetY + 4) cpu.y -= cpu.speed * 0.7;

      cpu.x = constrain(cpu.x, rinkLeft + cpu.radius + 45, rinkRight - cpu.radius - 45);
      cpu.y = constrain(cpu.y, rinkTop + cpu.radius + 14, centerY - 35);

    } else if (cpu.side === "LEFT") {
      let aimY = puckInCorner ? centerY : constrain(puck.y, centerY - 110, centerY + 110);
      if (aimY > cpu.y + 5) cpu.y += cpu.speed * 0.85;
      if (aimY < cpu.y - 5) cpu.y -= cpu.speed * 0.85;

      let targetX = rinkLeft + 58;
      if (!puckInCorner && puck.x < centerX - 25) {
        targetX = min(puck.x, centerX - 50);
      }
      if (cpu.x < targetX - 4) cpu.x += cpu.speed * 0.7;
      if (cpu.x > targetX + 4) cpu.x -= cpu.speed * 0.7;

      cpu.x = constrain(cpu.x, rinkLeft + cpu.radius + 14, centerX - 35);
      cpu.y = constrain(cpu.y, rinkTop + cpu.radius + 45, rinkBottom - cpu.radius - 45);

    } else if (cpu.side === "RIGHT") {
      let aimY = puckInCorner ? centerY : constrain(puck.y, centerY - 110, centerY + 110);
      if (aimY > cpu.y + 5) cpu.y += cpu.speed * 0.85;
      if (aimY < cpu.y - 5) cpu.y -= cpu.speed * 0.85;

      let targetX = rinkRight - 58;
      if (!puckInCorner && puck.x > centerX + 25) {
        targetX = max(puck.x, centerX + 50);
      }
      if (cpu.x < targetX - 4) cpu.x += cpu.speed * 0.7;
      if (cpu.x > targetX + 4) cpu.x -= cpu.speed * 0.7;

      cpu.x = constrain(cpu.x, centerX + 35, rinkRight - cpu.radius - 14);
      cpu.y = constrain(cpu.y, rinkTop + cpu.radius + 45, rinkBottom - cpu.radius - 45);
    }
  }
}

// Moves the puck, kicks it out of corners toward the center, and checks all 4 goals
function movePuck() {
  let centerX = (rinkLeft + rinkRight) / 2;
  let centerY = (rinkTop + rinkBottom) / 2;

  puck.x += puck.vx;
  puck.y += puck.vy;

  // If the puck enters a corner, angle its velocity inward toward the rink center
  if (isNearCorner(puck.x, puck.y, puck.radius + 16)) {
    let toCenter = atan2(centerY - puck.y, centerX - puck.x);
    puck.vx = cos(toCenter) * 5.2;
    puck.vy = sin(toCenter) * 5.2;
  }

  if (abs(puck.vx) < 2.4) {
    puck.vx = puck.vx >= 0 ? 2.6 : -2.6;
  }
  if (abs(puck.vy) < 2.0) {
    puck.vy = puck.vy >= 0 ? 2.4 : -2.4;
  }

  // TOP EDGE (Red CPU's Goal)
  if (puck.y - puck.radius < rinkTop) {
    if (puck.x > centerX - goalSize / 2 && puck.x < centerX + goalSize / 2) {
      scores[0]++;
      scores[2]++;
      scores[3]++;
      resetPuck();
      return;
    } else {
      puck.y = rinkTop + puck.radius;
      puck.vy = abs(puck.vy);
    }
  }

  // BOTTOM EDGE (Blue Player's Goal)
  if (puck.y + puck.radius > rinkBottom) {
    if (puck.x > centerX - goalSize / 2 && puck.x < centerX + goalSize / 2) {
      scores[1]++;
      scores[2]++;
      scores[3]++;
      resetPuck();
      return;
    } else {
      puck.y = rinkBottom - puck.radius;
      puck.vy = -abs(puck.vy);
    }
  }

  // LEFT EDGE (Yellow CPU's Goal)
  if (puck.x - puck.radius < rinkLeft) {
    if (puck.y > centerY - goalSize / 2 && puck.y < centerY + goalSize / 2) {
      scores[0]++;
      scores[1]++;
      scores[3]++;
      resetPuck();
      return;
    } else {
      puck.x = rinkLeft + puck.radius;
      puck.vx = abs(puck.vx);
    }
  }

  // RIGHT EDGE (Green CPU's Goal)
  if (puck.x + puck.radius > rinkRight) {
    if (puck.y > centerY - goalSize / 2 && puck.y < centerY + goalSize / 2) {
      scores[0]++;
      scores[1]++;
      scores[2]++;
      resetPuck();
      return;
    } else {
      puck.x = rinkRight - puck.radius;
      puck.vx = -abs(puck.vx);
    }
  }

  // Bounce off Blue Player Striker
  bounceOffStriker(player.x, player.y, player.radius);

  // FOR LOOP: Bounce off all 3 CPU Strikers
  for (let i = 0; i < cpus.length; i++) {
    bounceOffStriker(cpus[i].x, cpus[i].y, cpus[i].radius);
  }
}

// -------------------------------------------------------
// BORROWED / MODIFIED LOGIC (Circle Collision Bounce)
// Source: https://p5js.org/reference/ (dist, atan2, cos, sin)
// and https://editor.p5js.org/caseya27/sketches/NdX2URPp8
// -------------------------------------------------------
function bounceOffStriker(sx, sy, sRadius) {
  let d = dist(puck.x, puck.y, sx, sy);
  if (d < puck.radius + sRadius) {
    let angle = atan2(puck.y - sy, puck.x - sx);
    puck.x = sx + cos(angle) * (puck.radius + sRadius + 1);
    puck.y = sy + sin(angle) * (puck.radius + sRadius + 1);
    puck.vx = cos(angle) * 7.2;
    puck.vy = sin(angle) * 7.2;
  }
}

// Draws the puck, your Blue striker, and all 3 CPU strikers
function drawObjects() {
  fill(45, 55, 70);
  stroke(15, 20, 28);
  strokeWeight(3);
  ellipse(puck.x, puck.y, puck.radius * 2);

  fill(0, 105, 255);
  stroke(0, 55, 150);
  strokeWeight(4);
  ellipse(player.x, player.y, player.radius * 2);

  for (let i = 0; i < cpus.length; i++) {
    let cpu = cpus[i];
    fill(cpu.r, cpu.g, cpu.b);
    stroke(40);
    strokeWeight(4);
    ellipse(cpu.x, cpu.y, cpu.radius * 2);
  }
}

// Places the puck back in the center of the square rink with a clean diagonal angle
function resetPuck() {
  puck.x = (rinkLeft + rinkRight) / 2;
  puck.y = (rinkTop + rinkBottom) / 2;
  let dirX = random([-1, 1]);
  let dirY = random([-1, 1]);
  puck.vx = dirX * random(3.5, 4.8);
  puck.vy = dirY * random(2.8, 4.2);
}

// Checks if the timer hit 0 or someone reached 10 points, then picks the winner
function checkGameOver() {
  let highestScore = max(scores);

  if (timeLeft <= 0 || highestScore >= maxScore) {
    if (scores[0] > scores[1] && scores[0] > scores[2] && scores[0] > scores[3]) {
      gameState = "WIN";
    } else {
      gameState = "LOSE";
    }
  }
}

// ---------------------------------------------------------
// 3. WIN & LOSE SCREENS
// ---------------------------------------------------------
function drawWinScreen() {
  background(30, 180, 70);

  fill(255);
  textSize(32);
  text("CONGRATULATIONS! YOU WIN!!", width / 2, 180);

  textSize(20);
  text("Final Scores - You: " + scores[0] + " | Red: " + scores[1] +
       " | Yellow: " + scores[2] + " | Green: " + scores[3], width / 2, 235);

  fill(0, 100, 255);
  rectMode(CENTER);
  rect(width / 2, 320, 280, 60, 10);

  fill(255);
  textSize(18);
  text("Click here to play again!", width / 2, 320);
}

function drawLoseScreen() {
  background(210, 40, 40);

  fill(255);
  textSize(34);
  text("GAME OVER! YOU LOSE!", width / 2, 180);

  textSize(20);
  text("Final Scores - You: " + scores[0] + " | Red: " + scores[1] +
       " | Yellow: " + scores[2] + " | Green: " + scores[3], width / 2, 235);

  fill(255, 140, 0);
  rectMode(CENTER);
  rect(width / 2, 320, 280, 60, 10);

  fill(255);
  textSize(18);
  text("Click here to start over!", width / 2, 320);
}

// ---------------------------------------------------------
// 4. MOUSE CLICKS & RESET FUNCTION
// ---------------------------------------------------------
function mousePressed() {
  if (gameState === "START") {
    let levels = ["EASY", "MEDIUM", "HARD"];
    let btnX = [width / 2 - 135, width / 2, width / 2 + 135];

    for (let i = 0; i < levels.length; i++) {
      if (mouseX > btnX[i] - 57.5 && mouseX < btnX[i] + 57.5 &&
          mouseY > 260 - 20 && mouseY < 260 + 20) {
        applyDifficulty(levels[i]);
        return;
      }
    }

    if (mouseX > width / 2 - 150 && mouseX < width / 2 + 150 &&
        mouseY > 365 - 31 && mouseY < 365 + 31) {
      resetGame();
    }
  } else if (gameState === "WIN" || gameState === "LOSE") {
    if (mouseX > width / 2 - 140 && mouseX < width / 2 + 140 &&
        mouseY > 320 - 30 && mouseY < 320 + 30) {
      resetGame();
    }
  }
}

// Function to reset all 4 scores, timer, positions, and puck without exiting
function resetGame() {
  scores = [0, 0, 0, 0];
  timeLeft = 60;
  lastSecond = millis();
  applyDifficulty(cpuDifficulty);

  player.x = 340;
  player.y = 470;
  cpus[0].x = 340; cpus[0].y = 130;
  cpus[1].x = 170; cpus[1].y = 300;
  cpus[2].x = 510; cpus[2].y = 300;

  resetPuck();
  gameState = "PLAY";
}