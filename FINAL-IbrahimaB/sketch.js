
// SUPER STAR AIR HOCKEY CHALLENGE 
// =========================================================
// - Basic circle collision bounce concept inspired by:
//   https://editor.p5js.org/caseya27/sketches/NdX2URPp8.
//   https://editor.p5js.org/pricb175/sketches/tLWUqBp9P
// Over 90% of this code (table rails, air vents, bigger
// Lists original mechanics including sudden death, PvP toggle, and AI speeds.
// bumpers, sudden-death mode, Vs. CPU & 2-Player PvP toggle,
// Lists original UI screens, home button, controls, and ratio bounce math.
// PvP win/lose screens & home button, WASD and Arrow key
// Lists original pause toggle, 3-2-1 launch countdown, arrays, and loops.
// movement, simple ratio bounce math, pause toggle, 3-2-1
// Lists original match timer and UI screens.
// puck launch timer, arrays, loops, match timer, and UI
// Confirms that over 90% of the code is original.

// =========================================================

// Lists all valid gameState values.
// Current screen/mode: "START", "PLAY", "SUDDEN_DEATH", "WIN", or "LOSE"
// Declares gameState and starts on "START" to show the home menu first.
let gameState = "START";

// Explains the two modes ("CPU" and "PVP").
// Game mode: "CPU" (1 Player vs CPU) or "PVP" (2 Players: WASD vs Arrows)
// Declares gameMode and defaults to "CPU" mode.
let gameMode = "CPU";

// Explains the four WASD boolean flags.
// Simple true/false flags for W, A, S, D keys
// True while W is held down; moves Blue striker up in PvP mode.
let moveUpW = false;
// True while S is held down; moves Blue striker down in PvP mode.
let moveDownS = false;
// True while A is held down; moves Blue striker left in PvP mode.
let moveLeftA = false;
// True while D is held down; moves Blue striker right in PvP mode.
let moveRightD = false;

// Explains the T and L key flags for firing cyan ice orbs in PvP mode.
// Simple true/false flags for PvP ice orb keys: T for Player 1, L for Player 2
// True while T is held down; triggers Player 1's cyan orb when holding ICE in PvP.
let fireTKey = false;
// True while L is held down; triggers Player 2's cyan orb when holding ICE in PvP.
let fireLKey = false;

// Explains pause state variables.
// Pause state (true = paused during gameplay, false = running)
// True when gameplay is paused; freezes movement, physics, and timers.
let isPaused = false;
// Records millis() when pause starts so timers shift accurately on resume.
let pauseStartTime = 0;

// Explains the 3-2-1 puck launch countdown variables.
// 3-2-1 pre-launch countdown before the puck moves after a reset
// Stores remaining launch countdown seconds (3, 2, 1, or 0).
let launchCountdown = 0;
// Records millis() at the last 1-second launch countdown tick.
let lastLaunchTick = 0;
// Sets horizontal puck launch direction after countdown (1 = right, -1 = left).
let launchDirection = 1;

// Explains score variables and point cap.
// Scores & point cap
// Blue Striker (Player 1) score; starts at 0.
let playerScore = 0; // Blue Striker (Player 1)
// Red Striker (CPU or Player 2) score; starts at 0.
let aiScore = 0;     // Red Striker (CPU or Player 2)
// Winning score limit (10 points).
let maxScore = 10;

// Explains the 60-second match countdown variables.
// Timer variables (60-second countdown)
// Remaining match seconds; starts at 60.
let timeLeft = 60;
// Records millis() when timeLeft last decreased by 1 second.
let lastSecond = 0;

// Explains CPU difficulty choices.
// AI difficulty: "EASY", "MEDIUM", or "HARD"
// Holds selected AI difficulty level, starting at "MEDIUM".
let aiDifficulty = "MEDIUM";
// Maps each difficulty name to a CPU striker speed in pixels/frame.
let aiSpeeds = {
  // Slow CPU speed (2.2 px/frame) for EASY.
  EASY: 2.2,
  // Balanced CPU speed (3.8 px/frame) for MEDIUM.
  MEDIUM: 3.8,
  // Fast CPU speed (5.6 px/frame) for HARD.
  HARD: 5.6
// Closes aiSpeeds.
};

// Explains power-up star state variables.
// Power-up variables ("BIG" purple star, "SMLL" red star, "ICE" cyan star)
// Object tracking whether a star is currently on the rink, its type, position, and wave ring size.
let powerUp = {
  // True when a star power-up is visible and collectible on the rink.
  active: false,
  // Active star type: "BIG" (purple), "SMLL" (red), or "ICE" (cyan).
  type: "BIG", // "BIG", "SMLL", or "ICE"
  // Star horizontal center position.
  x: 340,
  // Star vertical center position.
  y: 246,
  // Star pickup radius in pixels.
  radius: 22,
  // Current radius of the expanding wave pulse ring around the star.
  waveRadius: 22
// Closes powerUp.
};
// Timestamp (millis()) when the next star power-up should spawn.
let nextPowerUpTime = 0;
// Delay (7000 ms = 7 seconds) between star power-ups after one is collected.
let powerUpSpawnDelay = 7000; // New star every 7 seconds

// Explains striker size, effect duration, flash duration, freeze duration, and CPU auto-fire delay.
// Size effect timers & flash timers for Blue (player) and Red (ai) strikers
// Normal striker radius (34px).
let baseStrikerRadius = 34;
// Enlarged striker radius (50px) during BIG power-up.
let bigStrikerRadius = 50;
// Shrunk striker radius (22px) during SMLL power-up.
let smallStrikerRadius = 22;
// Duration (6000 ms = 6 seconds) for BIG and SMLL size effects.
let effectDuration = 6000; // 6 seconds for BIG / SMLL
// Brief flash duration (180 ms) right when picking up a BIG or SMLL star.
let flashDuration = 180;   // Short color flash before size changes
// Freeze duration (7000 ms = 7 seconds) when hit by a cyan ice orb.
let freezeDuration = 7000; // 7 seconds freeze when hit by cyan orb
// Delay (3000 ms = 3 seconds) before CPU automatically fires its cyan ice orb in CPU mode.
let aiAutoFireDelay = 3000; // CPU fires ice orb automatically after 3 seconds

// Tracks Blue striker's active size effect ("NONE", "BIG", or "SMLL").
let playerEffectType = "NONE"; // "NONE", "BIG", or "SMLL"
// Timestamp (millis()) when Blue striker's 6-second size effect ends.
let playerEffectEnd = 0;
// Timestamp (millis()) when Blue striker's initial color flash ends.
let playerFlashEnd = 0;
// Flash color ("PURPLE" or "RED") for Blue striker right after pickup, or "NONE".
let playerFlashColor = "NONE"; // "PURPLE" or "RED"
// True when Blue striker holds a ready cyan ICE orb.
let playerHasIce = false;
// Timestamp (millis()) until which Blue striker is frozen; 0 when unfrozen.
let playerFrozenUntil = 0;

// Tracks Red striker's active size effect ("NONE", "BIG", or "SMLL").
let aiEffectType = "NONE"; // "NONE", "BIG", or "SMLL"
// Timestamp (millis()) when Red striker's 6-second size effect ends.
let aiEffectEnd = 0;
// Timestamp (millis()) when Red striker's initial color flash ends.
let aiFlashEnd = 0;
// Flash color ("PURPLE" or "RED") for Red striker right after pickup, or "NONE".
let aiFlashColor = "NONE"; // "PURPLE" or "RED"
// True when Red striker (CPU or Player 2) holds a ready cyan ICE orb.
let aiHasIce = false;
// Timestamp (millis()) when CPU picked up ICE star; used for the 3-second auto-fire timer.
let aiIcePickupTime = 0;
// Timestamp (millis()) until which Red striker is frozen; 0 when unfrozen.
let aiFrozenUntil = 0;

// Explains the cyan freezing orb object.
// Fast cyan freezing orb
// Tracks whether the cyan orb is in flight, who shot it, its position, velocity, size, and speed.
let iceOrb = {
  // True while a cyan orb is flying across the rink.
  active: false,
  // Who fired the orb ("PLAYER" or "AI").
  owner: "NONE", // "PLAYER" or "AI"
  // Orb horizontal position.
  x: 0,
  // Orb vertical position.
  y: 0,
  // Orb horizontal speed per frame.
  vx: 0,
  // Orb vertical speed per frame.
  vy: 0,
  // Orb collision/draw radius in pixels.
  radius: 10,
  // Fast orb travel speed (11 pixels/frame).
  speed: 11
// Closes iceOrb.
};

// Explains the green puck object.
// Green Puck object
// Holds the puck's starting position, velocity, and radius.
let puck = {
  // Puck horizontal center x.
  x: 340,
  // Puck vertical center y.
  y: 246,
  // Puck horizontal velocity.
  vx: 4.5,
  // Puck vertical velocity.
  vy: 3.2,
  // Puck radius (16px).
  radius: 16
// Closes puck.
};

// Explains the Blue striker object.
// Blue Striker (Player 1 - mouse in CPU mode, WASD in PvP mode)
// Holds Blue striker's position, radius, and WASD speed.
let player = {
  // Blue striker horizontal center x.
  x: 130,
  // Blue striker vertical center y.
  y: 246,
  // Blue striker radius (34px).
  radius: 34,
  // Blue striker WASD speed (5.5 px/frame).
  speed: 5.5
// Closes player.
};

// Explains the Red striker object.
// Red Striker (CPU in CPU mode, Arrow keys in PvP mode)
// Holds Red striker's position, radius, and speed.
let ai = {
  // Red striker horizontal center x.
  x: 550,
  // Red striker vertical center y.
  y: 246,
  // Red striker radius (34px).
  radius: 34,
  // Red striker base speed (3.8 px/frame).
  speed: 3.8
// Closes ai.
};

// Explains the enlarged rink boundaries using simple addition/subtraction.
// Even bigger rink boundaries (simple addition/subtraction only)
// Left inner wall x-coordinate.
let rinkLeft = 16;
// Right inner wall x-coordinate.
let rinkRight = 664;
// Top inner wall y-coordinate.
let rinkTop = 48;
// Bottom inner wall y-coordinate.
let rinkBottom = 444;

// Explains arrays used for center dashes and airflow vent dots.
// ARRAYS for table center line dashes & air-table vent grid
// Y positions for center-line dashes.
let centerLineDots = [64, 104, 144, 184, 224, 264, 304, 344, 384, 424];
// X positions for airflow vent columns.
let ventCols = [105, 183, 261, 340, 419, 497, 575];
// Y positions for airflow vent rows.
let ventRows = [86, 146, 206, 266, 326, 386];

// Explains setup() running once at startup.
// Runs once at startup to build the canvas and listen for WASD, T, and L keys
// Defines p5.js setup().
function setup() {
  // Creates the 680x460 canvas.
  createCanvas(680, 460);
  // Centers text horizontally and vertically.
  textAlign(CENTER, CENTER);
  // Applies initial AI difficulty speed.
  applyDifficulty(aiDifficulty);

  // Listens for key presses on the browser window.
  window.addEventListener("keydown", function (e) {
    // Converts key name to lowercase.
    let k = e.key.toLowerCase();
    // Sets W flag true.
    if (k === "w" || e.code === "KeyW") moveUpW = true;
    // Sets S flag true.
    if (k === "s" || e.code === "KeyS") moveDownS = true;
    // Sets A flag true.
    if (k === "a" || e.code === "KeyA") moveLeftA = true;
    // Sets D flag true.
    if (k === "d" || e.code === "KeyD") moveRightD = true;
    // Sets T flag true for Player 1 ice orb in PvP mode.
    if (k === "t" || e.code === "KeyT") fireTKey = true;
    // Sets L flag true for Player 2 ice orb in PvP mode.
    if (k === "l" || e.code === "KeyL") fireLKey = true;
  });

  // Listens for key releases on the browser window.
  window.addEventListener("keyup", function (e) {
    // Converts key name to lowercase.
    let k = e.key.toLowerCase();
    // Clears W flag.
    if (k === "w" || e.code === "KeyW") moveUpW = false;
    // Clears S flag.
    if (k === "s" || e.code === "KeyS") moveDownS = false;
    // Clears A flag.
    if (k === "a" || e.code === "KeyA") moveLeftA = false;
    // Clears D flag.
    if (k === "d" || e.code === "KeyD") moveRightD = false;
    // Clears T flag.
    if (k === "t" || e.code === "KeyT") fireTKey = false;
    // Clears L flag.
    if (k === "l" || e.code === "KeyL") fireLKey = false;
  // Closes keyup listener.
  });

}

// Explains draw() switching screens every frame.
// Runs every frame and switches between screens/modes using if/else if
// Defines p5.js draw().
function draw() {
  // Shows start screen when gameState is "START".
  if (gameState === "START") {
    drawStartScreen();
  // Runs gameplay when gameState is "PLAY" or "SUDDEN_DEATH".
  } else if (gameState === "PLAY" || gameState === "SUDDEN_DEATH") {
    playGame();
  // Shows win screen when gameState is "WIN".
  } else if (gameState === "WIN") {
    drawWinScreen();
  // Shows lose screen when gameState is "LOSE".
  } else if (gameState === "LOSE") {
    drawLoseScreen();
  }

}

// Explains shiftTimersOnResume() adjusting timers after pausing.
// Shifts active timers forward when resuming from pause so buffs and freezes stay accurate
// Defines shiftTimersOnResume(pausedDuration).
function shiftTimersOnResume(pausedDuration) {
  // Shifts match clock timestamp.
  lastSecond += pausedDuration;
  // Shifts 3-2-1 launch tick if active.
  if (launchCountdown > 0) {
    lastLaunchTick += pausedDuration;
  }
  // Shifts next power-up spawn timer if scheduled.
  if (nextPowerUpTime > 0) {
    nextPowerUpTime += pausedDuration;
  }
  // Shifts Blue striker size, flash, and freeze timers if active.
  if (playerEffectEnd > 0) playerEffectEnd += pausedDuration;
  if (playerFlashEnd > 0) playerFlashEnd += pausedDuration;
  if (playerFrozenUntil > 0) playerFrozenUntil += pausedDuration;

  // Shifts Red striker size, flash, auto-fire, and freeze timers if active.
  if (aiEffectEnd > 0) aiEffectEnd += pausedDuration;
  if (aiFlashEnd > 0) aiFlashEnd += pausedDuration;
  if (aiIcePickupTime > 0) aiIcePickupTime += pausedDuration;
  if (aiFrozenUntil > 0) aiFrozenUntil += pausedDuration;

}

// Explains fireIceOrb() launching the cyan orb toward the opponent using simple ratios.
// Fires the cyan freezing orb from a striker toward the opposing striker using simple ratios
// Defines fireIceOrb(shooter).
function fireIceOrb(shooter) {
  // Sets shooter coordinates and opponent coordinates.
  let startX = shooter === "PLAYER" ? player.x : ai.x;
  let startY = shooter === "PLAYER" ? player.y : ai.y;
  let targetX = shooter === "PLAYER" ? ai.x : player.x;
  let targetY = shooter === "PLAYER" ? ai.y : player.y;

  // Computes horizontal and vertical distance to opponent.
  let diffX = targetX - startX;
  let diffY = targetY - startY;
  // Computes straight-line distance using dist().
  let d = dist(startX, startY, targetX, targetY);
  // Prevents division by zero if distances match.
  if (d === 0) {
    d = 1;
  }

  // Activates orb and sets starting spot and fast velocity (speed = 11) via simple ratios.
  iceOrb.active = true;
  iceOrb.owner = shooter;
  iceOrb.x = startX + (diffX / d) * (iceOrb.radius + 8);
  iceOrb.y = startY + (diffY / d) * (iceOrb.radius + 8);
  iceOrb.vx = (diffX / d) * iceOrb.speed;
  iceOrb.vy = (diffY / d) * iceOrb.speed;

  // Consumes the shooter's ready ICE charge.
  if (shooter === "PLAYER") {
    playerHasIce = false;
  } else {
    aiHasIce = false;
    aiIcePickupTime = 0;
  }

}

// Explains checkPvPIceKeys() checking T and L in PvP mode.
// Checks T (Player 1) and L (Player 2) keys during PvP gameplay
// Defines checkPvPIceKeys().
function checkPvPIceKeys() {
  // Only fires PvP ice orbs in "PVP" mode after the 3-2-1 countdown ends.
  if (gameMode === "PVP" && launchCountdown === 0) {
    // Player 1 presses T to fire cyan orb.
    if (fireTKey && playerHasIce && !iceOrb.active) {
      fireIceOrb("PLAYER");
      fireTKey = false;
    }
    // Player 2 presses L to fire cyan orb.
    if (fireLKey && aiHasIce && !iceOrb.active) {
      fireIceOrb("AI");
      fireLKey = false;
    }
  }

}

// Explains keyPressed() handling P pause toggle and paused + ESC exit.
// Toggles pause with "P" and returns to home on paused + "ESC"
// Defines keyPressed().
function keyPressed() {
  // Only active during gameplay or sudden death.
  if (gameState === "PLAY" || gameState === "SUDDEN_DEATH") {
    // Toggles pause when P is pressed.
    if (key === "p" || key === "P") {
      if (!isPaused) {
        isPaused = true;
        pauseStartTime = millis();
      } else {
        let pausedDuration = millis() - pauseStartTime;
        shiftTimersOnResume(pausedDuration);
        isPaused = false;
      }
    // Returns to home screen when already paused and ESC is pressed.
    } else if (isPaused && (keyCode === ESCAPE || key === "Escape")) {
      isPaused = false;
      pauseStartTime = 0;
      launchCountdown = 0;
      gameState = "START";
    }
  }

}

// Updates aiDifficulty and sets the red striker's CPU speed
// Defines applyDifficulty(level).
function applyDifficulty(level) {
  aiDifficulty = level;
  ai.speed = aiSpeeds[level];

}

// Draws divider for start screen section.
// ---------------------------------------------------------
// Labels start screen section.
// 1. START SCREEN (BLACK FOR CPU MODE, WHITE FOR PvP MODE)
// Draws divider below start screen comment.
// ---------------------------------------------------------
// Defines drawStartScreen().
function drawStartScreen() {
  // Draws black start screen in CPU mode.
  if (gameMode === "CPU") {
    background(0);

    // Draws top-right white "PvP" toggle button.
    fill(255);
    stroke(180);
    strokeWeight(2);
    rectMode(CENTER);
    rect(width - 65, 28, 96, 32, 8);

    noStroke();
    fill(0);
    textSize(16);
    text("PvP", width - 65, 28);

    // Draws game title.
    fill(255);
    textSize(28);
    text("SUPER STAR AIR HOCKEY CHALLENGE", width / 2, 95);

    // Draws AI speed label.
    textSize(16);
    fill(200);
    text("Select Red AI Speed:", width / 2, 155);

    // Draws EASY, MEDIUM, and HARD buttons.
    let levels = ["EASY", "MEDIUM", "HARD"];
    let btnX = [width / 2 - 135, width / 2, width / 2 + 135];

    for (let i = 0; i < levels.length; i++) {
      let lvl = levels[i];
      if (aiDifficulty === lvl) {
        fill(255, 210, 0);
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

    // Draws red Start button.
    fill(220, 30, 30);
    rectMode(CENTER);
    rect(width / 2, 295, 300, 62, 10);

    fill(255);
    textSize(18);
    text("Click here to start the game!", width / 2, 295);

  // Draws white start screen in PvP mode.
  } else {
    background(255);

    // Draws top-right black "Vs. CPU" toggle button.
    fill(0);
    noStroke();
    rectMode(CENTER);
    rect(width - 65, 28, 96, 32, 8);

    fill(255);
    textSize(15);
    text("Vs. CPU", width - 65, 28);

    // Draws game title.
    fill(0);
    textSize(28);
    text("SUPER STAR AIR HOCKEY CHALLENGE", width / 2, 95);

    // Draws Player 1 and Player 2 control hints.
    fill(0, 105, 255);
    textSize(18);
    text("Player 1 (Blue Striker): W A S D Keys", width / 2, 165);

    fill(220, 35, 35);
    text("Player 2 (Red Striker): Arrow Keys", width / 2, 200);

    // Draws red Start button.
    fill(220, 30, 30);
    rectMode(CENTER);
    rect(width / 2, 295, 300, 62, 10);

    fill(255);
    textSize(18);
    text("Click here to start the game!", width / 2, 295);
  }
}

// Draws divider for main gameplay section.
// ---------------------------------------------------------
// Labels main gameplay section.
// 2. MAIN GAMEPLAY, PAUSE, 3-2-1 COUNTDOWN & SUDDEN DEATH
// Draws divider below gameplay comment.
// ---------------------------------------------------------
// Defines playGame().
function playGame() {
  // Draws rink, markings, goals, and scoreboard.
  drawTable();

  // Updates or draws match timer in PLAY, or draws Sudden Death banner in SUDDEN_DEATH.
  if (gameState === "PLAY") {
    if (!isPaused) {
      updateTimer();
    } else {
      drawTimerTextOnly();
    }
  } else {
    drawSuddenDeathBanner();
  }

  // Updates countdowns, effects, movement, power-ups, cyan orb, and puck when unpaused.
  if (!isPaused) {
    updateLaunchCountdown();
    updateStrikerEffects();
    updateAIAutoIceFire();
    checkPvPIceKeys();
    if (gameMode === "CPU") {
      movePlayerMouse();
      moveAI();
    } else {
      movePlayerWASD();
      movePlayer2Arrows();
    }
    if (launchCountdown === 0) {
      updatePowerUp();
      updateIceOrb();
      movePuck();
    }
  }

  // Draws power-up star, strikers/puck, and flying cyan orb.
  drawPowerUp();
  drawObjects();
  drawIceOrb();

  // Draws 3-2-1 countdown number when active.
  if (launchCountdown > 0 && !isPaused) {
    drawLaunchCountdownText();
  }

  // Checks end conditions when unpaused or draws pause overlay when paused.
  if (!isPaused) {
    checkGameEnd();
  } else {
    drawPauseOverlay();
  }

}

// Defines updateLaunchCountdown().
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
      nextPowerUpTime = millis() + 2500;
    }
  }
// Closes updateLaunchCountdown().
}

// Explains updateAIAutoIceFire() firing CPU's cyan orb after 3 seconds.
// In Vs. CPU mode, CPU automatically fires its cyan orb 3 seconds after getting it
// Defines updateAIAutoIceFire().
function updateAIAutoIceFire() {
  if (gameMode === "CPU" && aiHasIce && !iceOrb.active) {
    if (millis() - aiIcePickupTime >= aiAutoFireDelay) {
      fireIceOrb("AI");
    }
  }
}

// Explains updatePowerUp() spawning BIG, SMLL, and ICE stars, pulsing wave ring, and detecting pickup.
// Spawns a BIG, SMLL, or ICE star, animates wave ring, and checks pickup
// Defines updatePowerUp().
function updatePowerUp() {
  let now = millis();

  // Spawns a new star when none is active and nextPowerUpTime has arrived.
  if (!powerUp.active) {
    if (now >= nextPowerUpTime) {
      powerUp.active = true;
      let roll = random(1);
      if (roll < 0.34) {
        powerUp.type = "BIG";
      } else if (roll < 0.67) {
        powerUp.type = "SMLL";
      } else {
        powerUp.type = "ICE";
      }
      powerUp.x = random(rinkLeft + 90, rinkRight - 90);
      powerUp.y = random(rinkTop + 70, rinkBottom - 70);
      powerUp.waveRadius = powerUp.radius;
    }
    return;
  }

  // Expands wave ring and loops back to star radius.
  powerUp.waveRadius += 0.7;
  if (powerUp.waveRadius > powerUp.radius + 18) {
    powerUp.waveRadius = powerUp.radius;
  }

  // Checks pickup by Blue striker (Player 1).
  if (dist(player.x, player.y, powerUp.x, powerUp.y) < player.radius + powerUp.radius) {
    applyPowerUpToTarget("PLAYER", powerUp.type);
    powerUp.active = false;
    nextPowerUpTime = now + powerUpSpawnDelay;
    return;
  }

  // Checks pickup by Red striker (CPU or Player 2).
  if (dist(ai.x, ai.y, powerUp.x, powerUp.y) < ai.radius + powerUp.radius) {
    applyPowerUpToTarget("AI", powerUp.type);
    powerUp.active = false;
    nextPowerUpTime = now + powerUpSpawnDelay;
  }
}

// Explains applyPowerUpToTarget() applying ICE readiness or 6s BIG/SMLL size + flash timers.
// Applies BIG/SMLL (with flash + 6s size) or ICE (cyan center + ready orb)
// Defines applyPowerUpToTarget(target, type).
function applyPowerUpToTarget(target, type) {
  let now = millis();

  // ICE star turns striker center cyan and arms the freezing orb.
  if (type === "ICE") {
    if (target === "PLAYER") {
      playerHasIce = true;
    } else {
      aiHasIce = true;
      aiIcePickupTime = now;
    }
    return;
  }

  // BIG and SMLL stars start a brief flash before changing striker radius for 6 seconds.
  let flashEnd = now + flashDuration;
  let effectEnd = now + effectDuration;

  if (target === "PLAYER") {
    playerEffectType = type;
    playerEffectEnd = effectEnd;
    playerFlashEnd = flashEnd;
    playerFlashColor = type === "BIG" ? "PURPLE" : "RED";
  } else {
    aiEffectType = type;
    aiEffectEnd = effectEnd;
    aiFlashEnd = flashEnd;
    aiFlashColor = type === "BIG" ? "PURPLE" : "RED";
  }

}

// Explains updateStrikerEffects() updating size after flash, expiring 6s buffs, and expiring 7s freezes.
// Updates striker sizes after flash ends, resets 6s buffs, and clears expired freezes
// Defines updateStrikerEffects().
function updateStrikerEffects() {
  let now = millis();

  // Clears expired freeze timers.
  if (playerFrozenUntil > 0 && now > playerFrozenUntil) {
    playerFrozenUntil = 0;
  }
  if (aiFrozenUntil > 0 && now > aiFrozenUntil) {
    aiFrozenUntil = 0;
  }

  // Updates Blue striker size and flash state.
  if (playerEffectType !== "NONE") {
    if (now > playerEffectEnd) {
      playerEffectType = "NONE";
      playerFlashColor = "NONE";
      player.radius = baseStrikerRadius;
    } else if (now >= playerFlashEnd) {
      playerFlashColor = "NONE";
      player.radius = playerEffectType === "BIG" ? bigStrikerRadius : smallStrikerRadius;
    }
  } else {
    player.radius = baseStrikerRadius;
  }

  // Updates Red striker size and flash state.
  if (aiEffectType !== "NONE") {
    if (now > aiEffectEnd) {
      aiEffectType = "NONE";
      aiFlashColor = "NONE";
      ai.radius = baseStrikerRadius;
    } else if (now >= aiFlashEnd) {
      aiFlashColor = "NONE";
      ai.radius = aiEffectType === "BIG" ? bigStrikerRadius : smallStrikerRadius;
    }
  } else {
    ai.radius = baseStrikerRadius;
  }

}

// Explains updateIceOrb() moving the cyan orb and freezing the opponent for 7 seconds on hit.
// Moves the fast cyan orb and freezes the opposing striker for 7 seconds on hit
// Defines updateIceOrb().
function updateIceOrb() {
  if (!iceOrb.active) {
    return;
  }

  // Moves orb along vx and vy.
  iceOrb.x += iceOrb.vx;
  iceOrb.y += iceOrb.vy;

  // Removes orb if it exits rink walls.
  if (iceOrb.x < rinkLeft || iceOrb.x > rinkRight ||
      iceOrb.y < rinkTop || iceOrb.y > rinkBottom) {
    iceOrb.active = false;
    iceOrb.owner = "NONE";
    return;
  }

  // Checks if orb hits opposing striker and applies a 7-second freeze.
  if (iceOrb.owner === "PLAYER") {
    if (dist(iceOrb.x, iceOrb.y, ai.x, ai.y) < iceOrb.radius + ai.radius) {
      aiFrozenUntil = millis() + freezeDuration;
      iceOrb.active = false;
      iceOrb.owner = "NONE";
    }
  } else if (iceOrb.owner === "AI") {
    if (dist(iceOrb.x, iceOrb.y, player.x, player.y) < iceOrb.radius + player.radius) {
      playerFrozenUntil = millis() + freezeDuration;
      iceOrb.active = false;
      iceOrb.owner = "NONE";
    }
  }

}

// Explains drawIceOrb() rendering the flying cyan orb.
// Draws the fast cyan orb on the rink
// Defines drawIceOrb().
function drawIceOrb() {
  if (!iceOrb.active) {
    return;
  }

  fill(0, 235, 255);
  stroke(0, 120, 170);
  strokeWeight(2.5);
  ellipse(iceOrb.x, iceOrb.y, iceOrb.radius * 2);

  fill(190, 252, 255);
  noStroke();
  ellipse(iceOrb.x, iceOrb.y, iceOrb.radius);

}

// Explains drawIceKeyHint() drawing "PRESS T" or "PRESS L" above a PvP striker holding ICE.
// Draws a simple key hint box ("PRESS T" or "PRESS L") above a PvP striker with ICE
// Defines drawIceKeyHint(strikerX, strikerY, strikerRadius, keyLabel).
function drawIceKeyHint(strikerX, strikerY, strikerRadius, keyLabel) {
  // Places hint above striker and clamps inside rink top/bottom.
  let hintY = strikerY - strikerRadius - 18;
  hintY = constrain(hintY, rinkTop + 14, rinkBottom - 14);

  fill(0, 175, 215);
  stroke(255);
  strokeWeight(1.5);
  rectMode(CENTER);
  rect(strikerX, hintY, 64, 20, 6);

  noStroke();
  fill(255);
  textSize(11);
  text("PRESS " + keyLabel, strikerX, hintY + 1);

}

// Explains drawFivePointStar() drawing a 5-point star with fixed point offsets (no trig).
// Draws a 5-point star using fixed point offsets (no trigonometry)
// Defines drawFivePointStar(cx, cy, r).
function drawFivePointStar(cx, cy, r) {
  let s = r / 22;
  beginShape();
  vertex(cx, cy - 22 * s);
  vertex(cx + 6 * s, cy - 7 * s);
  vertex(cx + 21 * s, cy - 7 * s);
  vertex(cx + 9 * s, cy + 3 * s);
  vertex(cx + 14 * s, cy + 19 * s);
  vertex(cx, cy + 9 * s);
  vertex(cx - 14 * s, cy + 19 * s);
  vertex(cx - 9 * s, cy + 3 * s);
  vertex(cx - 21 * s, cy - 7 * s);
  vertex(cx - 6 * s, cy - 7 * s);
  endShape(CLOSE);

}

// Explains drawPowerUp() drawing the wave ring, star, and label ("BIG", "SMLL", or "ICE").
// Draws the matching wave pulse ring, colored star, and label ("BIG", "SMLL", or "ICE")
// Defines drawPowerUp().
function drawPowerUp() {
  if (!powerUp.active) {
    return;
  }

  // Draws expanding wave pulse ring in matching color.
  noFill();
  if (powerUp.type === "BIG") {
    stroke(185, 70, 255);
  } else if (powerUp.type === "SMLL") {
    stroke(255, 65, 65);
  } else {
    stroke(0, 225, 255);
  }
  strokeWeight(2.5);
  ellipse(powerUp.x, powerUp.y, powerUp.waveRadius * 2);

  // Draws star body in purple, red, or cyan.
  if (powerUp.type === "BIG") {
    fill(155, 40, 235);
    stroke(85, 10, 145);
  } else if (powerUp.type === "SMLL") {
    fill(235, 35, 35);
    stroke(130, 10, 10);
  } else {
    fill(0, 205, 235);
    stroke(0, 105, 145);
  }
  strokeWeight(2.5);
  drawFivePointStar(powerUp.x, powerUp.y, powerUp.radius + 4);

  // Draws star label text.
  noStroke();
  fill(255);
  textSize(10);
  if (powerUp.type === "BIG") {
    text("BIG", powerUp.x, powerUp.y + 1);
  } else if (powerUp.type === "SMLL") {
    text("SMLL", powerUp.x, powerUp.y + 1);
  } else {
    text("ICE", powerUp.x, powerUp.y + 1);
  }

}

// Defines drawLaunchCountdownText().
function drawLaunchCountdownText() {
  let centerY = (rinkTop + rinkBottom) / 2;
  fill(25, 30, 38);
  noStroke();
  textSize(56);
  text(launchCountdown, width / 2, centerY - 48);

}

// Defines drawTable().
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
    text("CPU (" + aiDifficulty + "): " + aiScore, 360, 20);
  } else {
    text("P1 (WASD): " + playerScore, 140, 20);
    text("P2 (Arrows): " + aiScore, 365, 20);
  }

}

// Defines setTimerFillColor().
function setTimerFillColor() {
  if (timeLeft <= 10) {
    fill(255, 60, 60);
  } else if (timeLeft <= 30) {
    fill(255, 215, 0);
  } else {
    fill(255);
  }

}

// Defines drawTimerTextOnly().
function drawTimerTextOnly() {
  setTimerFillColor();
  textSize(20);
  text("Time: " + timeLeft, width - 75, 20);

}

// Defines updateTimer().
function updateTimer() {
  if (millis() - lastSecond >= 1000) {
    timeLeft--;
    lastSecond = millis();
  }

  drawTimerTextOnly();
// Closes updateTimer().
}

// Defines drawPauseOverlay().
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

// Defines drawSuddenDeathBanner().
function drawSuddenDeathBanner() {
  fill(255, 70, 70);
  textSize(18);
  text("SUDDEN DEATH - NEXT GOAL WINS!", width - 155, 20);

}

// Defines movePlayerMouse() (skips movement while frozen).
function movePlayerMouse() {
  if (millis() < playerFrozenUntil) {
    return;
  }

  let minX = rinkLeft + player.radius;
  let maxX = width / 2 - player.radius;
  let minY = rinkTop + player.radius;
  let maxY = rinkBottom - player.radius;

  player.x = constrain(mouseX, minX, maxX);
  player.y = constrain(mouseY, minY, maxY);

}

// Defines movePlayerWASD() (skips movement while frozen).
function movePlayerWASD() {
  if (millis() < playerFrozenUntil) {
    return;
  }

  let minX = rinkLeft + player.radius;
  let maxX = width / 2 - player.radius;
  let minY = rinkTop + player.radius;
  let maxY = rinkBottom - player.radius;

  if (moveUpW) {
    player.y -= player.speed;
  }
  if (moveDownS) {
    player.y += player.speed;
  }
  if (moveLeftA) {
    player.x -= player.speed;
  }
  if (moveRightD) {
    player.x += player.speed;
  }

  player.x = constrain(player.x, minX, maxX);
  player.y = constrain(player.y, minY, maxY);

}

// Defines movePlayer2Arrows() (skips movement while frozen).
function movePlayer2Arrows() {
  if (millis() < aiFrozenUntil) {
    return;
  }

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

// Defines isNearCorner().
function isNearCorner(x, y, margin) {
  let nearSide = (x < rinkLeft + margin) || (x > rinkRight - margin);
  let nearTopOrBottom = (y < rinkTop + margin) || (y > rinkBottom - margin);
  return nearSide && nearTopOrBottom;

}

// Defines moveAI() (skips movement while frozen).
function moveAI() {
  if (millis() < aiFrozenUntil) {
    return;
  }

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

// Defines movePuck().
function movePuck() {
  let centerY = (rinkTop + rinkBottom) / 2;
  let goalTop = centerY - 68;
  let goalBottom = centerY + 68;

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

// Draws divider for borrowed/modified collision bounce helper.
// -------------------------------------------------------
// Labels borrowed/modified collision bounce logic.
// BORROWED / MODIFIED LOGIC (Simple Collision Bounce)
// Cites p5.js dist().
// Source: https://p5js.org/reference/ (dist) and
// Cites inspired sketch.
// https://editor.p5js.org/caseya27/sketches/NdX2URPp8
// Draws divider below collision attribution.
// -------------------------------------------------------
// Defines bounceOffBumper().
function bounceOffBumper(bx, by, bRadius) {
  let d = dist(puck.x, puck.y, bx, by);
  if (d < puck.radius + bRadius) {
    let diffX = puck.x - bx;
    let diffY = puck.y - by;
    if (d === 0) {
      d = 1;
    }
    puck.x = bx + (diffX / d) * (puck.radius + bRadius + 1);
    puck.y = by + (diffY / d) * (puck.radius + bRadius + 1);
    puck.vx = (diffX / d) * 7.5;
    puck.vy = (diffY / d) * 7.5;
  }

}

// Defines handleGoalScored().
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

// Defines drawObjects() drawing puck, strikers, cyan centers, freeze rings, and T/L hints.
function drawObjects() {
  // Draws green puck.
  fill(0, 195, 70);
  stroke(0, 110, 40);
  strokeWeight(3);
  ellipse(puck.x, puck.y, puck.radius * 2);

  noFill();
  stroke(140, 240, 170);
  strokeWeight(2);
  ellipse(puck.x, puck.y, puck.radius * 1.1);

  // Draws Blue striker outer circle (or flash color).
  if (playerFlashColor === "PURPLE") {
    fill(185, 65, 255);
    stroke(105, 15, 175);
  } else if (playerFlashColor === "RED") {
    fill(255, 60, 60);
    stroke(150, 10, 10);
  } else {
    fill(0, 105, 255);
    stroke(0, 55, 150);
  }
  strokeWeight(4);
  ellipse(player.x, player.y, player.radius * 2);

  // Draws Blue striker center cap (turns cyan when holding ICE star).
  if (playerHasIce) {
    fill(0, 230, 255);
    stroke(0, 125, 175);
  } else {
    fill(40, 140, 255);
    stroke(20, 75, 180);
  }
  strokeWeight(2);
  ellipse(player.x, player.y, player.radius * 1.1);

  // Draws ice ring if Blue striker is frozen.
  if (millis() < playerFrozenUntil) {
    noFill();
    stroke(120, 240, 255);
    strokeWeight(4);
    ellipse(player.x, player.y, player.radius * 2 + 10);
  }

  // Draws Red striker outer circle (or flash color).
  if (aiFlashColor === "PURPLE") {
    fill(185, 65, 255);
    stroke(105, 15, 175);
  } else if (aiFlashColor === "RED") {
    fill(255, 95, 95);
    stroke(150, 10, 10);
  } else {
    fill(235, 45, 45);
    stroke(135, 15, 15);
  }
  strokeWeight(4);
  ellipse(ai.x, ai.y, ai.radius * 2);

  // Draws Red striker center cap (turns cyan when holding ICE star).
  if (aiHasIce) {
    fill(0, 230, 255);
    stroke(0, 125, 175);
  } else {
    fill(255, 90, 90);
    stroke(165, 25, 25);
  }
  strokeWeight(2);
  ellipse(ai.x, ai.y, ai.radius * 1.1);

  // Draws ice ring if Red striker is frozen.
  if (millis() < aiFrozenUntil) {
    noFill();
    stroke(120, 240, 255);
    strokeWeight(4);
    ellipse(ai.x, ai.y, ai.radius * 2 + 10);
  }

  // Draws T / L hints above strikers with ICE in PvP mode.
  if (gameMode === "PVP") {
    if (playerHasIce) {
      drawIceKeyHint(player.x, player.y, player.radius, "T");
    }
    if (aiHasIce) {
      drawIceKeyHint(ai.x, ai.y, ai.radius, "L");
    }
  }

}

// Defines resetPuck() and clears active star/orb on reset.
function resetPuck(direction) {
  puck.x = width / 2;
  puck.y = (rinkTop + rinkBottom) / 2;
  puck.vx = 0;
  puck.vy = 0;
  launchDirection = direction;
  launchCountdown = 3;
  lastLaunchTick = millis();
  powerUp.active = false;
  iceOrb.active = false;
  iceOrb.owner = "NONE";

}

// Defines checkGameEnd().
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

// Draws divider for win and lose screens.
// ---------------------------------------------------------
// Labels win and lose screens.
// 3. WIN & LOSE SCREENS (CPU MODE & PvP MODE)
// Draws divider below win/lose comment.
// ---------------------------------------------------------
// Defines drawBackToHomeButton().
function drawBackToHomeButton() {
  fill(150);
  noStroke();
  rectMode(CENTER);
  rect(width - 96, 28, 172, 32, 8);

  fill(255);
  textSize(13);
  text("Click here to go home", width - 96, 28);

}

// Defines drawFinalScoreText().
function drawFinalScoreText(yPos) {
  fill(255);
  textSize(22);
  if (gameMode === "PVP") {
    text("Final Score - P1: " + playerScore + "  |  P2: " + aiScore, width / 2, yPos);
  } else {
    text("Final Score - You: " + playerScore + "  |  CPU: " + aiScore, width / 2, yPos);
  }

}

// Defines drawWinScreen().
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

// Defines drawLoseScreen().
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

// Draws divider for mouse clicks and reset section.
// ---------------------------------------------------------
// Labels mouse clicks and reset section.
// 4. MOUSE CLICKS & RESET FUNCTION
// Draws divider below mouse/reset comment.
// ---------------------------------------------------------
// Defines mousePressed().
function mousePressed() {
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

    if (gameMode === "CPU") {
      let btnX = [width / 2 - 135, width / 2, width / 2 + 135];
      let levels = ["EASY", "MEDIUM", "HARD"];
      for (let i = 0; i < levels.length; i++) {
        if (mouseX > btnX[i] - 57.5 && mouseX < btnX[i] + 57.5 &&
            mouseY > 195 - 19 && mouseY < 195 + 19) {
          applyDifficulty(levels[i]);
          return;
        }
      }
    }

    if (mouseX > width / 2 - 150 && mouseX < width / 2 + 150 &&
        mouseY > 295 - 31 && mouseY < 295 + 31) {
      resetGame();
    }
  } else if (gameState === "PLAY" || gameState === "SUDDEN_DEATH") {
    // Fires player's cyan orb on click in CPU mode.
    if (!isPaused && gameMode === "CPU" && playerHasIce && !iceOrb.active) {
      fireIceOrb("PLAYER");
    }
  } else if (gameState === "WIN" || gameState === "LOSE") {
    if (mouseX > width - 96 - 86 && mouseX < width - 96 + 86 &&
        mouseY > 28 - 16 && mouseY < 28 + 16) {
      gameState = "START";
      isPaused = false;
      return;
    }

    let btnY = gameMode === "PVP" ? 255 : 250;
    if (mouseX > width / 2 - 140 && mouseX < width / 2 + 140 &&
        mouseY > btnY - 30 && mouseY < btnY + 30) {
      resetGame();
    }
  }

}

// Defines resetGame() resetting all game, power-up, flash, ice orb, and freeze states.
function resetGame() {
  let centerY = (rinkTop + rinkBottom) / 2;
  isPaused = false;
  pauseStartTime = 0;
  playerScore = 0;
  aiScore = 0;
  timeLeft = 60;
  lastSecond = millis();
  fireTKey = false;
  fireLKey = false;
  player.x = 130;
  player.y = centerY;
  player.radius = baseStrikerRadius;
  playerEffectType = "NONE";
  playerFlashEnd = 0;
  playerFlashColor = "NONE";
  playerHasIce = false;
  playerFrozenUntil = 0;
  ai.x = 550;
  ai.y = centerY;
  ai.radius = baseStrikerRadius;
  aiEffectType = "NONE";
  aiFlashEnd = 0;
  aiFlashColor = "NONE";
  aiHasIce = false;
  aiIcePickupTime = 0;
  aiFrozenUntil = 0;
  iceOrb.active = false;
  iceOrb.owner = "NONE";
  powerUp.active = false;
  nextPowerUpTime = 0;
  applyDifficulty(aiDifficulty);
  resetPuck(1);
  gameState = "PLAY";

}