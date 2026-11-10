// Two user-defined arrays to store the X and Y positions of our cosmic particles
let starX = [];
let starY = [];

function setup() {
  createCanvas(800, 600);
  noStroke();
}

function draw() {
  // Deep space background
  background(15, 15, 30);

  // Loop through the arrays using .length to update and draw every particle
  for (let i = 0; i < starX.length; i++) {
    
    // Update position: make particles drift slowly upward
    starY[i] = starY[i] - 1.5;

    // Draw each cosmic particle as a glowing circle
    fill(100, 200, 255, 180);
    ellipse(starX[i], starY[i], 12, 12);
  }

  // --- UI Instructions ---
  fill(255);
  textSize(16);
  textAlign(CENTER);
  text("Click anywhere to launch cosmic particles!", width / 2, 40);
  
  // Display total active particle count using array.length
  textSize(12);
  fill(180, 180, 200);
  text("Active Particles: " + int(starX.length), width / 2, 70);
}

// User Input: When the mouse is clicked, add new coordinates to the arrays
function mousePressed() {
  // Use array.push() to add the clicked mouse position into our arrays
  starX.push(mouseX);
  starY.push(mouseY);
}