const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

// Set canvas size
canvas.width = 800;
canvas.height = 600;

// Rectangle boundaries (with padding for ball radius)
const padding = 30;
const rectX = padding;
const rectY = padding;
const rectWidth = canvas.width - 2 * padding;
const rectHeight = canvas.height - 2 * padding;

// Ball class
class Ball {
    constructor(x, y, radius, color, vx, vy) {
        this.x = x;
        this.y = y;
        this.radius = radius;
        this.color = color;
        this.vx = vx; // velocity x
        this.vy = vy; // velocity y
        this.mass = radius; // Mass proportional to radius for realistic collisions
    }
    
    update() {
        // Update position
        this.x += this.vx;
        this.y += this.vy;
        
        // Bounce off left and right walls
        if (this.x - this.radius <= rectX || this.x + this.radius >= rectX + rectWidth) {
            this.vx = -this.vx;
            // Keep ball within bounds
            if (this.x - this.radius < rectX) {
                this.x = rectX + this.radius;
            }
            if (this.x + this.radius > rectX + rectWidth) {
                this.x = rectX + rectWidth - this.radius;
            }
        }
        
        // Bounce off top and bottom walls
        if (this.y - this.radius <= rectY || this.y + this.radius >= rectY + rectHeight) {
            this.vy = -this.vy;
            // Keep ball within bounds
            if (this.y - this.radius < rectY) {
                this.y = rectY + this.radius;
            }
            if (this.y + this.radius > rectY + rectHeight) {
                this.y = rectY + rectHeight - this.radius;
            }
        }
    }
    
    // Check collision with another ball
    checkCollision(other) {
        const dx = other.x - this.x;
        const dy = other.y - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const minDistance = this.radius + other.radius;
        
        if (distance < minDistance) {
            // Collision detected - resolve it
            this.resolveCollision(other, dx, dy, distance);
        }
    }
    
    // Resolve collision with elastic collision physics
    resolveCollision(other, dx, dy, distance) {
        // Normalize collision vector
        const nx = dx / distance;
        const ny = dy / distance;
        
        // Separate balls to prevent overlap
        const overlap = (this.radius + other.radius) - distance;
        const separationX = nx * overlap * 0.5;
        const separationY = ny * overlap * 0.5;
        
        this.x -= separationX;
        this.y -= separationY;
        other.x += separationX;
        other.y += separationY;
        
        // Calculate relative velocity
        const relativeVx = this.vx - other.vx;
        const relativeVy = this.vy - other.vy;
        
        // Calculate relative velocity along collision normal
        const dotProduct = relativeVx * nx + relativeVy * ny;
        
        // Don't resolve if velocities are separating
        if (dotProduct > 0) return;
        
        // Calculate collision impulse (elastic collision)
        const restitution = 0.9; // Slight energy loss for realism
        const impulse = (2 * dotProduct) / (this.mass + other.mass) * restitution;
        
        // Update velocities
        this.vx -= impulse * other.mass * nx;
        this.vy -= impulse * other.mass * ny;
        other.vx += impulse * this.mass * nx;
        other.vy += impulse * this.mass * ny;
    }
    
    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 2;
        ctx.stroke();
    }
}

// Create balls with different colors
const balls = [
    new Ball(200, 200, 25, 'red', 3, 4),
    new Ball(400, 300, 30, 'blue', -4, 3),
    new Ball(600, 150, 28, 'green', 2, -5),
    new Ball(300, 400, 27, 'orange', -3, -4),
    new Ball(500, 250, 26, 'white', 5, 2),
    // 10 additional green balls
    new Ball(150, 100, 24, 'green', 4, 3),
    new Ball(250, 350, 23, 'green', -3, 5),
    new Ball(450, 180, 25, 'green', 3, -4),
    new Ball(550, 320, 24, 'green', -5, -3),
    new Ball(350, 150, 26, 'green', 2, 4),
    new Ball(650, 250, 23, 'green', -4, -2),
    new Ball(180, 280, 25, 'green', 5, -3),
    new Ball(420, 450, 24, 'green', -2, 4),
    new Ball(580, 380, 26, 'green', 3, 3),
    new Ball(320, 220, 23, 'green', -3, -4)
];

// Draw rectangle border
function drawRectangle() {
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 3;
    ctx.strokeRect(rectX, rectY, rectWidth, rectHeight);
}

// Check collisions between all balls
function checkCollisions() {
    for (let i = 0; i < balls.length; i++) {
        for (let j = i + 1; j < balls.length; j++) {
            balls[i].checkCollision(balls[j]);
        }
    }
}

// Animation loop
function animate() {
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Check collisions first
    checkCollisions();
    
    // Update and draw each ball
    balls.forEach(ball => {
        ball.update();
        ball.draw();
    });
    
    // Continue animation
    requestAnimationFrame(animate);
}

// Start animation
animate();

