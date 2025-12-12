// Tetris Game
const canvas = document.getElementById('tetris');
const ctx = canvas.getContext('2d');
const nextPieceCanvas = document.getElementById('nextPieceCanvas');
const nextPieceCtx = nextPieceCanvas.getContext('2d');

// Scale the canvas
const scale = 20;
const rows = canvas.height / scale;
const columns = canvas.width / scale;

// Game state
let score = 0;
let level = 1;
let lines = 0;
let gameOver = false;
let isPaused = false;
let dropCounter = 0;
let dropInterval = 1000; // Start with 1 second drop interval
let lastTime = 0;
let gameLoopId = null;

// Game elements
let board = createMatrix(columns, rows);
let piece = null;
let nextPiece = null;

// Tetromino shapes with colors
const colors = [
    null,
    '#FF0D72', // T
    '#0DC2FF', // J
    '#0DFF72', // L
    '#F538FF', // O
    '#FF8E0D', // S
    '#FFE138', // Z
    '#3877FF'  // I
];

// Tetromino shapes
const shapes = [
    null,
    [  // T
        [0, 0, 0],
        [1, 1, 1],
        [0, 1, 0]
    ],
    [  // J
        [0, 0, 0],
        [2, 2, 2],
        [0, 0, 2]
    ],
    [  // L
        [0, 0, 0],
        [3, 3, 3],
        [3, 0, 0]
    ],
    [  // O
        [4, 4],
        [4, 4]
    ],
    [  // S
        [0, 0, 0],
        [0, 5, 5],
        [5, 5, 0]
    ],
    [  // Z
        [0, 0, 0],
        [6, 6, 0],
        [0, 6, 6]
    ],
    [  // I
        [0, 0, 0, 0],
        [7, 7, 7, 7],
        [0, 0, 0, 0],
        [0, 0, 0, 0]
    ]
];

// Create a matrix of zeros
function createMatrix(w, h) {
    const matrix = [];
    while (h--) {
        matrix.push(new Array(w).fill(0));
    }
    return matrix;
}

// Create a new piece
function createPiece(type) {
    const shape = shapes[type];
    return {
        pos: {x: Math.floor(columns / 2) - Math.floor(shape[0].length / 2), y: 0},
        matrix: shape,
        type: type
    };
}

// Draw the game board
function draw() {
    // Clear the canvas
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw the board
    drawMatrix(board, {x: 0, y: 0});
    
    // Draw the current piece
    if (piece) {
        drawMatrix(piece.matrix, piece.pos);
    }
}

// Draw a matrix (piece or board)
function drawMatrix(matrix, offset) {
    matrix.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value !== 0) {
                ctx.fillStyle = colors[value];
                ctx.fillRect(
                    (x + offset.x) * scale,
                    (y + offset.y) * scale,
                    scale - 1,
                    scale - 1
                );
                
                // Add some styling to the blocks
                ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
                ctx.lineWidth = 2;
                ctx.strokeRect(
                    (x + offset.x) * scale,
                    (y + offset.y) * scale,
                    scale - 1,
                    scale - 1
                );
            }
        });
    });
}

// Draw the next piece preview
function drawNextPiece() {
    nextPieceCtx.fillStyle = '#000';
    nextPieceCtx.fillRect(0, 0, nextPieceCanvas.width, nextPieceCanvas.height);
    
    if (nextPiece) {
        nextPieceCtx.save();
        const blockSize = nextPieceCanvas.width / 4;
        const offsetX = (nextPieceCanvas.width - nextPiece.matrix[0].length * blockSize) / 2;
        const offsetY = (nextPieceCanvas.height - nextPiece.matrix.length * blockSize) / 2;
        
        nextPiece.matrix.forEach((row, y) => {
            row.forEach((value, x) => {
                if (value !== 0) {
                    nextPieceCtx.fillStyle = colors[value];
                    nextPieceCtx.fillRect(
                        offsetX + x * blockSize,
                        offsetY + y * blockSize,
                        blockSize - 1,
                        blockSize - 1
                    );
                    
                    nextPieceCtx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
                    nextPieceCtx.strokeRect(
                        offsetX + x * blockSize,
                        offsetY + y * blockSize,
                        blockSize - 1,
                        blockSize - 1
                    );
                }
            });
        });
        nextPieceCtx.restore();
    }
}

// Merge the piece with the board
function merge() {
    piece.matrix.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value !== 0) {
                board[y + piece.pos.y][x + piece.pos.x] = piece.type;
            }
        });
    });
}

// Check for collisions
function collide() {
    const [m, o] = [piece.matrix, piece.pos];
    for (let y = 0; y < m.length; ++y) {
        for (let x = 0; x < m[y].length; ++x) {
            if (m[y][x] !== 0 &&
                (board[y + o.y] === undefined ||
                 board[y + o.y][x + o.x] === undefined ||
                 board[y + o.y][x + o.x] !== 0)) {
                return true;
            }
        }
    }
    return false;
}

// Rotate the piece
function rotate() {
    const N = piece.matrix.length;
    const rotated = [];
    
    // Create empty matrix
    for (let i = 0; i < N; ++i) {
        rotated[i] = new Array(N).fill(0);
    }
    
    // Rotate 90 degrees clockwise
    for (let y = 0; y < N; ++y) {
        for (let x = 0; x < N; ++x) {
            rotated[x][N - 1 - y] = piece.matrix[y][x];
        }
    }
    
    const previousMatrix = piece.matrix;
    piece.matrix = rotated;
    
    // If rotation causes collision, revert
    if (collide()) {
        piece.matrix = previousMatrix;
        return false;
    }
    
    return true;
}

// Move the piece
function movePiece(dir) {
    piece.pos.x += dir;
    if (collide()) {
        piece.pos.x -= dir;
        return false;
    }
    return true;
}

// Drop the piece
function dropPiece() {
    piece.pos.y++;
    if (collide()) {
        piece.pos.y--;
        merge();
        clearLines();
        resetPiece();
        if (collide()) {
            gameOver = true;
        }
        return false;
    }
    return true;
}

// Hard drop the piece
function hardDrop() {
    while (dropPiece()) {
        // Keep dropping until collision
    }
}

// Reset the piece to the top
function resetPiece() {
    piece = nextPiece;
    nextPiece = createPiece(Math.floor(Math.random() * 7) + 1);
    drawNextPiece();
}

// Clear completed lines
function clearLines() {
    let linesCleared = 0;
    
    outer: for (let y = board.length - 1; y >= 0; --y) {
        for (let x = 0; x < board[y].length; ++x) {
            if (board[y][x] === 0) {
                continue outer;
            }
        }
        
        // Remove the line and add a new empty line at the top
        const row = board.splice(y, 1)[0].fill(0);
        board.unshift(row);
        ++y;
        
        linesCleared++;
    }
    
    // Update score
    if (linesCleared > 0) {
        // Score based on number of lines cleared and level
        const linePoints = [0, 40, 100, 300, 1200]; // Points for 0, 1, 2, 3, 4 lines
        score += linePoints[linesCleared] * level;
        lines += linesCleared;
        
        // Level up every 10 lines
        const newLevel = Math.floor(lines / 10) + 1;
        if (newLevel > level) {
            level = newLevel;
            // Increase speed (decrease drop interval)
            dropInterval = Math.max(100, 1000 - (level - 1) * 100);
        }
        
        updateScore();
    }
}

// Update the score display
function updateScore() {
    document.getElementById('score').textContent = score;
    document.getElementById('level').textContent = level;
    document.getElementById('lines').textContent = lines;
}

// Game loop
function gameLoop(time = 0) {
    if (gameOver) {
        endGame();
        return;
    }
    
    if (isPaused) {
        gameLoopId = requestAnimationFrame(gameLoop);
        return;
    }
    
    const deltaTime = time - lastTime;
    lastTime = time;
    
    dropCounter += deltaTime;
    if (dropCounter > dropInterval) {
        dropPiece();
        dropCounter = 0;
    }
    
    draw();
    gameLoopId = requestAnimationFrame(gameLoop);
}

// Start the game
function startGame() {
    // Reset game state
    board = createMatrix(columns, rows);
    score = 0;
    level = 1;
    lines = 0;
    dropInterval = 1000;
    gameOver = false;
    isPaused = false;
    
    // Create initial pieces
    nextPiece = createPiece(Math.floor(Math.random() * 7) + 1);
    resetPiece();
    
    // Update UI
    updateScore();
    document.getElementById('startBtn').disabled = true;
    document.getElementById('pauseBtn').disabled = false;
    document.querySelector('.game-over').style.display = 'none';
    
    // Start the game loop
    if (gameLoopId) {
        cancelAnimationFrame(gameLoopId);
    }
    lastTime = 0;
    dropCounter = 0;
    gameLoop();
}

// Pause/resume the game
function togglePause() {
    isPaused = !isPaused;
    document.getElementById('pauseBtn').textContent = isPaused ? 'Resume' : 'Pause';
    
    if (!isPaused) {
        lastTime = performance.now();
        dropCounter = 0;
    }
}

// End the game
function endGame() {
    cancelAnimationFrame(gameLoopId);
    document.getElementById('finalScore').textContent = score;
    document.querySelector('.game-over').style.display = 'flex';
    document.getElementById('startBtn').disabled = false;
    document.getElementById('pauseBtn').disabled = true;
}

// Initialize the game
function init() {
    // Set up event listeners
    document.addEventListener('keydown', event => {
        if (gameOver || isPaused) return;
        
        switch (event.keyCode) {
            case 37: // Left arrow
                movePiece(-1);
                break;
            case 39: // Right arrow
                movePiece(1);
                break;
            case 40: // Down arrow
                dropPiece();
                dropCounter = 0;
                break;
            case 38: // Up arrow
                rotate();
                break;
            case 32: // Space
                hardDrop();
                break;
        }
    });
    
    // Button event listeners
    document.getElementById('startBtn').addEventListener('click', startGame);
    document.getElementById('pauseBtn').addEventListener('click', togglePause);
    document.getElementById('restartBtn').addEventListener('click', startGame);
    
    // Initial draw
    draw();
    drawNextPiece();
    
    // Show game over screen initially
    document.querySelector('.game-over').style.display = 'flex';
}

// Start the game when the page loads
window.addEventListener('load', init);
