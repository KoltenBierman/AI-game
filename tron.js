// Tron Light Cycle Game
document.addEventListener('DOMContentLoaded', () => {
    // Game canvas and context
    const canvas = document.getElementById('tron-canvas');
    const ctx = canvas.getContext('2d');
    
    // Game settings
    const GRID_SIZE = 10;
    const GRID_WIDTH = Math.floor(canvas.width / GRID_SIZE);
    const GRID_HEIGHT = Math.floor(canvas.height / GRID_SIZE);
    const FPS = 15;
    const INITIAL_SPEED = 100; // ms per move
    
    // Game state
    let gameRunning = false;
    let gamePaused = false;
    let gameOver = false;
    let animationId = null;
    let lastTime = 0;
    let speed = INITIAL_SPEED;
    let round = 1;
    const bestOf = 3;
    let scores = { player1: 0, player2: 0 };
    
    // Players
    const player1 = {
        x: Math.floor(GRID_WIDTH * 0.25),
        y: Math.floor(GRID_HEIGHT / 2),
        dx: 1,
        dy: 0,
        color: '#3498db',
        trail: [],
        maxTrail: 100,
        isAlive: true,
        controls: {
            up: 'KeyW',
            left: 'KeyA',
            down: 'KeyS',
            right: 'KeyD'
        }
    };
    
    const player2 = {
        x: Math.floor(GRID_WIDTH * 0.75),
        y: Math.floor(GRID_HEIGHT / 2),
        dx: -1,
        dy: 0,
        color: '#e74c3c',
        trail: [],
        maxTrail: 100,
        isAlive: true,
        controls: {
            up: 'ArrowUp',
            left: 'ArrowLeft',
            down: 'ArrowDown',
            right: 'ArrowRight'
        }
    };
    
    // Initialize the game
    function init() {
        // Reset player positions and trails
        resetPlayers();
        
        // Reset game state
        gameRunning = false;
        gamePaused = false;
        gameOver = false;
        speed = INITIAL_SPEED;
        
        // Update UI
        updateScores();
        updateRound();
        
        // Draw the initial game state
        draw();
        
        // Add event listeners
        addEventListeners();
    }
    
    // Reset player positions and trails
    function resetPlayers() {
        // Player 1 (left side)
        player1.x = Math.floor(GRID_WIDTH * 0.25);
        player1.y = Math.floor(GRID_HEIGHT / 2);
        player1.dx = 1;
        player1.dy = 0;
        player1.trail = [];
        player1.isAlive = true;
        
        // Player 2 (right side)
        player2.x = Math.floor(GRID_WIDTH * 0.75);
        player2.y = Math.floor(GRID_HEIGHT / 2);
        player2.dx = -1;
        player2.dy = 0;
        player2.trail = [];
        player2.isAlive = true;
    }
    
    // Add event listeners
    function addEventListeners() {
        // Keyboard controls
        document.addEventListener('keydown', handleKeyDown);
        
        // Game controls
        document.getElementById('newRoundBtn').addEventListener('click', startNewRound);
        document.getElementById('mainMenuBtn').addEventListener('click', goToMainMenu);
    }
    
    // Handle keyboard input
    function handleKeyDown(e) {
        // Prevent default behavior for game controls
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyW', 'KeyA', 'KeyS', 'KeyD', 'Space', 'KeyR'].includes(e.code)) {
            e.preventDefault();
        }
        
        // Game controls
        if (e.code === 'Space') {
            if (!gameRunning) {
                startGame();
            } else if (!gameOver) {
                togglePause();
            }
        } else if (e.code === 'KeyR' && gameRunning) {
            resetGame();
        }
        
        // Don't process movement if game is not running or is paused
        if (!gameRunning || gamePaused || gameOver) return;
        
        // Player 1 controls (WASD)
        if (e.code === player1.controls.up && player1.dy !== 1) {
            player1.dx = 0;
            player1.dy = -1;
        } else if (e.code === player1.controls.down && player1.dy !== -1) {
            player1.dx = 0;
            player1.dy = 1;
        } else if (e.code === player1.controls.left && player1.dx !== 1) {
            player1.dx = -1;
            player1.dy = 0;
        } else if (e.code === player1.controls.right && player1.dx !== -1) {
            player1.dx = 1;
            player1.dy = 0;
        }
        
        // Player 2 controls (Arrow keys)
        if (e.code === player2.controls.up && player2.dy !== 1) {
            player2.dx = 0;
            player2.dy = -1;
        } else if (e.code === player2.controls.down && player2.dy !== -1) {
            player2.dx = 0;
            player2.dy = 1;
        } else if (e.code === player2.controls.left && player2.dx !== 1) {
            player2.dx = -1;
            player2.dy = 0;
        } else if (e.code === player2.controls.right && player2.dx !== -1) {
            player2.dx = 1;
            player2.dy = 0;
        }
    }
    
    // Start the game
    function startGame() {
        if (!gameRunning) {
            gameRunning = true;
            gamePaused = false;
            gameOver = false;
            lastTime = 0;
            
            // Start the game loop
            animationId = requestAnimationFrame(gameLoop);
            
            // Hide game over screen
            document.getElementById('gameOver').style.display = 'none';
        }
    }
    
    // Toggle pause
    function togglePause() {
        if (!gameRunning) return;
        
        gamePaused = !gamePaused;
        
        if (!gamePaused) {
            // Resume game
            lastTime = performance.now();
            animationId = requestAnimationFrame(gameLoop);
        } else {
            // Pause game
            cancelAnimationFrame(animationId);
        }
    }
    
    // Reset the current round
    function resetGame() {
        // Cancel any running animation
        if (animationId) {
            cancelAnimationFrame(animationId);
            animationId = null;
        }
        
        // Reset players
        resetPlayers();
        
        // Reset game state
        gameRunning = false;
        gamePaused = false;
        gameOver = false;
        
        // Redraw the game
        draw();
        
        // Hide game over screen
        document.getElementById('gameOver').style.display = 'none';
    }
    
    // Start a new round
    function startNewRound() {
        // Check if we have a winner
        if (scores.player1 >= Math.ceil(bestOf / 2) || scores.player2 >= Math.ceil(bestOf / 2)) {
            // Reset scores for a new match
            scores = { player1: 0, player2: 0 };
            round = 1;
        } else {
            round++;
        }
        
        // Update UI
        updateRound();
        updateScores();
        
        // Reset and start a new game
        resetGame();
        startGame();
    }
    
    // Go to main menu
    function goToMainMenu() {
        // Reset scores and round
        scores = { player1: 0, player2: 0 };
        round = 1;
        
        // Update UI
        updateRound();
        updateScores();
        
        // Go back to main menu
        window.location.href = 'index.html';
    }
    
    // Update game state
    function update() {
        // Move players
        if (player1.isAlive) movePlayer(player1);
        if (player2.isAlive) movePlayer(player2);
        
        // Check for collisions
        checkCollisions();
        
        // Check if game is over
        if ((!player1.isAlive || !player2.isAlive) && !gameOver) {
            endGame();
        }
    }
    
    // Move a player
    function movePlayer(player) {
        // Add current position to trail
        player.trail.push({ x: player.x, y: player.y });
        
        // Limit trail length
        if (player.trail.length > player.maxTrail) {
            player.trail.shift();
        }
        
        // Update position
        player.x += player.dx;
        player.y += player.dy;
    }
    
    // Check for collisions
    function checkCollisions() {
        // Check wall collisions
        if (player1.isAlive) {
            if (player1.x < 0 || player1.x >= GRID_WIDTH || player1.y < 0 || player1.y >= GRID_HEIGHT) {
                player1.isAlive = false;
            }
        }
        
        if (player2.isAlive) {
            if (player2.x < 0 || player2.x >= GRID_WIDTH || player2.y < 0 || player2.y >= GRID_HEIGHT) {
                player2.isAlive = false;
            }
        }
        
        // Check trail collisions
        if (player1.isAlive) {
            // Check if player1 hit player2's trail
            if (isPointInTrail(player1.x, player1.y, player2.trail)) {
                player1.isAlive = false;
            }
            
            // Check if player1 hit their own trail
            if (isPointInTrail(player1.x, player1.y, player1.trail.slice(0, -1))) {
                player1.isAlive = false;
            }
            
            // Check if players collided with each other
            if (player2.isAlive && player1.x === player2.x && player1.y === player2.y) {
                player1.isAlive = false;
                player2.isAlive = false;
            }
        }
        
        if (player2.isAlive) {
            // Check if player2 hit player1's trail
            if (isPointInTrail(player2.x, player2.y, player1.trail)) {
                player2.isAlive = false;
            }
            
            // Check if player2 hit their own trail
            if (isPointInTrail(player2.x, player2.y, player2.trail.slice(0, -1))) {
                player2.isAlive = false;
            }
        }
    }
    
    // Check if a point is in a trail
    function isPointInTrail(x, y, trail) {
        return trail.some(point => point.x === x && point.y === y);
    }
    
    // End the game
    function endGame() {
        gameOver = true;
        
        // Determine the winner
        let winner = null;
        if (!player1.isAlive && !player2.isAlive) {
            // Draw
            document.getElementById('winner').textContent = 'Draw!';
            document.getElementById('winner').style.color = '#f1c40f';
        } else if (player1.isAlive) {
            // Player 1 wins
            winner = 'player1';
            scores.player1++;
            document.getElementById('winner').textContent = 'Player 1 Wins!';
            document.getElementById('winner').style.color = player1.color;
        } else {
            // Player 2 wins
            winner = 'player2';
            scores.player2++;
            document.getElementById('winner').textContent = 'Player 2 Wins!';
            document.getElementById('winner').style.color = player2.color;
        }
        
        // Update scores
        updateScores();
        
        // Show game over screen
        document.getElementById('final-score').textContent = `${scores.player1} - ${scores.player2}`;
        document.getElementById('gameOver').style.display = 'flex';
        
        // Check if the match is over
        if (scores.player1 >= Math.ceil(bestOf / 2) || scores.player2 >= Math.ceil(bestOf / 2)) {
            document.getElementById('newRoundBtn').textContent = 'New Match';
        } else {
            document.getElementById('newRoundBtn').textContent = 'Next Round';
        }
    }
    
    // Draw the game
    function draw() {
        // Clear the canvas
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Draw grid (subtle)
        drawGrid();
        
        // Draw trails
        drawTrail(player1);
        drawTrail(player2);
        
        // Draw players
        if (player1.isAlive) {
            drawPlayer(player1);
        }
        
        if (player2.isAlive) {
            drawPlayer(player2);
        }
        
        // Draw game over effect if game is over
        if (gameOver) {
            drawGameOver();
        }
    }
    
    // Draw the grid
    function drawGrid() {
        ctx.strokeStyle = '#111';
        ctx.lineWidth = 0.5;
        
        // Vertical lines
        for (let x = 0; x < canvas.width; x += GRID_SIZE) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, canvas.height);
            ctx.stroke();
        }
        
        // Horizontal lines
        for (let y = 0; y < canvas.height; y += GRID_SIZE) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(canvas.width, y);
            ctx.stroke();
        }
    }
    
    // Draw a player's trail
    function drawTrail(player) {
        if (player.trail.length === 0) return;
        
        // Draw a gradient for the trail
        const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
        gradient.addColorStop(0, player.color);
        gradient.addColorStop(1, player.color + '80'); // Add some transparency
        
        ctx.fillStyle = gradient;
        
        // Draw each segment of the trail
        player.trail.forEach((point, index) => {
            // Calculate opacity based on position in trail (fade out)
            const alpha = 0.3 + (index / player.trail.length) * 0.7;
            ctx.globalAlpha = alpha;
            
            // Draw the trail segment
            ctx.fillRect(
                point.x * GRID_SIZE,
                point.y * GRID_SIZE,
                GRID_SIZE,
                GRID_SIZE
            );
        });
        
        // Reset global alpha
        ctx.globalAlpha = 1;
    }
    
    // Draw a player
    function drawPlayer(player) {
        // Draw the player's head
        ctx.fillStyle = player.color;
        ctx.fillRect(
            player.x * GRID_SIZE,
            player.y * GRID_SIZE,
            GRID_SIZE,
            GRID_SIZE
        );
        
        // Add a highlight to the player
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.fillRect(
            player.x * GRID_SIZE + 2,
            player.y * GRID_SIZE + 2,
            GRID_SIZE - 4,
            GRID_SIZE - 4
        );
    }
    
    // Draw game over effect
    function drawGameOver() {
        // Darken the screen
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    
    // Update the round display
    function updateRound() {
        document.getElementById('round').textContent = round;
        document.getElementById('best-of').textContent = bestOf;
    }
    
    // Update the score display
    function updateScores() {
        document.getElementById('player1-score').textContent = scores.player1;
        document.getElementById('player2-score').textContent = scores.player2;
    }
    
    // Main game loop
    function gameLoop(timestamp) {
        // Calculate delta time
        const deltaTime = timestamp - lastTime;
        
        // Only update at the specified speed
        if (deltaTime > speed) {
            update();
            lastTime = timestamp - (deltaTime % speed);
        }
        
        // Always draw
        draw();
        
        // Continue the game loop if the game is still running
        if (gameRunning && !gamePaused && !gameOver) {
            animationId = requestAnimationFrame(gameLoop);
        }
    }
    
    // Initialize the game
    init();
});
