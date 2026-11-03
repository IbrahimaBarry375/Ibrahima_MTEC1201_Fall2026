let pulseAngle = 0;

function setup() {
  createCanvas(800, 600);
  noStroke();
}

function draw() {
  // 1. CONDITIONAL STATEMENT: Changes background tint based on mouse position
  if (mouseX < width / 2) {
    background(15, 20, 45); // Deep blue space on the left
  } else {
    background(35, 15, 45); // Deep purple space on the right
  }

  // Increment animation angle over time
  pulseAngle += 0.05;

  // -------------------------------------------------------------
  // 2. FOR LOOP 1: Creates a repeating grid pattern of background stars
  // -------------------------------------------------------------
  fill(255, 150);
  for (let x = 50; x < width; x += 100) {
    for (let y = 50; y < height; y += 100) {
      ellipse(x, y, 4, 4);
    }
  }

  // -------------------------------------------------------------
  // 3. FOR LOOP 2: Creates a pattern of concentric orbit rings around the mouse
  // -------------------------------------------------------------
  noFill();
  stroke(100, 200, 255, 120);
  strokeWeight(1.5);
  for (let r = 30; r <= 90; r += 20) {
    let dynamicRadius = r + sin(pulseAngle) * 8;
    ellipse(mouseX, mouseY, dynamicRadius, dynamicRadius);
  }
  noStroke();

  // -------------------------------------------------------------
  // 4. WHILE LOOP: Creates a cascading energy trail following the cursor
  // -------------------------------------------------------------
  let count = 0;
  while (count < 4) {
    fill(120, 220, 255, 50 - count * 12);
    // Draws fading trail circles offset to the left of the mouse
    ellipse(mouseX - (count * 15), mouseY, 40 - (count * 8), 40 - (count * 8));
    count++; // Increment counter to prevent infinite loop
  }

  // Main interactive player star following the mouse
  fill(255, 230, 100);
  ellipse(mouseX, mouseY, 25, 25);
}