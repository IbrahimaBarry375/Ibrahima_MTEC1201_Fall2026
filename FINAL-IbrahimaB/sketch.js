//IBRAHIMA BARRY
// =========================================================
// SUPER AIR HOCKEY CHALLENGE 
// =========================================================
// - Official p5.js Reference (https://p5js.org/reference/):
//   Used simple p5.js functions including dist(), constrain(),
//   millis(), random(), rectMode(), ellipse(), keyPressed(),
//   and keyIsDown().
// - Basic circle collision bounce concept inspired by:
//   https://editor.p5js.org/caseya27/sketches/NdX2URPp8
//   https://editor.p5js.org/pricb175/sketches/tLWUqBp9P
// Over 90% of this code (table rails, air vents, bigger
// bumpers, sudden-death mode, Vs. CPU & 2-Player PvP toggle,
// PvP win/lose screens & home button, WASD and Arrow key
// movement, simple bounce math, pause toggle, 3-2-1 puck
// launch timer, arrays, loops, match timer, and UI screens)
// is written originally.
// =========================================================

let gameState = "START";
let gameMode = "CPU";

let isPaused = false;
let pauseStartTime = 0;

let launchCountdown = 0;
let lastLaunchTick = 0;
let launchDirection = 1;

let playerScore = 0;
let aiScore = 0;
let maxScore = 10;

let timeLeft = 60;
let lastSecond = 0;

let cpuMediumSpeed = 3.8;

// Circle orb power-ups ("BIG" or "SMLL")
let orbs = [];
let nextOrbTime = 0;
let playerBuffEnd = 0;
let playerFlashEnd = 0;
let aiBuffEnd = 0;
let aiFlashEnd = 0;

let puck = {
  x: 340,
  y: 246,
  vx: 4.5,
  vy: 3.2,
  radius: 16
};

let player = {
  x: 130,
  y: 246,
  radius: 34,
  speed: 5.5
};

let ai = {
  x: 550,
  y: 246,
  radius: 34,
  speed: 3.8
};

let rinkLeft = 16;
let rinkRight = 664;
let rinkTop = 48;
let rinkBottom = 444;

let centerLineDots = [64, 104, 144, 184, 224, 264, 304, 344, 384, 424];
let ventCols = [105, 183, 261, 340, 419, 497, 575];
let ventRows = [86, 146, 206, 266, 326, 386];

function setup() {
  createCanvas(680, 460);
  textAlign(CENTER, CENTER);
  ai.speed = cpuMediumSpeed;
}

function draw() {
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

function shiftTimersOnResume(pausedDuration) {
  lastSecond += pausedDuration;
  if (launchCountdown > 0) lastLaunchTick += pausedDuration;
  if (nextOrbTime > 0) nextOrbTime += pausedDuration;
  if (playerBuffEnd > 0) playerBuffEnd += pausedDuration;
  if (playerFlashEnd > 0) playerFlashEnd += pausedDuration;
  if (aiBuffEnd > 0) aiBuffEnd += pausedDuration;
  if (aiFlashEnd > 0) aiFlashEnd += pausedDuration;
}

function keyPressed() {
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

function drawStartScreen() {
  if (gameMode === "CPU") {
    background(0);

    fill(255);
    stroke(180);
    strokeWeight(2);
    rectMode(CENTER);
    rect(width - 65, 28, 96, 32, 8);

    noStroke();
    fill(0);
    textSize(16);
    text("PvP", width - 65, 28);

    fill(255);
    textSize(28);
    text("SUPER AIR HOCKEY CHALLENGE", width / 2, 95);

    fill(220, 30, 30);
    rectMode(CENTER);
    rect(width / 2, 295, 300, 62, 10);

    fill(255);
    textSize(18);
    text("Click here to start!", width / 2, 295);
  } else {
    background(255);

    fill(0);
    noStroke();
    rectMode(CENTER);
    rect(width - 65, 28, 96, 32, 8);

    fill(255);
    textSize(15);
    text("Vs. CPU", width - 65, 28);

    fill(0);
    textSize(28);
    text("SUPER AIR HOCKEY CHALLENGE", width / 2, 95);

    fill(0, 105, 255);
    textSize(18);
    text("Player 1 (Blue Striker): W A S D Keys", width / 2, 165);

    fill(220, 35, 35);
    text("Player 2 (Red Striker): Arrow Keys", width / 2, 200);

    fill(220, 30, 30);
    rectMode(CENTER);
    rect(width / 2, 295, 300, 62, 10);

    fill(255);
    textSize(18);
    text("Click here to start!", width / 2, 295);
  }
}

function playGame() {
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
    updateOrbs();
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

  drawOrbs();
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

function updateLaunchCountdown() {
  if (launchCountdown <= 0) {
    return;
  }

  if (millis() - lastLaunchTick >= 1000) {
    launchCountdown--;
    lastLaunchTick = millis();

    if (launchCountdown === 0) {
      puck.vx = 4.5 * launchDirection;
      puck.vy = random([-3.2, 3.2]);
      nextOrbTime = millis() + 7000;
    }
  }
}

function updateOrbs() {
  let now = millis();

  if (nextOrbTime > 0 && now >= nextOrbTime) {
    let kind = "SMLL";
    if (random(1) < 0.5) {
      kind = "BIG";
    }
    orbs.push({
      type: kind,
      x: random(rinkLeft + 70, rinkRight - 70),
      y: random(rinkTop + 60, rinkBottom - 60),
      r: 22,
      pulse: 0
    });
    nextOrbTime = now + 7000;
  }

  for (let i = orbs.length - 1; i >= 0; i--) {
    let o = orbs[i];
    o.pulse += 0.5;
    if (o.pulse > 12) o.pulse = 0;

    if (dist(player.x, player.y, o.x, o.y) < player.radius + o.r) {
      player.type = o.type;
      playerFlashEnd = now + 180;
      playerBuffEnd = now + 6180;
      orbs.splice(i, 1);
    } else if (dist(ai.x, ai.y, o.x, o.y) < ai.radius + o.r) {
      ai.type = o.type;
      aiFlashEnd = now + 180;
      aiBuffEnd = now + 6180;
      orbs.splice(i, 1);
    }
  }

  if (now >= playerBuffEnd) {
    player.radius = 34;
    player.type = "";
  } else if (now >= playerFlashEnd) {
    if (player.type === "BIG") {
      player.radius = 50;
    } else {
      player.radius = 22;
    }
  }

  if (now >= aiBuffEnd) {
    ai.radius = 34;
    ai.type = "";
  } else if (now >= aiFlashEnd) {
    if (ai.type === "BIG") {
      ai.radius = 50;
    } else {
      ai.radius = 22;
    }
  }
}

function drawOrbs() {
  for (let i = 0; i < orbs.length; i++) {
    let o = orbs[i];

    noFill();
    if (o.type === "BIG") {
      stroke(185, 70, 255);
    } else {
      stroke(255, 65, 65);
    }
    strokeWeight(2);
    ellipse(o.x, o.y, (o.r + o.pulse) * 2);

    if (o.type === "BIG") {
      fill(165, 45, 245);
      stroke(90, 15, 150);
    } else {
      fill(235, 35, 35);
      stroke(135, 10, 10);
    }
    strokeWeight(2);
    ellipse(o.x, o.y, o.r * 2);

    noStroke();
    fill(255);
    textSize(10);
    text(o.type, o.x, o.y + 1);
  }
}

function drawLaunchCountdownText() {
  let centerY = (rinkTop + rinkBottom) / 2;
  fill(25, 30, 38);
  noStroke();
  textSize(56);
  text(launchCountdown, width / 2, centerY - 48);
}

function drawTable() {
  let centerX = width / 2;
  let centerY = (rinkTop + rinkBottom) / 2;
  let goalTop = centerY - 68;
  let goalBottom = centerY + 68;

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
  arc(rinkLeft, centerY, 110, 136, -HALF_PI, HALF_PI);

  stroke(225, 45, 45);
  arc(rinkRight, centerY, 110, 136, HALF_PI, -HALF_PI);

  noStroke();
  fill(20);
  rect(rinkLeft - 5, goalTop, 10, goalBottom - goalTop, 4);
  rect(rinkRight - 5, goalTop, 10, goalBottom - goalTop, 4);

  fill(255);
  textSize(20);
  if (gameMode === "CPU") {
    text("You: " + playerScore, 140, 20);
    text("CPU: " + aiScore, 360, 20);
  } else {
    text("P1 (WASD): " + playerScore, 140, 20);
    text("P2 (Arrows): " + aiScore, 365, 20);
  }
}

function setTimerFillColor() {
  if (timeLeft <= 10) {
    fill(255, 60, 60);
  } else if (timeLeft <= 30) {
    fill(255, 215, 0);
  } else {
    fill(255);
  }
}

function drawTimerTextOnly() {
  setTimerFillColor();
  textSize(20);
  text("Time: " + timeLeft, width - 75, 20);
}

function updateTimer() {
  if (millis() - lastSecond >= 1000) {
    timeLeft--;
    lastSecond = millis();
  }

  drawTimerTextOnly();
}

function drawPauseOverlay() {
  let centerY = (rinkTop + rinkBottom) / 2;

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

function drawSuddenDeathBanner() {
  fill(255, 70, 70);
  textSize(18);
  text("SUDDEN DEATH - NEXT GOAL WINS!", width - 155, 20);
}

function movePlayerMouse() {
  let minX = rinkLeft + player.radius;
  let maxX = width / 2 - player.radius;
  let minY = rinkTop + player.radius;
  let maxY = rinkBottom - player.radius;

  player.x = constrain(mouseX, minX, maxX);
  player.y = constrain(mouseY, minY, maxY);
}

function movePlayerWASD() {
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

function movePlayer2Arrows() {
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

function isNearCorner(x, y, margin) {
  let nearSide = (x < rinkLeft + margin) || (x > rinkRight - margin);
  let nearTopOrBottom = (y < rinkTop + margin) || (y > rinkBottom - margin);
  return nearSide && nearTopOrBottom;
}

function moveAI() {
  let centerLineX = width / 2;
  let centerY = (rinkTop + rinkBottom) / 2;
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

function movePuck() {
  let centerY = (rinkTop + rinkBottom) / 2;
  let inGoal = puck.y > centerY - 68 && puck.y < centerY + 68;

  puck.x += puck.vx;
  puck.y += puck.vy;

  if (puck.y - puck.radius < rinkTop || puck.y + puck.radius > rinkBottom) {
    puck.y = constrain(puck.y, rinkTop + puck.radius, rinkBottom - puck.radius);
    puck.vy *= -1;
  }

  if (puck.x - puck.radius < rinkLeft) {
    if (inGoal) {
      aiScore++;
      handleGoalScored(1);
      return;
    }
    puck.x = rinkLeft + puck.radius;
    puck.vx *= -1;
  }

  if (puck.x + puck.radius > rinkRight) {
    if (inGoal) {
      playerScore++;
      handleGoalScored(-1);
      return;
    }
    puck.x = rinkRight - puck.radius;
    puck.vx *= -1;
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

  bounceOffBumper(player);
  bounceOffBumper(ai);
}

function bounceOffBumper(striker) {
  let d = dist(puck.x, puck.y, striker.x, striker.y);
  let minDist = puck.radius + striker.radius;

  if (d < minDist) {
    let dx = puck.x - striker.x;
    let dy = puck.y - striker.y;

    if (abs(dx) > abs(dy)) {
      if (dx < 0) {
        puck.x = striker.x - minDist - 1;
        puck.vx = -abs(puck.vx) * 1.1;
      } else {
        puck.x = striker.x + minDist + 1;
        puck.vx = abs(puck.vx) * 1.1;
      }
    } else {
      if (dy < 0) {
        puck.y = striker.y - minDist - 1;
        puck.vy = -abs(puck.vy) * 1.1;
      } else {
        puck.y = striker.y + minDist + 1;
        puck.vy = abs(puck.vy) * 1.1;
      }
    }

    puck.vx = constrain(puck.vx, -8, 8);
    puck.vy = constrain(puck.vy, -6, 6);
  }
}

function handleGoalScored(nextDir) {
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

function drawObjects() {
  fill(0, 195, 70);
  stroke(0, 110, 40);
  strokeWeight(3);
  ellipse(puck.x, puck.y, puck.radius * 2);

  noFill();
  stroke(140, 240, 170);
  strokeWeight(2);
  ellipse(puck.x, puck.y, puck.radius * 1.1);

  if (millis() < playerFlashEnd) {
    if (player.type === "BIG") {
      fill(185, 65, 255);
    } else {
      fill(255, 60, 60);
    }
  } else {
    fill(0, 105, 255);
  }
  stroke(0, 55, 150);
  strokeWeight(4);
  ellipse(player.x, player.y, player.radius * 2);

  fill(40, 140, 255);
  stroke(20, 75, 180);
  strokeWeight(2);
  ellipse(player.x, player.y, player.radius * 1.1);

  if (millis() < aiFlashEnd) {
    if (ai.type === "BIG") {
      fill(185, 65, 255);
    } else {
      fill(255, 60, 60);
    }
  } else {
    fill(235, 45, 45);
  }
  stroke(135, 15, 15);
  strokeWeight(4);
  ellipse(ai.x, ai.y, ai.radius * 2);

  fill(255, 90, 90);
  stroke(165, 25, 25);
  strokeWeight(2);
  ellipse(ai.x, ai.y, ai.radius * 1.1);
}

function resetPuck(direction) {
  puck.x = width / 2;
  puck.y = (rinkTop + rinkBottom) / 2;
  puck.vx = 0;
  puck.vy = 0;
  launchDirection = direction;
  launchCountdown = 3;
  lastLaunchTick = millis();
  orbs = [];
}

function checkGameEnd() {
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

function drawBackToHomeButton() {
  fill(150);
  noStroke();
  rectMode(CENTER);
  rect(width - 96, 28, 172, 32, 8);

  fill(255);
  textSize(13);
  text("Click here to go home", width - 96, 28);
}

function drawFinalScoreText(yPos) {
  fill(255);
  textSize(22);
  if (gameMode === "PVP") {
    text("Final Score - P1: " + playerScore + "  |  P2: " + aiScore, width / 2, yPos);
  } else {
    text("Final Score - You: " + playerScore + "  |  CPU: " + aiScore, width / 2, yPos);
  }
}

function drawWinScreen() {
  if (gameMode === "PVP") {
    background(0, 105, 255);
    drawBackToHomeButton();

    fill(255);
    textSize(34);
    text("PLAYER 1 WINS!!", width / 2, 125);
    drawFinalScoreText(175);

    fill(225, 45, 45);
    rectMode(CENTER);
    rect(width / 2, 255, 280, 60, 10);

    fill(255);
    textSize(18);
    text("Click here to play again", width / 2, 255);
  } else {
    background(30, 180, 70);
    drawBackToHomeButton();

    fill(255);
    textSize(32);
    text("CONGRATULATIONS! YOU WIN!!", width / 2, 120);
    drawFinalScoreText(170);

    fill(0, 100, 255);
    rectMode(CENTER);
    rect(width / 2, 250, 280, 60, 10);

    fill(255);
    textSize(18);
    text("Click here to play again!", width / 2, 250);
  }
}

function drawLoseScreen() {
  if (gameMode === "PVP") {
    background(225, 45, 45);
    drawBackToHomeButton();

    fill(255);
    textSize(34);
    text("PLAYER 2 WINS!!", width / 2, 125);
    drawFinalScoreText(175);

    fill(0, 105, 255);
    rectMode(CENTER);
    rect(width / 2, 255, 280, 60, 10);

    fill(255);
    textSize(18);
    text("Click here to play again", width / 2, 255);
  } else {
    background(210, 40, 40);
    drawBackToHomeButton();

    fill(255);
    textSize(34);
    text("GAME OVER! YOU LOSE!", width / 2, 120);
    drawFinalScoreText(170);

    fill(255, 140, 0);
    rectMode(CENTER);
    rect(width / 2, 250, 280, 60, 10);

    fill(255);
    textSize(18);
    text("Click here to start over!", width / 2, 250);
  }
}

function mousePressed() {
  window.focus();

  if (gameState === "START") {
    if (mouseX > width - 65 - 48 && mouseX < width - 65 + 48 &&
        mouseY > 28 - 16 && mouseY < 28 + 16) {
      if (gameMode === "CPU") {
        gameMode = "PVP";
      } else {
        gameMode = "CPU";
      }
      return;
    }

    if (mouseX > width / 2 - 150 && mouseX < width / 2 + 150 &&
        mouseY > 295 - 31 && mouseY < 295 + 31) {
      resetGame();
    }
  } else if (gameState === "WIN" || gameState === "LOSE") {
    if (mouseX > width - 96 - 86 && mouseX < width - 96 + 86 &&
        mouseY > 28 - 16 && mouseY < 28 + 16) {
      gameState = "START";
      isPaused = false;
      return;
    }

    let btnY = 250;
    if (gameMode === "PVP") {
      btnY = 255;
    }
    if (mouseX > width / 2 - 140 && mouseX < width / 2 + 140 &&
        mouseY > btnY - 30 && mouseY < btnY + 30) {
      resetGame();
    }
  }
}

function resetGame() {
  let centerY = (rinkTop + rinkBottom) / 2;
  isPaused = false;
  pauseStartTime = 0;
  playerScore = 0;
  aiScore = 0;
  timeLeft = 60;
  lastSecond = millis();

  player.x = 130;
  player.y = centerY;
  player.radius = 34;
  player.type = "";
  playerBuffEnd = 0;
  playerFlashEnd = 0;

  ai.x = 550;
  ai.y = centerY;
  ai.radius = 34;
  ai.type = "";
  aiBuffEnd = 0;
  aiFlashEnd = 0;

  orbs = [];
  nextOrbTime = 0;

  ai.speed = cpuMediumSpeed;
  resetPuck(1);
  gameState = "PLAY";
}