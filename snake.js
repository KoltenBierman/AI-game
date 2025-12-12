// Snake Game
const canvas = document.getElementById('snake-game');
const ctx = canvas.getContext('2d');

// Game settings
const gridSize = 20;
const tileCount = canvas.width / gridSize;
const speedIncrement = 0.5;
const initialSpeed = 7;

// Game state
let snake = [];
let food = {};
let direction = 'right';
let nextDirection = 'right';
let score = 0;
let highScore = localStorage.getItem('snakeHighScore') || 0;
let gameOver = false;
let isPaused = false;
let gameLoopId = null;
let speed = initialSpeed;
let lastRenderTime = 0;
let gameStart = false;

// Initialize the game
function init() {
    // Set up the canvas
    canvas.width = 400;
    canvas.height = 400;
    
    // Set up event listeners
    document.addEventListener('keydown', handleKeyPress);
    document.getElementById('startBtn').addEventListener('click', startGame);
    document.getElementById('pauseBtn').addEventListener('click', togglePause);
    document.getElementById('restartBtn').addEventListener('click', startGame);
    
    // Initialize the game
    resetGame();
    updateHighScoreDisplay();
    
    // Initial draw
    draw();
    
    // Show game over screen initially
    document.querySelector('.game-over').style.display = 'flex';
}

// Reset the game state
function resetGame() {
    // Reset snake
    snake = [
        {x: 5, y: 10},
        {x: 4, y: 10},
        {x: 3, y: 10}
    ];
    
    // Reset direction
    direction = 'right';
    nextDirection = 'right';
    
    // Reset score and speed
    score = 0;
    speed = initialSpeed;
    
    // Generate initial food
    generateFood();
    
    // Reset game state
    gameOver = false;
    isPaused = false;
    
    // Update UI
    document.getElementById('score').textContent = score;
    document.getElementById('pauseBtn').textContent = 'Pause';
    document.querySelector('.game-over').style.display = 'none';
}

// Start the game
function startGame() {
    if (gameLoopId) {
        cancelAnimationFrame(gameLoopId);
    }
    
    resetGame();
    gameStart = true;
    lastRenderTime = 0;
    gameLoop(0);
    document.getElementById('startBtn').disabled = true;
    document.getElementById('pauseBtn').disabled = false;
}

// Toggle pause state
function togglePause() {
    if (!gameStart) return;
    
    isPaused = !isPaused;
    document.getElementById('pauseBtn').textContent = isPaused ? 'Resume' : 'Pause';
    
    if (!isPaused && !gameOver) {
        lastRenderTime = performance.now();
        gameLoop(performance.now());
    }
}

// Handle keyboard input
function handleKeyPress(e) {
    // Prevent default behavior for arrow keys and space
    if ([32, 37, 38, 39, 40, 80, 82].includes(e.keyCode)) {
        e.preventDefault();
    }
    
    // Only change direction if the game is running and not paused
    if (!gameStart || isPaused || gameOver) {
        if (e.keyCode === 80) { // P key
            togglePause();
        } else if (e.keyCode === 82) { // R key
            startGame();
        }
        return;
    }
    
    // Handle direction changes
    switch (e.keyCode) {
        case 37: // Left arrow
            if (direction !== 'right') nextDirection = 'left';
            break;
        case 38: // Up arrow
            if (direction !== 'down') nextDirection = 'up';
            break;
        case 39: // Right arrow
            if (direction !== 'left') nextDirection = 'right';
            break;
        case 40: // Down arrow
            if (direction !== 'up') nextDirection = 'down';
            break;
        case 80: // P key
            togglePause();
            break;
        case 82: // R key
            startGame();
            break;
    }
}

// Generate food at a random position
function generateFood() {
    let newFood;
    let isOnSnake = true;
    
    // Keep generating new food position until it's not on the snake
    while (isOnSnake) {
        newFood = {
            x: Math.floor(Math.random() * tileCount),
            y: Math.floor(Math.random() * tileCount)
        };
        
        isOnSnake = snake.some(segment => 
            segment.x === newFood.x && segment.y === newFood.y
        );
    }
    
    food = newFood;
}

// Update game state
function update() {
    // Update direction
    direction = nextDirection;
    
    // Get the head of the snake
    const head = {x: snake[0].x, y: snake[0].y};
    
    // Move the head based on direction
    switch (direction) {
        case 'up':
            head.y--;
            break;
        case 'down':
            head.y++;
            break;
        case 'left':
            head.x--;
            break;
        case 'right':
            head.x++;
            break;
    }
    
    // Check for wall collision
    if (head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount) {
        gameOver = true;
        return;
    }
    
    // Check for self collision
    for (let i = 0; i < snake.length; i++) {
        if (head.x === snake[i].x && head.y === snake[i].y) {
            gameOver = true;
            return;
        }
    }
    
    // Add new head
    snake.unshift(head);
    
    // Check for food collision
    if (head.x === food.x && head.y === food.y) {
        // Increase score
        score += 10;
        document.getElementById('score').textContent = score;
        
        // Update high score if needed
        if (score > highScore) {
            highScore = score;
            localStorage.setItem('snakeHighScore', highScore);
            updateHighScoreDisplay();
        }
        
        // Increase speed
        speed += speedIncrement;
        
        // Generate new food
        generateFood();
    } else {
        // Remove tail if no food was eaten
        snake.pop();
    }
}

// Draw the game
function draw() {
    // Clear the canvas
    ctx.fillStyle = '#111';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw grid
    drawGrid();
    
    // Draw snake
    drawSnake();
    
    // Draw food
    drawFood();
    
    // Draw score
    drawScore();
}

// Draw the grid
function drawGrid() {
    ctx.strokeStyle = '#1a1a1a';
    ctx.lineWidth = 0.5;
    
    // Vertical lines
    for (let x = 0; x < canvas.width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
    }
    
    // Horizontal lines
    for (let y = 0; y < canvas.height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
    }
}

// Draw the snake
function drawSnake() {
    // Draw each segment of the snake
    snake.forEach((segment, index) => {
        // Head is a different color
        if (index === 0) {
            ctx.fillStyle = '#4CAF50'; // Green head
        } else {
            // Gradient from light green to dark green
            const gradient = ctx.createLinearGradient(
                segment.x * gridSize, 
                segment.y * gridSize, 
                (segment.x + 1) * gridSize, 
                (segment.y + 1) * gridSize
            );
            gradient.addColorStop(0, '#4CAF50');
            gradient.addColorStop(1, '#2E7D32');
            ctx.fillStyle = gradient;
        }
        
        // Draw the segment
        ctx.fillRect(
            segment.x * gridSize, 
            segment.y * gridSize, 
            gridSize - 1, 
            gridSize - 1
        );
        
        // Add a border to each segment
        ctx.strokeStyle = '#1B5E20';
        ctx.lineWidth = 1;
        ctx.strokeRect(
            segment.x * gridSize, 
            segment.y * gridSize, 
            gridSize - 1, 
            gridSize - 1
        );
        
        // Add eyes to the head
        if (index === 0) {
            const eyeSize = gridSize / 5;
            const eyeOffset = gridSize / 3;
            
            // Eyes
            ctx.fillStyle = '#000';
            
            // Left eye
            if (direction === 'right') {
                // Looking right
                ctx.fillRect(
                    segment.x * gridSize + gridSize - eyeOffset - eyeSize/2,
                    segment.y * gridSize + eyeOffset - eyeSize/2,
                    eyeSize,
                    eyeSize
                );
                // Right eye
                ctx.fillRect(
                    segment.x * gridSize + gridSize - eyeOffset - eyeSize/2,
                    segment.y * gridSize + gridSize - eyeOffset - eyeSize/2,
                    eyeSize,
                    eyeSize
                );
            } else if (direction === 'left') {
                // Looking left
                ctx.fillRect(
                    segment.x * gridSize + eyeOffset - eyeSize/2,
                    segment.y * gridSize + eyeOffset - eyeSize/2,
                    eyeSize,
                    eyeSize
                );
                // Right eye
                ctx.fillRect(
                    segment.x * gridSize + eyeOffset - eyeSize/2,
                    segment.y * gridSize + gridSize - eyeOffset - eyeSize/2,
                    eyeSize,
                    eyeSize
                );
            } else if (direction === 'up') {
                // Looking up
                ctx.fillRect(
                    segment.x * gridSize + eyeOffset - eyeSize/2,
                    segment.y * gridSize + eyeOffset - eyeSize/2,
                    eyeSize,
                    eyeSize
                );
                // Right eye
                ctx.fillRect(
                    segment.x * gridSize + gridSize - eyeOffset - eyeSize/2,
                    segment.y * gridSize + eyeOffset - eyeSize/2,
                    eyeSize,
                    eyeSize
                );
            } else { // down
                // Looking down
                ctx.fillRect(
                    segment.x * gridSize + eyeOffset - eyeSize/2,
                    segment.y * gridSize + gridSize - eyeOffset - eyeSize/2,
                    eyeSize,
                    eyeSize
                );
                // Right eye
                ctx.fillRect(
                    segment.x * gridSize + gridSize - eyeOffset - eyeSize/2,
                    segment.y * gridSize + gridSize - eyeOffset - eyeSize/2,
                    eyeSize,
                    eyeSize
                );
            }
        }
    });
}

// Draw the food
function drawFood() {
    // Create gradient for the food
    const gradient = ctx.createRadialGradient(
        food.x * gridSize + gridSize/2,
        food.y * gridSize + gridSize/2,
        0,
        food.x * gridSize + gridSize/2,
        food.y * gridSize + gridSize/2,
        gridSize/2
    );
    gradient.addColorStop(0, '#FF5252');
    gradient.addColorStop(1, '#D32F2F');
    
    // Draw the food
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(
        food.x * gridSize + gridSize/2,
        food.y * gridSize + gridSize/2,
        gridSize/2 - 2,
        0,
        Math.PI * 2
    );
    ctx.fill();
    
    // Add a highlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.beginPath();
    ctx.arc(
        food.x * gridSize + gridSize/3,
        food.y * gridSize + gridSize/3,
        gridSize/6,
        0,
        Math.PI * 2
    );
    ctx.fill();
}

// Draw the score
function drawScore() {
    ctx.fillStyle = '#fff';
    ctx.font = '14px "Press Start 2P", cursive';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(`Score: ${score}`, 10, 10);
}

// Update the high score display
function updateHighScoreDisplay() {
    document.getElementById('high-score').textContent = highScore;
}

// Game over
function endGame() {
    gameOver = true;
    gameStart = false;
    document.getElementById('finalScore').textContent = score;
    document.querySelector('.game-over').style.display = 'flex';
    document.getElementById('startBtn').disabled = false;
    document.getElementById('pauseBtn').disabled = true;
    
    // Cancel the game loop
    if (gameLoopId) {
        cancelAnimationFrame(gameLoopId);
        gameLoopId = null;
    }
}

// Main game loop
function gameLoop(timestamp) {
    if (gameOver) {
        endGame();
        return;
    }
    
    if (isPaused) {
        gameLoopId = requestAnimationFrame(gameLoop);
        return;
    }
    
    // Calculate time since last frame
    const deltaTime = timestamp - lastRenderTime;
    
    // Only update the game at the specified speed
    if (deltaTime > 1000 / speed) {
        update();
        lastRenderTime = timestamp;
    }
    
    // Always draw, but only update at the specified speed
    draw();
    
    // Continue the game loop
    gameLoopId = requestAnimationFrame(gameLoop);
}

// Initialize the game when the page loads
window.addEventListener('load', init);
