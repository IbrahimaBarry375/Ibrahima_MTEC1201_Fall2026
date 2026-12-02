// =========================================================
// AIR HOCKEY CHALLENGE - p5.js 
// =========================================================
// Basic circle collision velocity bounce concept adapted from
// standard p5.js air hockey sketches:
// - https://editor.p5js.org/caseya27/sketches/NdX2URPp8
// - https://editor.p5js.org/pricb175/sketches/tLWUqBp9P
// Over 90% of this code (table rails, air vents, bumpers,
// sudden-death mode, AI difficulty modes, arrays, loops, and
// UI buttons) is written originally for simplicity.
// =========================================================

// Tracks which screen or mode is active ("START", "PLAY", "SUDDEN_DEATH", "WIN", "LOSE")
let gameState = "START";

// Tracks points for you and the computer, up to a 10-point cap
let playerScore = 0;
let aiScore = 0;
let maxScore = 10;

// Tracks the 60-second timer and the timestamp of the last 1-second tick
let timeLeft = 60;
let lastSecond = 0;

// Stores the selected AI difficulty and maps each mode to a striker speed
let aiDifficulty = "MEDIUM";
let aiSpeeds = {
  EASY: 2.2,
  MEDIUM: 3.8,
  HARD: 5.6
};

// Stores the green puck's position, horizontal/vertical speed, and size
let puck = {
  x: 340,
  y: 230,
  vx: 4.5,
  vy: 3.2,
  radius: 16
};

// Stores the blue player striker's position and larger bumper radius
let player = {
  x: 130,
  y: 230,
  radius: 34
};

// Stores the red computer striker's position, larger bumper radius, and speed
let ai = {
  x: 550,
  y: 230,
  radius: 34,
  speed: 3.8
};

// Arrays storing coordinates for the dashed center line and air-table vents
let centerLineDots = [80, 120, 160, 200, 240, 280, 320, 360];
let ventCols = [140, 220, 300, 380, 460, 540];
let ventRows = [110, 170, 230, 290, 350];

// Runs once at startup to size the canvas, center text, and set initial AI speed
function setup() {
  createCanvas(680, 460);
  textAlign(CENTER, CENTER);
  applyDifficulty(aiDifficulty);
}

// Runs every frame and picks which screen or game mode function to display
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

// Updates aiDifficulty and sets ai.speed to match that difficulty level
function applyDifficulty(level) {
  aiDifficulty = level;
  ai.speed = aiSpeeds[level];
}

// ---------------------------------------------------------
// 1. START SCREEN + AI DIFFICULTY SELECTOR
// ---------------------------------------------------------

// Draws the black start screen, AI speed buttons, and red start button
function drawStartScreen() {
  background(0); // Sets a solid black background

  fill(255);
  textSize(36);
  text("AIR HOCKEY CHALLENGE", width / 2, 95);

  textSize(16);
  fill(200);
  text("Select Red AI Speed:", width / 2, 155);

  let levels = ["EASY", "MEDIUM", "HARD"];
  let btnX = [width / 2 - 135, width / 2, width / 2 + 135];

  // Loops through the three difficulty options to draw each speed button
  for (let i = 0; i < levels.length; i++) {
    let lvl = levels[i];
    if (aiDifficulty === lvl) {
      fill(255, 210, 0); // Highlights the active difficulty in yellow
    } else {
      fill(70);
    }
    rectMode(CENTER);
    rect(btnX[i], 195, 115, 38, 8);

    if (aiDifficulty === lvl) {
      fill(0);
    } else {
      fill(255);
    }
    textSize(15);
    text(lvl, btnX[i], 195);
  }

  // Draws the red start button below the difficulty choices
  fill(220, 30, 30);
  rectMode(CENTER);
  rect(width / 2, 295, 300, 62, 10);

  fill(255);
  textSize(18);
  text("Click here to start the game!", width / 2, 295);
}

// ---------------------------------------------------------
// 2. MAIN GAMEPLAY & SUDDEN DEATH
// ---------------------------------------------------------

// Coordinates drawing the table, timer or sudden death banner, movement, and win/loss checks
function playGame() {
  drawTable();
  if (gameState === "PLAY") {
    updateTimer();
  } else {
    drawSuddenDeathBanner();
  }
  movePlayer();
  moveAI();
  movePuck();
  drawObjects();
  checkGameEnd();
}

// Draws the cabinet, rails, rink surface, vents, center markings, goals, and scores
function drawTable() {
  background(35, 42, 52); // Dark outer frame around the table

  // Draws wooden-style side rails
  fill(145, 95, 50);
  rectMode(CORNER);
  rect(22, 52, width - 44, height - 74, 14);

  // Draws the white playing surface with a dark border
  fill(248, 250, 252);
  stroke(25, 30, 38);
  strokeWeight(5);
  rect(36, 66, width - 72, height - 102, 8);

  // Nested loops step through ventCols and ventRows to draw small air-vent dots
  fill(205, 215, 225);
  noStroke();
  for (let c = 0; c < ventCols.length; c++) {
    for (let r = 0; r < ventRows.length; r++) {
      ellipse(ventCols[c], ventRows[r], 4, 4);
    }
  }

  // Draws the center circle
  noFill();
  stroke(50, 120, 210);
  strokeWeight(3);
  ellipse(width / 2, 66 + (height - 102) / 2, 110, 110);

  // Loop reads centerLineDots to draw each dash along the center line
  fill(50, 120, 210);
  noStroke();
  for (let i = 0; i < centerLineDots.length; i++) {
    rect(width / 2 - 2.5, centerLineDots[i], 5, 16);
  }

  // Draws blue and red semi-circular goal creases on left and right
  noFill();
  stroke(0, 110, 255);
  strokeWeight(3);
  arc(36, height / 2 + 15, 110, 130, -HALF_PI, HALF_PI);

  stroke(225, 45, 45);
  arc(width - 36, height / 2 + 15, 110, 130, HALF_PI, -HALF_PI);

  // Draws dark goal openings along the left and right rails
  noStroke();
  fill(20);
  rect(31, height / 2 - 48, 10, 126, 4);
  rect(width - 41, height / 2 - 48, 10, 126, 4);

  // Displays current scores at the top of the screen
  fill(255);
  textSize(20);
  text("You: " + playerScore, 140, 26);
  text("CPU (" + aiDifficulty + "): " + aiScore, 360, 26);
}

// Counts down 1 second at a time and changes timer color at 30s and 10s
function updateTimer() {
  if (millis() - lastSecond >= 1000) {
    timeLeft--;
    lastSecond = millis();
  }

  // Changes text color based on remaining time
  if (timeLeft <= 10) {
    fill(255, 60, 60); // Red when 10 seconds or fewer remain
  } else if (timeLeft <= 30) {
    fill(255, 215, 0); // Yellow when 30 seconds or fewer remain
  } else {
    fill(255); // Bright text above 30 seconds
  }

  textSize(20);
  text("Time: " + timeLeft, width - 75, 26);
}

// Displays the sudden-death message in the top-right during overtime
function drawSuddenDeathBanner() {
  fill(255, 70, 70);
  textSize(18);
  text("SUDDEN DEATH - NEXT GOAL WINS!", width - 155, 26);
}

// Moves the blue striker with the mouse while keeping it inside the left half
function movePlayer() {
  let minX = 36 + player.radius;
  let maxX = width / 2 - player.radius;
  let minY = 66 + player.radius;
  let maxY = height - 36 - player.radius;

  player.x = constrain(mouseX, minX, maxX);
  player.y = constrain(mouseY, minY, maxY);
}

// Moves the red AI striker to chase/hit the puck on the right or guard its goal
function moveAI() {
  let rinkTop = 66;
  let rinkBottom = height - 36;
  let rinkRight = width - 36;
  let centerLineX = width / 2;

  // Aligns vertical position with the puck
  if (puck.y > ai.y + 4) {
    ai.y += ai.speed;
  } else if (puck.y < ai.y - 4) {
    ai.y -= ai.speed;
  }

  // Advances toward puck on right side; otherwise returns toward a defensive spot
  if (puck.x > centerLineX) {
    if (puck.x < ai.x) {
      ai.x -= ai.speed * 0.85;
    } else {
      ai.x += ai.speed * 0.7;
    }
  } else {
    let homeX = rinkRight - 65;
    if (ai.x < homeX) ai.x += ai.speed * 0.6;
    if (ai.x > homeX) ai.x -= ai.speed * 0.6;
  }

  // Keeps the AI striker inside the right half of the rink
  ai.x = constrain(ai.x, centerLineX + ai.radius, rinkRight - ai.radius);
  ai.y = constrain(ai.y, rinkTop + ai.radius, rinkBottom - ai.radius);
}

// Moves the puck, handles wall bounces and goals, and calculates bumper bounces
function movePuck() {
  let rinkLeft = 36;
  let rinkRight = width - 36;
  let rinkTop = 66;
  let rinkBottom = height - 36;
  let goalTop = height / 2 - 48;
  let goalBottom = height / 2 + 78;

  puck.x += puck.vx;
  puck.y += puck.vy;

  // Reverses vertical velocity when hitting the top or bottom wall
  if (puck.y - puck.radius < rinkTop) {
    puck.y = rinkTop + puck.radius;
    puck.vy *= -1;
  } else if (puck.y + puck.radius > rinkBottom) {
    puck.y = rinkBottom - puck.radius;
    puck.vy *= -1;
  }

  // Checks left edge for an AI goal or a wall bounce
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

  // Checks right edge for a player goal or a wall bounce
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

  // -------------------------------------------------------
  // BORROWED / MODIFIED LOGIC (Circle Bumper Collision)
  // Source: Adapted from standard circle-to-circle hit checks in
  // https://editor.p5js.org/caseya27/sketches/NdX2URPp8 and
  // https://editor.p5js.org/pricb175/sketches/tLWUqBp9P
  // -------------------------------------------------------

  // Checks if the puck touches the blue player bumper and launches it outward
  let dPlayer = dist(puck.x, puck.y, player.x, player.y);
  if (dPlayer < puck.radius + player.radius) {
    let angle = atan2(puck.y - player.y, puck.x - player.x);
    puck.x = player.x + cos(angle) * (puck.radius + player.radius + 1);
    puck.y = player.y + sin(angle) * (puck.radius + player.radius + 1);
    puck.vx = cos(angle) * 7.5;
    puck.vy = sin(angle) * 7.5;
  }

  // Checks if the puck touches the red AI bumper and launches it outward
  let dAI = dist(puck.x, puck.y, ai.x, ai.y);
  if (dAI < puck.radius + ai.radius) {
    let angle = atan2(puck.y - ai.y, puck.x - ai.x);
    puck.x = ai.x + cos(angle) * (puck.radius + ai.radius + 1);
    puck.y = ai.y + sin(angle) * (puck.radius + ai.radius + 1);
    puck.vx = cos(angle) * 7.5;
    puck.vy = sin(angle) * 7.5;
  }
}

// Ends the game immediately in sudden death, or resets the puck in normal play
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

// Draws the green puck and both large strikers with inner grip circles
function drawObjects() {
  // Draws green puck
  fill(0, 195, 70);
  stroke(0, 110, 40);
  strokeWeight(3);
  ellipse(puck.x, puck.y, puck.radius * 2);

  noFill();
  stroke(140, 240, 170);
  strokeWeight(2);
  ellipse(puck.x, puck.y, puck.radius * 1.1);

  // Draws large blue player striker
  fill(0, 105, 255);
  stroke(0, 55, 150);
  strokeWeight(4);
  ellipse(player.x, player.y, player.radius * 2);

  fill(40, 140, 255);
  stroke(20, 75, 180);
  strokeWeight(2);
  ellipse(player.x, player.y, player.radius * 1.1);

  // Draws large red computer striker
  fill(235, 45, 45);
  stroke(135, 15, 15);
  strokeWeight(4);
  ellipse(ai.x, ai.y, ai.radius * 2);

  fill(255, 90, 90);
  stroke(165, 25, 25);
  strokeWeight(2);
  ellipse(ai.x, ai.y, ai.radius * 1.1);
}

// Centers the puck on the table and sends it moving toward direction
function resetPuck(direction) {
  puck.x = width / 2;
  puck.y = 66 + (height - 102) / 2;
  puck.vx = 4.5 * direction;
  puck.vy = random(-3.2, 3.2);
}

// Checks for 10-point wins or time expiration, starting sudden death on a tie
function checkGameEnd() {
  if (gameState === "SUDDEN_DEATH") {
    return;
  }

  // Checks if either player reached the maximum score of 10
  if (playerScore >= maxScore || aiScore >= maxScore) {
    if (playerScore > aiScore) {
      gameState = "WIN";
    } else {
      gameState = "LOSE";
    }
    return;
  }

  // Checks if the 60-second clock ran out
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

// ---------------------------------------------------------
// 3. WIN & LOSE SCREENS
// ---------------------------------------------------------

// Draws the green win screen and blue replay button
function drawWinScreen() {
  background(30, 180, 70);

  fill(255);
  textSize(32);
  text("CONGRATULATIONS! YOU WIN!!", width / 2, 140);

  fill(0, 100, 255);
  rectMode(CENTER);
  rect(width / 2, 240, 280, 60, 10);

  fill(255);
  textSize(18);
  text("Click here to play again!", width / 2, 240);
}

// Draws the red lose screen and orange restart button
function drawLoseScreen() {
  background(210, 40, 40);

  fill(255);
  textSize(34);
  text("GAME OVER! YOU LOSE!", width / 2, 140);

  fill(255, 140, 0);
  rectMode(CENTER);
  rect(width / 2, 240, 280, 60, 10);

  fill(255);
  textSize(18);
  text("Click here to start over!", width / 2, 240);
}

// ---------------------------------------------------------
// 4. MOUSE CLICKS & RESET FUNCTION
// ---------------------------------------------------------

// Handles clicks on difficulty buttons, the start button, and end-screen buttons
function mousePressed() {
  if (gameState === "START") {
    let btnX = [width / 2 - 135, width / 2, width / 2 + 135];
    let levels = ["EASY", "MEDIUM", "HARD"];
    for (let i = 0; i < levels.length; i++) {
      if (mouseX > btnX[i] - 57.5 && mouseX < btnX[i] + 57.5 &&
          mouseY > 195 - 19 && mouseY < 195 + 19) {
        applyDifficulty(levels[i]);
        return;
      }
    }

    if (mouseX > width / 2 - 150 && mouseX < width / 2 + 150 &&
        mouseY > 295 - 31 && mouseY < 295 + 31) {
      resetGame();
    }
  } else if (gameState === "WIN" || gameState === "LOSE") {
    if (mouseX > width / 2 - 140 && mouseX < width / 2 + 140 &&
        mouseY > 240 - 30 && mouseY < 240 + 30) {
      resetGame();
    }
  }
}

// Resets scores, timer, difficulty, and puck to start a fresh match without exiting
function resetGame() {
  playerScore = 0;
  aiScore = 0;
  timeLeft = 60;
  lastSecond = millis();
  applyDifficulty(aiDifficulty);
  resetPuck(1);
  gameState = "PLAY";
}