class PacKiroGame {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.startScreen = document.getElementById('startScreen');
        this.gameOverScreen = document.getElementById('gameOverScreen');
        this.scoreElement = document.getElementById('score');
        this.livesElement = document.getElementById('lives');
        this.finalScoreElement = document.getElementById('finalScore');
        this.warningMessage = document.getElementById('warningMessage');
        this.warningText = document.getElementById('warningText');
        
        // Game constants
        this.CELL_SIZE = 20;
        this.MAZE_WIDTH = 30;
        this.MAZE_HEIGHT = 22;
        this.PLAYER_SPEED = 8; // frames between moves
        this.GHOST_SPEED = 12; // frames between moves
        
        // Collectible emojis
        this.bonusEmoji = '🦄';
        this.penaltyEmoji = '👻';
        this.bonusPoints = 3;
        this.penaltyPoints = -5;
        
        // Special collectibles (separate from maze)
        this.specialCollectibles = [];
        
        // Game state
        this.gameState = 'start'; // 'start', 'playing', 'gameOver', 'levelComplete'
        this.score = 0;
        this.lives = 3;
        this.frameCount = 0;
        
        // Player
        this.player = {
            x: 1,
            y: 1,
            direction: { x: 0, y: 0 },
            nextDirection: { x: 0, y: 0 },
            moveTimer: 0,
            sprite: null
        };
        
        // Ghosts
        this.ghosts = [];
        
        // Maze template (original, never modified)
        this.originalMaze = this.createMazeTemplate();
        
        // Working maze (gets modified during gameplay)
        this.maze = [];
        
        this.init();
    }
    
    createMazeTemplate() {
        // Create maze template with VTEX letters in center
        const maze = [];
        
        // Initialize with dots everywhere
        for (let y = 0; y < this.MAZE_HEIGHT; y++) {
            maze[y] = [];
            for (let x = 0; x < this.MAZE_WIDTH; x++) {
                maze[y][x] = 0; // Dot
            }
        }
        
        // Create border walls
        for (let x = 0; x < this.MAZE_WIDTH; x++) {
            maze[0][x] = 1; // Top wall
            maze[this.MAZE_HEIGHT - 1][x] = 1; // Bottom wall
        }
        for (let y = 0; y < this.MAZE_HEIGHT; y++) {
            maze[y][0] = 1; // Left wall
            maze[y][this.MAZE_WIDTH - 1] = 1; // Right wall
        }
        
        // VTEX letters positioned in center of maze
        // Each letter is about 4 units wide and 6 units tall (smaller for compact area)
        const letterHeight = 6;
        const letterWidth = 4;
        const startY = Math.floor((this.MAZE_HEIGHT - letterHeight) / 2); // Center vertically
        const spacing = 1; // Reduced space between letters
        const totalWidth = 4 * letterWidth + 3 * spacing;
        const startX = Math.floor((this.MAZE_WIDTH - totalWidth) / 2); // Center horizontally
        
        // Letter V (x: startX to startX + letterWidth)
        this.drawLetterV(maze, startX, startY, letterWidth, letterHeight);
        
        // Letter T (x: startX + letterWidth + spacing)
        this.drawLetterT(maze, startX + letterWidth + spacing, startY, letterWidth, letterHeight);
        
        // Letter E (x: startX + 2 * (letterWidth + spacing))
        this.drawLetterE(maze, startX + 2 * (letterWidth + spacing), startY, letterWidth, letterHeight);
        
        // Letter X (x: startX + 3 * (letterWidth + spacing))
        this.drawLetterX(maze, startX + 3 * (letterWidth + spacing), startY, letterWidth, letterHeight);
        
        // Clear starting positions
        maze[1][1] = 2; // Player start (empty)
        maze[1][2] = 2; // Clear area around player
        maze[2][1] = 2;
        maze[2][2] = 2;
        
        // Ghost starting positions (bottom right area)
        maze[this.MAZE_HEIGHT - 2][this.MAZE_WIDTH - 2] = 2;
        maze[this.MAZE_HEIGHT - 2][this.MAZE_WIDTH - 3] = 2;
        maze[this.MAZE_HEIGHT - 3][this.MAZE_WIDTH - 2] = 2;
        maze[this.MAZE_HEIGHT - 3][this.MAZE_WIDTH - 3] = 2;
        
        return maze;
    }
    
    drawLetterV(maze, startX, startY, width, height) {
        // V shape: two diagonal lines meeting at bottom center
        for (let y = 0; y < height; y++) {
            // Left diagonal
            const leftX = startX + Math.floor(y * (width / 2) / height);
            if (leftX >= 0 && leftX < this.MAZE_WIDTH && startY + y >= 0 && startY + y < this.MAZE_HEIGHT) {
                maze[startY + y][leftX] = 1;
            }
            
            // Right diagonal
            const rightX = startX + width - 1 - Math.floor(y * (width / 2) / height);
            if (rightX >= 0 && rightX < this.MAZE_WIDTH && startY + y >= 0 && startY + y < this.MAZE_HEIGHT) {
                maze[startY + y][rightX] = 1;
            }
        }
    }
    
    drawLetterT(maze, startX, startY, width, height) {
        // T shape: horizontal line at top, vertical line in center
        // Top horizontal line
        for (let x = 0; x < width; x++) {
            if (startX + x >= 0 && startX + x < this.MAZE_WIDTH && startY >= 0 && startY < this.MAZE_HEIGHT) {
                maze[startY][startX + x] = 1;
            }
        }
        
        // Vertical line in center
        const centerX = startX + Math.floor(width / 2);
        for (let y = 0; y < height; y++) {
            if (centerX >= 0 && centerX < this.MAZE_WIDTH && startY + y >= 0 && startY + y < this.MAZE_HEIGHT) {
                maze[startY + y][centerX] = 1;
            }
        }
    }
    
    drawLetterE(maze, startX, startY, width, height) {
        // E shape: vertical line on left, three horizontal lines
        // Left vertical line
        for (let y = 0; y < height; y++) {
            if (startX >= 0 && startX < this.MAZE_WIDTH && startY + y >= 0 && startY + y < this.MAZE_HEIGHT) {
                maze[startY + y][startX] = 1;
            }
        }
        
        // Top horizontal line
        for (let x = 0; x < width; x++) {
            if (startX + x >= 0 && startX + x < this.MAZE_WIDTH && startY >= 0 && startY < this.MAZE_HEIGHT) {
                maze[startY][startX + x] = 1;
            }
        }
        
        // Middle horizontal line (shorter for compact design)
        const midY = startY + Math.floor(height / 2);
        for (let x = 0; x < width - 1; x++) {
            if (startX + x >= 0 && startX + x < this.MAZE_WIDTH && midY >= 0 && midY < this.MAZE_HEIGHT) {
                maze[midY][startX + x] = 1;
            }
        }
        
        // Bottom horizontal line
        for (let x = 0; x < width; x++) {
            if (startX + x >= 0 && startX + x < this.MAZE_WIDTH && startY + height - 1 >= 0 && startY + height - 1 < this.MAZE_HEIGHT) {
                maze[startY + height - 1][startX + x] = 1;
            }
        }
    }
    
    drawLetterX(maze, startX, startY, width, height) {
        // X shape: two diagonal lines crossing
        for (let y = 0; y < height; y++) {
            // Main diagonal (top-left to bottom-right)
            const diagX1 = startX + Math.floor(y * width / height);
            if (diagX1 >= 0 && diagX1 < this.MAZE_WIDTH && startY + y >= 0 && startY + y < this.MAZE_HEIGHT) {
                maze[startY + y][diagX1] = 1;
            }
            
            // Anti-diagonal (top-right to bottom-left)
            const diagX2 = startX + width - 1 - Math.floor(y * width / height);
            if (diagX2 >= 0 && diagX2 < this.MAZE_WIDTH && startY + y >= 0 && startY + y < this.MAZE_HEIGHT) {
                maze[startY + y][diagX2] = 1;
            }
        }
    }
    
    init() {
        this.loadPlayerSprite();
        this.resetGame();
        this.setupEventListeners();
        this.gameLoop();
    }
    
    loadPlayerSprite() {
        this.player.sprite = new Image();
        this.player.sprite.onload = () => {
            console.log('Kiro logo loaded successfully');
        };
        this.player.sprite.onerror = () => {
            console.log('Could not load kiro-logo.png, using default circle');
        };
        this.player.sprite.src = 'kiro-logo (1).png';
    }
    
    resetGame() {
        // Reset game state
        this.score = 0;
        this.lives = 3;
        this.frameCount = 0;
        
        // Reset player
        this.player.x = 1;
        this.player.y = 1;
        this.player.direction = { x: 0, y: 0 };
        this.player.nextDirection = { x: 0, y: 0 };
        this.player.moveTimer = 0;
        
        // Copy original maze to working maze
        this.maze = this.originalMaze.map(row => [...row]);
        
        // Place special collectibles
        this.placeSpecialCollectibles();
        
        this.updateUI();
    }
    
    placeSpecialCollectibles() {
        this.specialCollectibles = [];
        
        // Find all empty spaces (dots) in the maze for potential collectible placement
        const emptySpaces = [];
        for (let y = 1; y < this.MAZE_HEIGHT - 1; y++) {
            for (let x = 1; x < this.MAZE_WIDTH - 1; x++) {
                if (this.maze[y][x] === 0) { // Dot space
                    // Avoid placing near player start and ghost starts
                    const nearPlayerStart = (x <= 3 && y <= 3);
                    const nearGhostStart = (x >= this.MAZE_WIDTH - 4 && y >= this.MAZE_HEIGHT - 4);
                    
                    if (!nearPlayerStart && !nearGhostStart) {
                        emptySpaces.push({ x, y });
                    }
                }
            }
        }
        
        // Place bonus emojis (exactly 11 unicorns)
        const numBonusEmojis = Math.min(11, emptySpaces.length);
        for (let i = 0; i < numBonusEmojis; i++) {
            if (emptySpaces.length === 0) break;
            
            const randomIndex = Math.floor(Math.random() * emptySpaces.length);
            const pos = emptySpaces.splice(randomIndex, 1)[0];
            
            this.specialCollectibles.push({
                x: pos.x,
                y: pos.y,
                emoji: this.bonusEmoji,
                type: 'bonus',
                points: this.bonusPoints
            });
        }
        
        // Place penalty emojis (about 2-4 total)
        const numPenaltyEmojis = Math.min(3, Math.floor(emptySpaces.length * 0.02));
        for (let i = 0; i < numPenaltyEmojis; i++) {
            if (emptySpaces.length === 0) break;
            
            const randomIndex = Math.floor(Math.random() * emptySpaces.length);
            const pos = emptySpaces.splice(randomIndex, 1)[0];
            
            this.specialCollectibles.push({
                x: pos.x,
                y: pos.y,
                emoji: this.penaltyEmoji,
                type: 'penalty',
                points: this.penaltyPoints
            });
        }
        
        // Reset ghosts
        this.ghosts = [
            {
                x: this.MAZE_WIDTH - 2,
                y: this.MAZE_HEIGHT - 2,
                direction: { x: -1, y: 0 },
                moveTimer: 0,
                color: '#FF0000'
            },
            {
                x: this.MAZE_WIDTH - 3,
                y: this.MAZE_HEIGHT - 2,
                direction: { x: 0, y: -1 },
                moveTimer: 0,
                color: '#00FF00'
            },
            {
                x: this.MAZE_WIDTH - 2,
                y: this.MAZE_HEIGHT - 3,
                direction: { x: -1, y: 0 },
                moveTimer: 0,
                color: '#0000FF'
            }
        ];
        
        this.updateUI();
    }
    
    setupEventListeners() {
        document.addEventListener('keydown', (e) => {
            if (this.gameState === 'start' || this.gameState === 'gameOver') {
                if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
                    this.startGame();
                }
            } else if (this.gameState === 'playing') {
                this.handleInput(e.key);
            }
            e.preventDefault();
        });
    }
    
    startGame() {
        this.gameState = 'playing';
        this.startScreen.classList.add('hidden');
        this.gameOverScreen.classList.add('hidden');
        this.resetGame();
    }
    
    handleInput(key) {
        const directions = {
            'ArrowUp': { x: 0, y: -1 },
            'ArrowDown': { x: 0, y: 1 },
            'ArrowLeft': { x: -1, y: 0 },
            'ArrowRight': { x: 1, y: 0 }
        };
        
        if (directions[key]) {
            this.player.nextDirection = directions[key];
        }
    }
    
    update() {
        if (this.gameState !== 'playing') return;
        
        this.frameCount++;
        this.updatePlayer();
        this.updateGhosts();
        this.checkCollisions();
        this.checkWinCondition();
    }
    
    updatePlayer() {
        this.player.moveTimer++;
        
        if (this.player.moveTimer >= this.PLAYER_SPEED) {
            // Try to change direction if requested
            if (this.player.nextDirection.x !== 0 || this.player.nextDirection.y !== 0) {
                const nextX = this.player.x + this.player.nextDirection.x;
                const nextY = this.player.y + this.player.nextDirection.y;
                
                if (this.canMoveTo(nextX, nextY)) {
                    this.player.direction = { ...this.player.nextDirection };
                    this.player.nextDirection = { x: 0, y: 0 };
                }
            }
            
            // Move in current direction
            if (this.player.direction.x !== 0 || this.player.direction.y !== 0) {
                const nextX = this.player.x + this.player.direction.x;
                const nextY = this.player.y + this.player.direction.y;
                
                if (this.canMoveTo(nextX, nextY)) {
                    this.player.x = nextX;
                    this.player.y = nextY;
                    
                    // Collect dot
                    if (this.maze[this.player.y][this.player.x] === 0) {
                        this.maze[this.player.y][this.player.x] = 2; // Empty
                        this.score += 10;
                        this.updateUI();
                    }
                    
                    // Check for special collectibles
                    this.checkSpecialCollectibles();
                } else {
                    // Stop if can't move
                    this.player.direction = { x: 0, y: 0 };
                }
            }
            
            this.player.moveTimer = 0;
        }
    }
    
    updateGhosts() {
        this.ghosts.forEach(ghost => {
            ghost.moveTimer++;
            
            if (ghost.moveTimer >= this.GHOST_SPEED) {
                // Simple AI: try to move towards player, but with some randomness
                const possibleMoves = [
                    { x: 0, y: -1 }, // Up
                    { x: 0, y: 1 },  // Down
                    { x: -1, y: 0 }, // Left
                    { x: 1, y: 0 }   // Right
                ];
                
                // Filter valid moves
                const validMoves = possibleMoves.filter(move => {
                    const nextX = ghost.x + move.x;
                    const nextY = ghost.y + move.y;
                    return this.canMoveTo(nextX, nextY);
                });
                
                if (validMoves.length > 0) {
                    // 70% chance to move towards player, 30% random
                    if (Math.random() < 0.7) {
                        // Move towards player
                        const dx = this.player.x - ghost.x;
                        const dy = this.player.y - ghost.y;
                        
                        let bestMove = validMoves[0];
                        let bestDistance = Infinity;
                        
                        validMoves.forEach(move => {
                            const newDx = dx - move.x;
                            const newDy = dy - move.y;
                            const distance = Math.abs(newDx) + Math.abs(newDy);
                            
                            if (distance < bestDistance) {
                                bestDistance = distance;
                                bestMove = move;
                            }
                        });
                        
                        ghost.direction = bestMove;
                    } else {
                        // Random move
                        ghost.direction = validMoves[Math.floor(Math.random() * validMoves.length)];
                    }
                    
                    ghost.x += ghost.direction.x;
                    ghost.y += ghost.direction.y;
                }
                
                ghost.moveTimer = 0;
            }
        });
    }
    
    canMoveTo(x, y) {
        if (x < 0 || x >= this.MAZE_WIDTH || y < 0 || y >= this.MAZE_HEIGHT) {
            return false;
        }
        return this.maze[y][x] !== 1; // Not a wall
    }
    
    checkSpecialCollectibles() {
        for (let i = this.specialCollectibles.length - 1; i >= 0; i--) {
            const collectible = this.specialCollectibles[i];
            if (collectible.x === this.player.x && collectible.y === this.player.y) {
                // Collect the special item
                this.score += collectible.points;
                this.updateUI();
                
                // Visual feedback
                this.showCollectibleFeedback(collectible);
                
                // Remove the collectible
                this.specialCollectibles.splice(i, 1);
            }
        }
    }
    
    showCollectibleFeedback(collectible) {
        // Simple feedback - could be enhanced with animations later
        if (collectible.type === 'bonus') {
            console.log(`Collected ${collectible.emoji} for +${collectible.points} points!`);
        } else {
            console.log(`Hit ${collectible.emoji} for ${collectible.points} points!`);
        }
    }
    
    checkCollisions() {
        // Check ghost collisions
        this.ghosts.forEach(ghost => {
            if (ghost.x === this.player.x && ghost.y === this.player.y) {
                this.lives--;
                this.updateUI();
                
                // Show workplace warning messages
                this.showLifeLostWarning();
                
                if (this.lives <= 0) {
                    this.gameOver();
                } else {
                    // Reset player position
                    this.player.x = 1;
                    this.player.y = 1;
                    this.player.direction = { x: 0, y: 0 };
                    this.player.nextDirection = { x: 0, y: 0 };
                    this.player.moveTimer = 0;
                }
            }
        });
    }
    
    showLifeLostWarning() {
        let warningMessage = '';
        
        if (this.lives === 2) {
            warningMessage = 'You have been demoted to analyst.';
        } else if (this.lives === 1) {
            warningMessage = 'Be careful! You are put on a PIP!';
        }
        
        if (warningMessage) {
            this.warningText.textContent = warningMessage;
            this.warningMessage.classList.remove('hidden');
            
            // Hide warning after 3 seconds
            setTimeout(() => {
                this.warningMessage.classList.add('hidden');
            }, 3000);
        }
    }
    
    checkWinCondition() {
        // Check if all dots are collected
        let dotsRemaining = 0;
        for (let y = 0; y < this.MAZE_HEIGHT; y++) {
            for (let x = 0; x < this.MAZE_WIDTH; x++) {
                if (this.maze[y][x] === 0) {
                    dotsRemaining++;
                }
            }
        }
        
        if (dotsRemaining === 0) {
            this.gameState = 'levelComplete';
            // For now, just restart the level
            setTimeout(() => {
                this.resetGame();
                this.gameState = 'playing';
            }, 2000);
        }
    }
    
    gameOver() {
        this.gameState = 'gameOver';
        this.finalScoreElement.textContent = this.score;
        this.gameOverScreen.classList.remove('hidden');
    }
    
    updateUI() {
        this.scoreElement.textContent = `Score: ${this.score}`;
        this.livesElement.textContent = `Lives: ${this.lives}`;
    }
    
    render() {
        // Clear canvas
        this.ctx.fillStyle = '#000000';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw maze
        this.drawMaze();
        
        // Draw player
        this.drawPlayer();
        
        // Draw ghosts
        this.drawGhosts();
        
        // Draw special collectibles
        this.drawSpecialCollectibles();
        
        // Draw game state messages
        if (this.gameState === 'levelComplete') {
            this.ctx.fillStyle = '#F71964';
            this.ctx.font = '48px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.fillText('LEVEL COMPLETE!', this.canvas.width / 2, this.canvas.height / 2);
        }
    }
    
    drawMaze() {
        for (let y = 0; y < this.MAZE_HEIGHT; y++) {
            for (let x = 0; x < this.MAZE_WIDTH; x++) {
                const cellX = x * this.CELL_SIZE;
                const cellY = y * this.CELL_SIZE;
                
                if (this.maze[y][x] === 1) {
                    // Wall
                    this.ctx.fillStyle = '#F71964';
                    this.ctx.fillRect(cellX, cellY, this.CELL_SIZE, this.CELL_SIZE);
                } else if (this.maze[y][x] === 0) {
                    // Dot
                    this.ctx.fillStyle = '#FFFFFF';
                    this.ctx.beginPath();
                    this.ctx.arc(
                        cellX + this.CELL_SIZE / 2,
                        cellY + this.CELL_SIZE / 2,
                        2,
                        0,
                        Math.PI * 2
                    );
                    this.ctx.fill();
                }
            }
        }
    }
    
    drawPlayer() {
        const cellX = this.player.x * this.CELL_SIZE;
        const cellY = this.player.y * this.CELL_SIZE;
        
        if (this.player.sprite && this.player.sprite.complete) {
            // Draw Kiro logo
            this.ctx.drawImage(
                this.player.sprite,
                cellX + 2,
                cellY + 2,
                this.CELL_SIZE - 4,
                this.CELL_SIZE - 4
            );
        } else {
            // Fallback: draw yellow circle (classic Pac-Man style)
            this.ctx.fillStyle = '#FFFF00';
            this.ctx.beginPath();
            
            // Draw Pac-Man with mouth opening based on direction
            const centerX = cellX + this.CELL_SIZE / 2;
            const centerY = cellY + this.CELL_SIZE / 2;
            const radius = this.CELL_SIZE / 2 - 2;
            
            let startAngle = 0;
            let endAngle = Math.PI * 2;
            
            // Create mouth opening based on direction
            if (this.player.direction.x > 0) { // Right
                startAngle = Math.PI * 0.2;
                endAngle = Math.PI * 1.8;
            } else if (this.player.direction.x < 0) { // Left
                startAngle = Math.PI * 1.2;
                endAngle = Math.PI * 0.8;
            } else if (this.player.direction.y > 0) { // Down
                startAngle = Math.PI * 0.7;
                endAngle = Math.PI * 1.3;
            } else if (this.player.direction.y < 0) { // Up
                startAngle = Math.PI * 1.7;
                endAngle = Math.PI * 0.3;
            }
            
            this.ctx.arc(centerX, centerY, radius, startAngle, endAngle);
            this.ctx.lineTo(centerX, centerY);
            this.ctx.fill();
        }
    }
    
    drawGhosts() {
        this.ghosts.forEach(ghost => {
            const cellX = ghost.x * this.CELL_SIZE;
            const cellY = ghost.y * this.CELL_SIZE;
            
            // Draw ghost body
            this.ctx.fillStyle = ghost.color;
            this.ctx.beginPath();
            
            // Ghost shape: rounded top, wavy bottom
            const centerX = cellX + this.CELL_SIZE / 2;
            const centerY = cellY + this.CELL_SIZE / 2;
            const radius = this.CELL_SIZE / 2 - 2;
            
            // Top half circle
            this.ctx.arc(centerX, centerY - 2, radius, Math.PI, 0);
            
            // Bottom wavy part
            this.ctx.lineTo(cellX + this.CELL_SIZE - 2, cellY + this.CELL_SIZE - 2);
            this.ctx.lineTo(cellX + this.CELL_SIZE - 6, cellY + this.CELL_SIZE - 6);
            this.ctx.lineTo(cellX + this.CELL_SIZE - 10, cellY + this.CELL_SIZE - 2);
            this.ctx.lineTo(cellX + this.CELL_SIZE - 14, cellY + this.CELL_SIZE - 6);
            this.ctx.lineTo(cellX + 2, cellY + this.CELL_SIZE - 2);
            
            this.ctx.closePath();
            this.ctx.fill();
            
            // Draw eyes
            this.ctx.fillStyle = '#FFFFFF';
            this.ctx.beginPath();
            this.ctx.arc(centerX - 4, centerY - 4, 2, 0, Math.PI * 2);
            this.ctx.arc(centerX + 4, centerY - 4, 2, 0, Math.PI * 2);
            this.ctx.fill();
            
            this.ctx.fillStyle = '#000000';
            this.ctx.beginPath();
            this.ctx.arc(centerX - 4, centerY - 4, 1, 0, Math.PI * 2);
            this.ctx.arc(centerX + 4, centerY - 4, 1, 0, Math.PI * 2);
            this.ctx.fill();
        });
    }
    
    drawSpecialCollectibles() {
        this.specialCollectibles.forEach(collectible => {
            const cellX = collectible.x * this.CELL_SIZE;
            const cellY = collectible.y * this.CELL_SIZE;
            
            // Draw emoji
            this.ctx.font = `${this.CELL_SIZE - 4}px Arial`;
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            
            // Add glow effect for bonus items
            if (collectible.type === 'bonus') {
                this.ctx.shadowColor = '#FFD700';
                this.ctx.shadowBlur = 5;
            } else {
                this.ctx.shadowColor = '#FF0000';
                this.ctx.shadowBlur = 3;
            }
            
            this.ctx.fillText(
                collectible.emoji,
                cellX + this.CELL_SIZE / 2,
                cellY + this.CELL_SIZE / 2
            );
            
            // Reset shadow
            this.ctx.shadowBlur = 0;
        });
    }
    
    gameLoop() {
        this.update();
        this.render();
        requestAnimationFrame(() => this.gameLoop());
    }
}

// Start the game when the page loads
window.addEventListener('load', () => {
    new PacKiroGame();
});