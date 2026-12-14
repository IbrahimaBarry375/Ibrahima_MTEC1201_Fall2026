// =========================================================
// SUPER STAR AIR HOCKEY CHALLENGE (1v1 & 2-PLAYER PvP) - p5.js
// =========================================================
// ATTRIBUTION:
// - Official p5.js Reference (https://p5js.org/reference/):
//   Used simple p5.js functions including dist(), constrain(),
//   millis(), random(), rectMode(), ellipse(), keyPressed(),
//   and keyIsDown().
// - Basic circle collision bounce concept inspired by:
//   https://editor.p5js.org/caseya27/sketches/NdX2URPp8
//   https://editor.p5js.org/pricb175/sketches/tLWUqBp9P
// Over 90% of this code is written originally.
// =========================================================

let gameState = "START"; // Active screen state: START, PLAY, SUDDEN_DEATH, WIN, or LOSE
let gameMode = "CPU"; // Active mode: CPU (vs AI) or PVP (two local players)

let isPaused = false; // True while gameplay is paused with P
let pauseStartTime = 0; // millis() timestamp recorded when pause starts

let launchCountdown = 0; // Countdown value (3, 2, 1) before puck launches
let lastLaunchTick = 0; // millis() timestamp of the last 1-second countdown step
let launchDirection = 1; // Horizontal launch direction: 1 goes right, -1 goes left

let playerScore = 0; // Left/Blue striker score
let aiScore = 0; // Right/Red striker score
let maxScore = 10; // Goal cap that ends the match immediately

let timeLeft = 60; // Match clock in seconds
let lastSecond = 0; // millis() timestamp of the last 1-second match timer tick

let aiDifficulty = "MEDIUM"; // Selected CPU difficulty: EASY, MEDIUM, or HARD
let aiSpeeds = { // Striker speed per frame for each CPU difficulty
  EASY: 2.2,
  MEDIUM: 3.8,
  HARD: 5.6
};

// Power-up stars ("BIG" enlarges striker to 50px radius; "SMLL" shrinks to 22px radius)
let stars = []; // Active star objects currently on the rink
let nextStarTime = 0; // millis() timestamp when the next star spawns
let playerBuffEnd = 0; // millis() timestamp when Player 1 size buff ends
let playerFlashEnd = 0; // millis() timestamp when Player 1 pickup color flash ends
let aiBuffEnd = 0; // millis() timestamp when AI/Player 2 size buff ends
let aiFlashEnd = 0; // millis() timestamp when AI/Player 2 pickup color flash ends

// Shared dimensions for goal openings and striker size states
let goalHalfHeight = 68; // Half-height of left and right goal openings (136px total)
let normalStrikerRadius = 34; // Default striker radius when no buff is active
let bigStrikerRadius = 50; // Enlarged striker radius for BIG stars
let smallStrikerRadius = 22; // Shrunk striker radius for SMLL stars
let starSpawnInterval = 7000; // Time between star spawns in milliseconds (7 seconds)
let starFlashDuration = 180; // Pickup flash duration in milliseconds
let starBuffDuration = 6000; // Active size change duration in milliseconds (6 seconds)

let puck = { // Puck position, velocity, and size
  x: 340,
  y: 246,
  vx: 4.5,
  vy: 3.2,
  radius: 16
};

let player = { // Player 1 (Blue striker) state
  x: 130,
  y: 246,
  radius: 34,
  speed: 5.5,
  type: ""
};

let ai = { // Red striker (CPU or Player 2) state
  x: 550,
  y: 246,
  radius: 34,
  speed: 3.8,
  type: ""
};

let rinkLeft = 16; // Left inner wall x-coordinate
let rinkRight = 664; // Right inner wall x-coordinate
let rinkTop = 48; // Top inner wall y-coordinate
let rinkBottom = 444; // Bottom inner wall y-coordinate

let centerLineDots = [64, 104, 144, 184, 224, 264, 304, 344, 384, 424]; // Center dashed line y-positions
let ventCols = [105, 183, 261, 340, 419, 497, 575]; // Air vent grid x-positions
let ventRows = [86, 146, 206, 266, 326, 386]; // Air vent grid y-positions

function getRinkCenterY() { // Returns vertical midpoint of the playing surface
  return (rinkTop + rinkBottom) / 2;
}

function isPointInsideBox(px, py, cx, cy, halfW, halfH) { // Checks if (px, py) is inside a centered rectangle
  let insideX = px > cx - halfW && px < cx + halfW;
  let insideY = py > cy - halfH && py < cy + halfH;
  return insideX && insideY;
}

function setup() { // Initializes canvas, text alignment, and default AI speed
  createCanvas(680, 460);
  textAlign(CENTER, CENTER);
  applyDifficulty(aiDifficulty);
}

function draw() { // Routes each frame to the active game screen
  if (gameState === "START") {
    drawStartScreen();
  } else if (gameState === "PLAY" || gameState === "SUDDEN_DEATH") {
    playGame();
  } else if (gameState === "WIN") {
    drawWinScreen();
  } else if (gameState === "LOSE") {
    drawLoseScreen();
  }
}

function shiftTimersOnResume(pausedDuration) { // Advances active timers so pause time does not count down
  lastSecond += pausedDuration;
  if (launchCountdown > 0) lastLaunchTick += pausedDuration;
  if (nextStarTime > 0) nextStarTime += pausedDuration;
  if (playerBuffEnd > 0) playerBuffEnd += pausedDuration;
  if (playerFlashEnd > 0) playerFlashEnd += pausedDuration;
  if (aiBuffEnd > 0) aiBuffEnd += pausedDuration;
  if (aiFlashEnd > 0) aiFlashEnd += pausedDuration;
}

function keyPressed() { // Toggles pause with P and returns to home from pause with ESC
  if (gameState === "PLAY" || gameState === "SUDDEN_DEATH") {
    if (key === "p" || key === "P") {
      if (!isPaused) {
        isPaused = true;
        pauseStartTime = millis();
      } else {
        let pausedDuration = millis() - pauseStartTime;
        shiftTimersOnResume(pausedDuration);
        isPaused = false;
      }
    } else if (isPaused && (keyCode === ESCAPE || key === "Escape")) {
      isPaused = false;
      pauseStartTime = 0;
      launchCountdown = 0;
      gameState = "START";
    }
  }
}

function applyDifficulty(level) { // Applies selected CPU difficulty label and speed
  aiDifficulty = level;
  ai.speed = aiSpeeds[level];
}

function drawButton(cx, cy, w, h, radius, fillColor, strokeColor, strokeW, label, textColor, fontSize) { // Reusable rounded button helper
  rectMode(CENTER);
  fill(fillColor);
  if (strokeColor !== null && strokeW > 0) {
    stroke(strokeColor);
    strokeWeight(strokeW);
  } else {
    noStroke();
  }
  rect(cx, cy, w, h, radius);

  noStroke();
  fill(textColor);
  textSize(fontSize);
  text(label, cx, cy);
}

function drawStartScreen() { // Draws CPU or PvP start screen based on gameMode
  if (gameMode === "CPU") {
    background(0);
    drawButton(width - 65, 28, 96, 32, 8, color(255), color(180), 2, "PvP", color(0), 16);

    fill(255);
    noStroke();
    textSize(28);
    text("SUPER STAR AIR HOCKEY CHALLENGE", width / 2, 95);

    textSize(16);
    fill(200);
    text("Select Red AI Speed:", width / 2, 155);

    let levels = ["EASY", "MEDIUM", "HARD"];
    let btnX = [width / 2 - 135, width / 2, width / 2 + 135];

    for (let i = 0; i < levels.length; i++) {
      let lvl = levels[i];
      let bgCol = color(70);
      let fgCol = color(255);
      if (aiDifficulty === lvl) {
        bgCol = color(255, 210, 0);
        fgCol = color(0);
      }
      drawButton(btnX[i], 195, 115, 38, 8, bgCol, null, 0, lvl, fgCol, 15);
    }

    drawButton(width / 2, 295, 300, 62, 10, color(220, 30, 30), null, 0, "Click here to start the game!", color(255), 18);
  } else {
    background(255);
    drawButton(width - 65, 28, 96, 32, 8, color(0), null, 0, "Vs. CPU", color(255), 15);

    fill(0);
    noStroke();
    textSize(28);
    text("SUPER STAR AIR HOCKEY CHALLENGE", width / 2, 95);

    fill(0, 105, 255);
    textSize(18);
    text("Player 1 (Blue Striker): W A S D Keys", width / 2, 165);

    fill(220, 35, 35);
    text("Player 2 (Red Striker): Arrow Keys", width / 2, 200);

    drawButton(width / 2, 295, 300, 62, 10, color(220, 30, 30), null, 0, "Click here to start the game!", color(255), 18);
  }
}

function playGame() { // Runs one frame of active gameplay or sudden death
  drawTable();

  if (gameState === "PLAY") {
    if (!isPaused) {
      updateTimer();
    } else {
      drawTimerTextOnly();
    }
  } else {
    drawSuddenDeathBanner();
  }

  if (!isPaused) {
    updateLaunchCountdown();
    updateStars();
    if (gameMode === "CPU") {
      movePlayerMouse();
      moveAI();
    } else {
      movePlayerWASD();
      movePlayer2Arrows();
    }
    if (launchCountdown === 0) {
      movePuck();
    }
  }

  drawStars();
  drawObjects();

  if (launchCountdown > 0 && !isPaused) {
    drawLaunchCountdownText();
  }

  if (!isPaused) {
    checkGameEnd();
  } else {
    drawPauseOverlay();
  }
}

function updateLaunchCountdown() { // Counts down 3-2-1 each second and launches the puck
  if (launchCountdown <= 0) {
    return;
  }

  if (millis() - lastLaunchTick >= 1000) {
    launchCountdown--;
    lastLaunchTick = millis();

    if (launchCountdown === 0) {
      puck.vx = 4.5 * launchDirection;
      puck.vy = random([-3.2, 3.2]);
      nextStarTime = millis() + starSpawnInterval;
    }
  }
}

function updateStrikerSize(striker, now, buffEnd, flashEnd) { // Updates striker radius across flash, buff, and normal states
  if (now >= buffEnd) {
    striker.radius = normalStrikerRadius;
    striker.type = "";
  } else if (now >= flashEnd) {
    if (striker.type === "BIG") {
      striker.radius = bigStrikerRadius;
    } else {
      striker.radius = smallStrikerRadius;
    }
  }
}

function updateStars() { // Spawns BIG/SMLL stars, checks pickups, and updates striker sizes
  let now = millis();

  if (nextStarTime > 0 && now >= nextStarTime) {
    let kind = "SMLL";
    if (random(1) < 0.5) {
      kind = "BIG";
    }
    stars.push({
      type: kind,
      x: random(rinkLeft + 70, rinkRight - 70),
      y: random(rinkTop + 60, rinkBottom - 60),
      r: 22,
      pulse: 0
    });
    nextStarTime = now + starSpawnInterval;
  }

  for (let i = stars.length - 1; i >= 0; i--) {
    let s = stars[i];
    s.pulse += 0.5;
    if (s.pulse > 12) s.pulse = 0;

    if (dist(player.x, player.y, s.x, s.y) < player.radius + s.r) {
      player.type = s.type;
      playerFlashEnd = now + starFlashDuration;
      playerBuffEnd = now + starFlashDuration + starBuffDuration;
      stars.splice(i, 1);
    } else if (dist(ai.x, ai.y, s.x, s.y) < ai.radius + s.r) {
      ai.type = s.type;
      aiFlashEnd = now + starFlashDuration;
      aiBuffEnd = now + starFlashDuration + starBuffDuration;
      stars.splice(i, 1);
    }
  }

  updateStrikerSize(player, now, playerBuffEnd, playerFlashEnd);
  updateStrikerSize(ai, now, aiBuffEnd, aiFlashEnd);
}

function drawFivePointStar(x, y) { // Draws a 5-point star centered at (x, y)
  beginShape();
  vertex(x, y - 24);
  vertex(x + 7, y - 8);
  vertex(x + 23, y - 8);
  vertex(x + 10, y + 3);
  vertex(x + 15, y + 21);
  vertex(x, y + 10);
  vertex(x - 15, y + 21);
  vertex(x - 10, y + 3);
  vertex(x - 23, y - 8);
  vertex(x - 7, y - 8);
  endShape(CLOSE);
}

function drawStars() { // Draws active stars, pulsing rings, and labels
  for (let i = 0; i < stars.length; i++) {
    let s = stars[i];
    let pulseColor = color(255, 65, 65);
    let fillColor = color(235, 35, 35);
    let outlineColor = color(135, 10, 10);

    if (s.type === "BIG") {
      pulseColor = color(185, 70, 255);
      fillColor = color(165, 45, 245);
      outlineColor = color(90, 15, 150);
    }

    noFill();
    stroke(pulseColor);
    strokeWeight(2);
    ellipse(s.x, s.y, (s.r + s.pulse) * 2);

    fill(fillColor);
    stroke(outlineColor);
    strokeWeight(2);
    drawFivePointStar(s.x, s.y);

    noStroke();
    fill(255);
    textSize(10);
    text(s.type, s.x, s.y + 1);
  }
}

function drawLaunchCountdownText() { // Draws countdown digit above center ice
  let centerY = getRinkCenterY();
  fill(25, 30, 38);
  noStroke();
  textSize(56);
  text(launchCountdown, width / 2, centerY - 48);
}

function drawTable() { // Draws the air hockey table, rink markings, goals, and scores
  let centerX = width / 2;
  let centerY = getRinkCenterY();
  let goalTop = centerY - goalHalfHeight;
  let goalBottom = centerY + goalHalfHeight;

  background(35, 42, 52);

  fill(145, 95, 50);
  rectMode(CORNER);
  rect(6, 38, width - 12, height - 44, 14);

  fill(248, 250, 252);
  stroke(25, 30, 38);
  strokeWeight(5);
  rect(rinkLeft, rinkTop, rinkRight - rinkLeft, rinkBottom - rinkTop, 8);

  fill(205, 215, 225);
  noStroke();
  for (let c = 0; c < ventCols.length; c++) {
    for (let r = 0; r < ventRows.length; r++) {
      ellipse(ventCols[c], ventRows[r], 4, 4);
    }
  }

  noFill();
  stroke(50, 120, 210);
  strokeWeight(3);
  ellipse(centerX, centerY, 114, 114);

  fill(50, 120, 210);
  noStroke();
  for (let i = 0; i < centerLineDots.length; i++) {
    rect(centerX - 2.5, centerLineDots[i], 5, 16);
  }

  noFill();
  stroke(0, 110, 255);
  strokeWeight(3);
  arc(rinkLeft, centerY, 110, goalHalfHeight * 2, -HALF_PI, HALF_PI);

  stroke(225, 45, 45);
  arc(rinkRight, centerY, 110, goalHalfHeight * 2, HALF_PI, -HALF_PI);

  noStroke();
  fill(20);
  rect(rinkLeft - 5, goalTop, 10, goalBottom - goalTop, 4);
  rect(rinkRight - 5, goalTop, 10, goalBottom - goalTop, 4);

  fill(255);
  textSize(20);
  if (gameMode === "CPU") {
    text("You: " + playerScore, 140, 20);
    text("CPU (" + aiDifficulty + "): " + aiScore, 360, 20);
  } else {
    text("P1 (WASD): " + playerScore, 140, 20);
    text("P2 (Arrows): " + aiScore, 365, 20);
  }
}

function setTimerFillColor() { // Colors match clock white, yellow at 30s, and red at 10s
  if (timeLeft <= 10) {
    fill(255, 60, 60);
  } else if (timeLeft <= 30) {
    fill(255, 215, 0);
  } else {
    fill(255);
  }
}

function drawTimerTextOnly() { // Draws remaining seconds in top-right corner
  setTimerFillColor();
  textSize(20);
  text("Time: " + timeLeft, width - 75, 20);
}

function updateTimer() { // Decrements match timer once per second and draws it
  if (millis() - lastSecond >= 1000) {
    timeLeft--;
    lastSecond = millis();
  }

  drawTimerTextOnly();
}

function drawPauseOverlay() { // Draws translucent pause overlay and controls
  let centerY = getRinkCenterY();

  fill(0, 0, 0, 140);
  noStroke();
  rectMode(CORNER);
  rect(rinkLeft, rinkTop, rinkRight - rinkLeft, rinkBottom - rinkTop, 8);

  fill(255);
  textSize(34);
  text("PAUSED", width / 2, centerY - 24);

  textSize(17);
  text("Press P to resume", width / 2, centerY + 14);
  text("Press ESC to go back to home", width / 2, centerY + 42);
}

function drawSuddenDeathBanner() { // Draws sudden-death status text at top right
  fill(255, 70, 70);
  textSize(18);
  text("SUDDEN DEATH - NEXT GOAL WINS!", width - 155, 20);
}

function movePlayerMouse() { // Moves Blue striker with mouse inside left rink half
  let minX = rinkLeft + player.radius;
  let maxX = width / 2 - player.radius;
  let minY = rinkTop + player.radius;
  let maxY = rinkBottom - player.radius;

  player.x = constrain(mouseX, minX, maxX);
  player.y = constrain(mouseY, minY, maxY);
}

function movePlayerWASD() { // Moves Blue striker smoothly with WASD keys inside left rink half
  let minX = rinkLeft + player.radius;
  let maxX = width / 2 - player.radius;
  let minY = rinkTop + player.radius;
  let maxY = rinkBottom - player.radius;

  if (keyIsDown(87) || keyIsDown("w") || keyIsDown("W")) {
    player.y -= player.speed;
  }
  if (keyIsDown(83) || keyIsDown("s") || keyIsDown("S")) {
    player.y += player.speed;
  }
  if (keyIsDown(65) || keyIsDown("a") || keyIsDown("A")) {
    player.x -= player.speed;
  }
  if (keyIsDown(68) || keyIsDown("d") || keyIsDown("D")) {
    player.x += player.speed;
  }

  player.x = constrain(player.x, minX, maxX);
  player.y = constrain(player.y, minY, maxY);
}

function movePlayer2Arrows() { // Moves Red striker smoothly with Arrow keys inside right rink half
  let minX = width / 2 + ai.radius;
  let maxX = rinkRight - ai.radius;
  let minY = rinkTop + ai.radius;
  let maxY = rinkBottom - ai.radius;
  let p2Speed = 5.5;

  if (keyIsDown(UP_ARROW)) {
    ai.y -= p2Speed;
  }
  if (keyIsDown(DOWN_ARROW)) {
    ai.y += p2Speed;
  }
  if (keyIsDown(LEFT_ARROW)) {
    ai.x -= p2Speed;
  }
  if (keyIsDown(RIGHT_ARROW)) {
    ai.x += p2Speed;
  }

  ai.x = constrain(ai.x, minX, maxX);
  ai.y = constrain(ai.y, minY, maxY);
}

function isNearCorner(x, y, margin) { // Checks whether (x, y) is near both a side wall and a top/bottom wall
  let nearSide = (x < rinkLeft + margin) || (x > rinkRight - margin);
  let nearTopOrBottom = (y < rinkTop + margin) || (y > rinkBottom - margin);
  return nearSide && nearTopOrBottom;
}

function moveAI() { // Moves Red AI striker toward puck or defensive guard spot while avoiding corners
  let centerLineX = width / 2;
  let centerY = getRinkCenterY();
  let railZone = 32;

  let aiInCorner = isNearCorner(ai.x, ai.y, ai.radius + 20);
  let puckNearRail = (puck.y < rinkTop + railZone) || (puck.y > rinkBottom - railZone);
  let puckInCorner = isNearCorner(puck.x, puck.y, puck.radius + 34);

  if (aiInCorner) {
    let safeX = centerLineX + 125;
    if (ai.x < safeX - 8) {
      ai.x += ai.speed;
    } else if (ai.x > safeX + 8) {
      ai.x -= ai.speed;
    }
    if (ai.y < centerY - 8) {
      ai.y += ai.speed;
    } else if (ai.y > centerY + 8) {
      ai.y -= ai.speed;
    }
  } else if (puckInCorner || puckNearRail) {
    let guardX = rinkRight - 85;
    if (ai.x < guardX - 8) {
      ai.x += ai.speed * 0.7;
    } else if (ai.x > guardX + 8) {
      ai.x -= ai.speed * 0.7;
    }

    if (centerY > ai.y + 10) {
      ai.y += ai.speed * 0.75;
    } else if (centerY < ai.y - 10) {
      ai.y -= ai.speed * 0.75;
    }
  } else {
    if (puck.y > ai.y + 10) {
      ai.y += ai.speed;
    } else if (puck.y < ai.y - 10) {
      ai.y -= ai.speed;
    }

    if (puck.x > centerLineX) {
      if (puck.x < ai.x - 10) {
        ai.x -= ai.speed * 0.85;
      } else if (puck.x > ai.x + 10) {
        ai.x += ai.speed * 0.7;
      }
    } else {
      let homeX = rinkRight - 80;
      if (ai.x < homeX - 10) {
        ai.x += ai.speed * 0.6;
      } else if (ai.x > homeX + 10) {
        ai.x -= ai.speed * 0.6;
      }
    }
  }

  ai.x = constrain(ai.x, centerLineX + ai.radius, rinkRight - ai.radius);
  ai.y = constrain(ai.y, rinkTop + ai.radius + 16, rinkBottom - ai.radius - 16);
}

function movePuck() { // Moves puck, bounces walls and strikers, and scores goals
  let centerY = getRinkCenterY();
  let goalTop = centerY - goalHalfHeight;
  let goalBottom = centerY + goalHalfHeight;

  puck.x += puck.vx;
  puck.y += puck.vy;

  if (puck.y - puck.radius < rinkTop) {
    puck.y = rinkTop + puck.radius;
    puck.vy *= -1;
  } else if (puck.y + puck.radius > rinkBottom) {
    puck.y = rinkBottom - puck.radius;
    puck.vy *= -1;
  }

  if (puck.x - puck.radius < rinkLeft) {
    if (puck.y > goalTop && puck.y < goalBottom) {
      aiScore++;
      handleGoalScored(1);
      return;
    } else {
      puck.x = rinkLeft + puck.radius;
      puck.vx *= -1;
    }
  }

  if (puck.x + puck.radius > rinkRight) {
    if (puck.y > goalTop && puck.y < goalBottom) {
      playerScore++;
      handleGoalScored(-1);
      return;
    } else {
      puck.x = rinkRight - puck.radius;
      puck.vx *= -1;
    }
  }

  if (puck.vx >= 0 && puck.vx < 2.2) {
    puck.vx = 2.2;
  } else if (puck.vx < 0 && puck.vx > -2.2) {
    puck.vx = -2.2;
  }

  if (puck.vy >= 0 && puck.vy < 1.8) {
    puck.vy = 1.8;
  } else if (puck.vy < 0 && puck.vy > -1.8) {
    puck.vy = -1.8;
  }

  bounceOffBumper(player.x, player.y, player.radius);
  bounceOffBumper(ai.x, ai.y, ai.radius);
}

// -------------------------------------------------------
// BORROWED / MODIFIED LOGIC (Simple Collision Bounce)
// Source: https://p5js.org/reference/ (dist) and
// https://editor.p5js.org/caseya27/sketches/NdX2URPp8
// -------------------------------------------------------
function bounceOffBumper(bx, by, bRadius) { // Separates puck from striker and bounces along center vector
  let d = dist(puck.x, puck.y, bx, by);
  if (d < puck.radius + bRadius) {
    let diffX = puck.x - bx;
    let diffY = puck.y - by;
    if (d === 0) d = 1;
    puck.x = bx + (diffX / d) * (puck.radius + bRadius + 1);
    puck.y = by + (diffY / d) * (puck.radius + bRadius + 1);
    puck.vx = (diffX / d) * 7.5;
    puck.vy = (diffY / d) * 7.5;
  }
}

function handleGoalScored(nextDir) { // Ends sudden death on a goal or resets the puck for next round
  if (gameState === "SUDDEN_DEATH") {
    if (playerScore > aiScore) {
      gameState = "WIN";
    } else {
      gameState = "LOSE";
    }
    return;
  }
  resetPuck(nextDir);
}

function drawStriker(striker, now, flashEnd, mainFill, mainStroke, capFill, capStroke) { // Draws a striker with pickup flash and inner cap
  let activeFill = mainFill;
  if (now < flashEnd) {
    if (striker.type === "BIG") {
      activeFill = color(185, 65, 255);
    } else {
      activeFill = color(255, 60, 60);
    }
  }

  fill(activeFill);
  stroke(mainStroke);
  strokeWeight(4);
  ellipse(striker.x, striker.y, striker.radius * 2);

  fill(capFill);
  stroke(capStroke);
  strokeWeight(2);
  ellipse(striker.x, striker.y, striker.radius * 1.1);
}

function drawObjects() { // Draws the green puck and both strikers
  let now = millis();

  fill(0, 195, 70);
  stroke(0, 110, 40);
  strokeWeight(3);
  ellipse(puck.x, puck.y, puck.radius * 2);

  noFill();
  stroke(140, 240, 170);
  strokeWeight(2);
  ellipse(puck.x, puck.y, puck.radius * 1.1);

  drawStriker(
    player,
    now,
    playerFlashEnd,
    color(0, 105, 255),
    color(0, 55, 150),
    color(40, 140, 255),
    color(20, 75, 180)
  );

  drawStriker(
    ai,
    now,
    aiFlashEnd,
    color(235, 45, 45),
    color(135, 15, 15),
    color(255, 90, 90),
    color(165, 25, 25)
  );
}

function resetPuck(direction) { // Centers puck, clears active stars, and starts 3-2-1 countdown
  puck.x = width / 2;
  puck.y = getRinkCenterY();
  puck.vx = 0;
  puck.vy = 0;
  launchDirection = direction;
  launchCountdown = 3;
  lastLaunchTick = millis();
  stars = [];
}

function checkGameEnd() { // Checks 10-point cap and 0s match timer (entering sudden death on ties)
  if (gameState === "SUDDEN_DEATH") {
    return;
  }

  if (playerScore >= maxScore || aiScore >= maxScore) {
    if (playerScore > aiScore) {
      gameState = "WIN";
    } else {
      gameState = "LOSE";
    }
    return;
  }

  if (timeLeft <= 0) {
    timeLeft = 0;
    if (playerScore === aiScore) {
      gameState = "SUDDEN_DEATH";
      resetPuck(random([-1, 1]));
    } else if (playerScore > aiScore) {
      gameState = "WIN";
    } else {
      gameState = "LOSE";
    }
  }
}

function drawBackToHomeButton() { // Draws top-right home button on win and lose screens
  drawButton(width - 96, 28, 172, 32, 8, color(150), null, 0, "Click here to go home", color(255), 13);
}

function drawFinalScoreText(yPos) { // Draws final score summary at yPos
  fill(255);
  noStroke();
  textSize(22);
  if (gameMode === "PVP") {
    text("Final Score - P1: " + playerScore + "  |  P2: " + aiScore, width / 2, yPos);
  } else {
    text("Final Score - You: " + playerScore + "  |  CPU: " + aiScore, width / 2, yPos);
  }
}

function drawWinScreen() { // Draws win screen for PvP or CPU mode
  if (gameMode === "PVP") {
    background(0, 105, 255);
    drawBackToHomeButton();

    fill(255);
    textSize(34);
    text("PLAYER 1 WINS!!", width / 2, 125);
    drawFinalScoreText(175);

    drawButton(width / 2, 255, 280, 60, 10, color(225, 45, 45), null, 0, "Click here to play again", color(255), 18);
  } else {
    background(30, 180, 70);
    drawBackToHomeButton();

    fill(255);
    textSize(32);
    text("CONGRATULATIONS! YOU WIN!!", width / 2, 120);
    drawFinalScoreText(170);

    drawButton(width / 2, 250, 280, 60, 10, color(0, 100, 255), null, 0, "Click here to play again!", color(255), 18);
  }
}

function drawLoseScreen() { // Draws lose screen for PvP or CPU mode
  if (gameMode === "PVP") {
    background(225, 45, 45);
    drawBackToHomeButton();

    fill(255);
    textSize(34);
    text("PLAYER 2 WINS!!", width / 2, 125);
    drawFinalScoreText(175);

    drawButton(width / 2, 255, 280, 60, 10, color(0, 105, 255), null, 0, "Click here to play again", color(255), 18);
  } else {
    background(210, 40, 40);
    drawBackToHomeButton();

    fill(255);
    textSize(34);
    text("GAME OVER! YOU LOSE!", width / 2, 120);
    drawFinalScoreText(170);

    drawButton(width / 2, 250, 280, 60, 10, color(255, 140, 0), null, 0, "Click here to start over!", color(255), 18);
  }
}

function mousePressed() { // Handles clicks on start and end screen buttons
  window.focus();

  if (gameState === "START") {
    if (isPointInsideBox(mouseX, mouseY, width - 65, 28, 48, 16)) {
      if (gameMode === "CPU") {
        gameMode = "PVP";
      } else {
        gameMode = "CPU";
      }
      return;
    }

    if (gameMode === "CPU") {
      let btnX = [width / 2 - 135, width / 2, width / 2 + 135];
      let levels = ["EASY", "MEDIUM", "HARD"];
      for (let i = 0; i < levels.length; i++) {
        if (isPointInsideBox(mouseX, mouseY, btnX[i], 195, 57.5, 19)) {
          applyDifficulty(levels[i]);
          return;
        }
      }
    }

    if (isPointInsideBox(mouseX, mouseY, width / 2, 295, 150, 31)) {
      resetGame();
    }
  } else if (gameState === "WIN" || gameState === "LOSE") {
    if (isPointInsideBox(mouseX, mouseY, width - 96, 28, 86, 16)) {
      gameState = "START";
      isPaused = false;
      return;
    }

    let btnY = 250;
    if (gameMode === "PVP") {
      btnY = 255;
    }
    if (isPointInsideBox(mouseX, mouseY, width / 2, btnY, 140, 30)) {
      resetGame();
    }
  }
}

function resetStrikerState(striker, startX, startY) { // Resets position, size, and power-up timers for a striker
  striker.x = startX;
  striker.y = startY;
  striker.radius = normalStrikerRadius;
  striker.type = "";
}

function resetGame() { // Resets scores, clock, strikers, buffs, stars, and puck for a new match
  let centerY = getRinkCenterY();
  isPaused = false;
  pauseStartTime = 0;
  playerScore = 0;
  aiScore = 0;
  timeLeft = 60;
  lastSecond = millis();

  resetStrikerState(player, 130, centerY);
  playerBuffEnd = 0;
  playerFlashEnd = 0;

  resetStrikerState(ai, 550, centerY);
  aiBuffEnd = 0;
  aiFlashEnd = 0;

  stars = [];
  nextStarTime = 0;

  applyDifficulty(aiDifficulty);
  resetPuck(1);
  gameState = "PLAY";
}