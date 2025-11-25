// Game - Main game controller
import { CONSTANTS } from './constants.js';
import { Maze } from './world/Maze.js';
import { Player } from './entities/Player.js';
import { Enemy } from './entities/Enemy.js';
import { Dot } from './items/Dot.js';
import { PowerFruit } from './items/PowerFruit.js';
import { UI } from './ui/UI.js';
import { Shop } from './ui/Shop.js';
import { ScoreManager } from './managers/ScoreManager.js';
import { GameState } from './managers/GameState.js';

export class Game {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.gameState = new GameState();
        this.scoreManager = new ScoreManager();
        this.ui = new UI();
        this.shop = new Shop();
        
        this.maze = null;
        this.player = null;
        this.enemies = [];
        this.dots = [];
        this.powerFruits = [];
        
        this.keys = {};
        this.animationId = null;
        this.lastTime = 0;
        this.respawnTimer = 0;

        this.setupInputHandlers();
        this.showStartScreen();
    }

    setupInputHandlers() {
        document.addEventListener('keydown', (e) => {
            this.keys[e.key] = true;

            // Handle arrow keys
            if (this.gameState.isPlaying() && !this.gameState.isPaused) {
                switch(e.key) {
                    case 'ArrowUp':
                        this.player.setDirection(0, -1);
                        e.preventDefault();
                        break;
                    case 'ArrowDown':
                        this.player.setDirection(0, 1);
                        e.preventDefault();
                        break;
                    case 'ArrowLeft':
                        this.player.setDirection(-1, 0);
                        e.preventDefault();
                        break;
                    case 'ArrowRight':
                        this.player.setDirection(1, 0);
                        e.preventDefault();
                        break;
                    case ' ': // Space to use power fruit
                        if (this.gameState.usePowerFruit()) {
                            this.player.activatePower();
                            this.ui.updatePowerFruits(this.gameState.getPowerFruits());
                        }
                        e.preventDefault();
                        break;
                }
            }
        });

        document.addEventListener('keyup', (e) => {
            this.keys[e.key] = false;
        });
    }

    showStartScreen() {
        this.ui.showStartScreen(() => {
            this.startNewGame();
        });
    }

    startNewGame() {
        this.gameState.reset();
        this.scoreManager.reset();
        this.initLevel();
        this.updateUI();
        this.gameState.setState(CONSTANTS.STATES.PLAYING);
        this.gameLoop();
    }

    initLevel() {
        // Generate new maze
        this.maze = new Maze(this.gameState.getLevel());
        
        // Create player
        const playerSpawn = this.maze.getPlayerSpawn();
        this.player = new Player(playerSpawn.x, playerSpawn.y);

        // Create enemies
        this.enemies = [];
        const enemyTypes = ['square', 'triangle', 'circle', 'star'];
        const enemyColors = CONSTANTS.COLORS.ENEMY_NORMAL;
        const enemyBaseCells = this.maze.getEnemyBaseGridCells();
        const enemyGateCell = this.maze.getEnemyGateCell();
        
        for (let i = 0; i < CONSTANTS.ENEMY_COUNT; i++) {
            const spawn = this.maze.getEnemySpawn();
            const enemy = new Enemy(
                spawn.x, 
                spawn.y, 
                enemyColors[i % enemyColors.length],
                enemyTypes[i % enemyTypes.length]
            );
            enemy.setHome(enemyBaseCells, enemyGateCell);
            this.enemies.push(enemy);
        }

        // Place dots on all path cells
        this.dots = [];
        const pathCells = this.maze.getAllPathCells();
        
        for (const cell of pathCells) {
            // Skip cells near player spawn
            const distToPlayer = Math.sqrt(
                Math.pow(cell.x - Math.floor(playerSpawn.x / CONSTANTS.CELL_SIZE), 2) +
                Math.pow(cell.y - Math.floor(playerSpawn.y / CONSTANTS.CELL_SIZE), 2)
            );
            
            if (distToPlayer > 2) {
                const dot = new Dot(
                    cell.x * CONSTANTS.CELL_SIZE,
                    cell.y * CONSTANTS.CELL_SIZE
                );
                this.dots.push(dot);
            }
        }

        // Place power fruits randomly
        this.powerFruits = [];
        const guaranteedFruits = CONSTANTS.POWER_FRUITS_PER_LEVEL;
        const bonusFruit = Math.random() < CONSTANTS.EXTRA_POWER_FRUIT_CHANCE ? 1 : 0;
        const randomBonus = Math.random() < CONSTANTS.POWER_FRUIT_SPAWN_CHANCE ? 1 : 0;
        const fruitCount = guaranteedFruits + bonusFruit + randomBonus;

        // Shuffle path cells for variety
        const shuffledCells = [...pathCells].sort(() => Math.random() - 0.5);
        let placed = 0;
        for (const cell of shuffledCells) {
            if (placed >= fruitCount) break;

            // Avoid spawning directly on the player spawn area
            const distToPlayer = Math.sqrt(
                Math.pow(cell.x - Math.floor(playerSpawn.x / CONSTANTS.CELL_SIZE), 2) +
                Math.pow(cell.y - Math.floor(playerSpawn.y / CONSTANTS.CELL_SIZE), 2)
            );
            if (distToPlayer < 3) continue;

            const fruit = new PowerFruit(
                cell.x * CONSTANTS.CELL_SIZE,
                cell.y * CONSTANTS.CELL_SIZE
            );
            this.powerFruits.push(fruit);
            placed++;
        }
    }

    updateUI() {
        this.ui.updateScore(this.scoreManager.getScore());
        this.ui.updateLives(this.gameState.getLives());
        this.ui.updateLevel(this.gameState.getLevel());
        this.ui.updatePowerFruits(this.gameState.getPowerFruits());
    }

    update() {
        if (!this.gameState.isPlaying() || this.gameState.isPaused) return;

        // Update player
        this.player.update(this.maze);

        // Update enemies
        for (const enemy of this.enemies) {
            enemy.update(this.maze, this.player);

            // Check collision with player
            if (!enemy.eaten && this.player.collidesWith(enemy)) {
                if (this.player.powerMode) {
                    // Player eats enemy
                    enemy.eaten = true;
                    enemy.respawnTimer = 180; // 3 seconds at 60fps
                    this.scoreManager.addPoints(100);
                    this.ui.updateScore(this.scoreManager.getScore());
                } else if (!enemy.scared) {
                    // Enemy catches player
                    this.handlePlayerDeath();
                    return;
                }
            }
        }

        // Check dot collection
        for (const dot of this.dots) {
            if (!dot.collected && dot.checkCollision(this.player)) {
                dot.collect();
                this.scoreManager.addPoints(1);
                this.ui.updateScore(this.scoreManager.getScore());
            }
        }

        // Check power fruit collection
        for (const fruit of this.powerFruits) {
            if (!fruit.collected && fruit.checkCollision(this.player)) {
                fruit.collect();
                this.player.activatePower();
                this.scoreManager.addPoints(50);
                this.ui.updateScore(this.scoreManager.getScore());
            } else if (!fruit.collected) {
                fruit.update();
            }
        }

        // Check if level is complete
        const remainingDots = this.dots.filter(d => !d.collected).length;
        if (remainingDots === 0) {
            this.completeLevel();
        }
    }

    handlePlayerDeath() {
        const gameOver = this.gameState.loseLife();
        this.ui.updateLives(this.gameState.getLives());

        if (gameOver) {
            this.gameState.setState(CONSTANTS.STATES.GAME_OVER);
            this.ui.showGameOver(this.scoreManager.getScore(), () => {
                this.startNewGame();
            });
        } else {
            // Respawn player
            this.respawnPlayer();
        }
    }

    respawnPlayer() {
        const spawn = this.maze.getPlayerSpawn();
        this.player.reset(spawn.x, spawn.y);
        
        // Reset enemies
        for (const enemy of this.enemies) {
            const enemySpawn = this.maze.getEnemySpawn();
            enemy.respawn(enemySpawn.x, enemySpawn.y);
        }
    }

    completeLevel() {
        this.gameState.setState(CONSTANTS.STATES.SHOP);
        
        // Open shop
        this.shop.open(
            this.scoreManager.getScore(),
            () => this.buyPowerFruit(),
            () => this.startNextLevel()
        );
    }

    buyPowerFruit() {
        if (this.scoreManager.getScore() >= CONSTANTS.POWER_FRUIT_COST) {
            this.scoreManager.addPoints(-CONSTANTS.POWER_FRUIT_COST);
            this.gameState.addPowerFruit();
            this.updateUI();
            this.shop.updateDisplay(this.scoreManager.getScore());
        }
    }

    startNextLevel() {
        this.shop.close();
        this.gameState.nextLevel();
        this.initLevel();
        this.updateUI();
        this.gameState.setState(CONSTANTS.STATES.PLAYING);
    }

    draw(time) {
        // Clear canvas
        this.ctx.fillStyle = '#000';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw maze
        this.maze.draw(this.ctx);

        // Draw dots
        for (const dot of this.dots) {
            dot.draw(this.ctx, time);
        }

        // Draw power fruits
        for (const fruit of this.powerFruits) {
            fruit.draw(this.ctx);
        }

        // Draw enemies
        for (const enemy of this.enemies) {
            enemy.draw(this.ctx);
        }

        // Draw player
        this.player.draw(this.ctx);

        // Draw power mode indicator
        if (this.player.powerMode) {
            const timeLeft = Math.max(0, this.player.powerEndTime - Date.now());
            const seconds = Math.ceil(timeLeft / 1000);
            
            this.ctx.fillStyle = 'rgba(255, 215, 0, 0.8)';
            this.ctx.font = 'bold 24px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.fillText(`POWER MODE: ${seconds}s`, this.canvas.width / 2, 30);
        }
    }

    gameLoop(time = 0) {
        this.update();
        this.draw(time);

        if (this.gameState.isPlaying()) {
            this.animationId = requestAnimationFrame((t) => this.gameLoop(t));
        }
    }

    stop() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
    }
}
