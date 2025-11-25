// Maze - Random maze generation and management
import { CONSTANTS } from '../constants.js';

export class Maze {
    constructor(level = 1) {
        this.level = level;
        this.grid = [];
        this.width = CONSTANTS.GRID_WIDTH;
        this.height = CONSTANTS.GRID_HEIGHT;
        this.spawnPoints = [];
        this.enemyBaseCells = [];
        this.enemyGate = null;
        this.generate();
    }

    generate() {
        // Initialize grid with walls
        this.grid = Array(this.height).fill(null).map(() => 
            Array(this.width).fill(1)
        );

        // Use recursive backtracking to generate maze
        this.recursiveBacktrack(1, 1);

        // Ensure borders are walls
        for (let x = 0; x < this.width; x++) {
            this.grid[0][x] = 1;
            this.grid[this.height - 1][x] = 1;
        }
        for (let y = 0; y < this.height; y++) {
            this.grid[y][0] = 1;
            this.grid[y][this.width - 1] = 1;
        }

        // Add some random openings to make the maze more interesting
        this.addRandomOpenings();

        // Carve a central enemy base with a gate that connects to the maze
        this.createEnemyBase();

        // Find spawn points (corners and center areas)
        this.findSpawnPoints();
    }

    recursiveBacktrack(x, y) {
        const directions = [
            { dx: 0, dy: -2 }, // up
            { dx: 2, dy: 0 },  // right
            { dx: 0, dy: 2 },  // down
            { dx: -2, dy: 0 }  // left
        ];

        // Shuffle directions
        for (let i = directions.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [directions[i], directions[j]] = [directions[j], directions[i]];
        }

        this.grid[y][x] = 0; // Mark as path

        for (const dir of directions) {
            const nx = x + dir.dx;
            const ny = y + dir.dy;

            if (nx > 0 && nx < this.width - 1 && 
                ny > 0 && ny < this.height - 1 && 
                this.grid[ny][nx] === 1) {
                
                // Remove wall between current cell and next cell
                this.grid[y + dir.dy / 2][x + dir.dx / 2] = 0;
                this.recursiveBacktrack(nx, ny);
            }
        }
    }

    addRandomOpenings() {
        // Add random openings to make gameplay more dynamic
        const openingCount = Math.floor(this.width * this.height * 0.05);
        
        for (let i = 0; i < openingCount; i++) {
            const x = Math.floor(Math.random() * (this.width - 2)) + 1;
            const y = Math.floor(Math.random() * (this.height - 2)) + 1;
            
            // Only open if it doesn't create too large open areas
            if (this.grid[y][x] === 1) {
                const adjacentPaths = this.countAdjacentPaths(x, y);
                if (adjacentPaths >= 2 && adjacentPaths <= 3) {
                    this.grid[y][x] = 0;
                }
            }
        }
    }

    countAdjacentPaths(x, y) {
        let count = 0;
        const directions = [
            { dx: 0, dy: -1 },
            { dx: 1, dy: 0 },
            { dx: 0, dy: 1 },
            { dx: -1, dy: 0 }
        ];

        for (const dir of directions) {
            const nx = x + dir.dx;
            const ny = y + dir.dy;
            if (nx >= 0 && nx < this.width && ny >= 0 && ny < this.height) {
                if (this.grid[ny][nx] === 0) count++;
            }
        }

        return count;
    }

    createEnemyBase() {
        const centerX = Math.floor(this.width / 2);
        const centerY = Math.floor(this.height / 2);
        const halfSize = 2; // Creates a 5x5 block for the pen

        this.enemyBaseCells = [];

        for (let y = centerY - halfSize; y <= centerY + halfSize; y++) {
            for (let x = centerX - halfSize; x <= centerX + halfSize; x++) {
                if (y <= 0 || y >= this.height - 1 || x <= 0 || x >= this.width - 1) continue;
                // Keep the outer ring walls intact so enemies visibly exit through the gate
                const isEdge = y === centerY - halfSize || y === centerY + halfSize || x === centerX - halfSize || x === centerX + halfSize;
                if (!isEdge) {
                    this.grid[y][x] = 0;
                    this.enemyBaseCells.push({ x, y });
                }
            }
        }

        // Gate on the top side of the base so enemies can enter the maze
        const gateY = centerY - halfSize;
        if (gateY > 0) {
            this.grid[gateY][centerX] = 0;
            this.enemyGate = { x: centerX, y: gateY };
            // Ensure a short corridor so the gate connects to the maze
            if (gateY - 1 > 0) {
                this.grid[gateY - 1][centerX] = 0;
                if (centerX - 1 > 0) this.grid[gateY - 1][centerX - 1] = 0;
                if (centerX + 1 < this.width - 1) this.grid[gateY - 1][centerX + 1] = 0;
            }
        }
    }

    findSpawnPoints() {
        this.spawnPoints = [];
        
        // Find all path cells
        for (let y = 1; y < this.height - 1; y++) {
            for (let x = 1; x < this.width - 1; x++) {
                if (this.grid[y][x] === 0) {
                    this.spawnPoints.push({
                        x: x * CONSTANTS.CELL_SIZE + 4,
                        y: y * CONSTANTS.CELL_SIZE + 4
                    });
                }
            }
        }
    }

    getSpawnPoint() {
        if (this.spawnPoints.length === 0) {
            return { x: CONSTANTS.CELL_SIZE, y: CONSTANTS.CELL_SIZE };
        }
        return this.spawnPoints[Math.floor(Math.random() * this.spawnPoints.length)];
    }

    getPlayerSpawn() {
        // Spawn player in top-left area
        for (let y = 1; y < Math.min(4, this.height - 1); y++) {
            for (let x = 1; x < Math.min(4, this.width - 1); x++) {
                if (this.grid[y][x] === 0) {
                    return {
                        x: x * CONSTANTS.CELL_SIZE + 4,
                        y: y * CONSTANTS.CELL_SIZE + 4
                    };
                }
            }
        }
        return this.getSpawnPoint();
    }

    getEnemySpawn() {
        // Spawn enemies inside the central base
        if (this.enemyBaseCells.length > 0) {
            const cell = this.enemyBaseCells[Math.floor(Math.random() * this.enemyBaseCells.length)];
            return {
                x: cell.x * CONSTANTS.CELL_SIZE + 4,
                y: cell.y * CONSTANTS.CELL_SIZE + 4
            };
        }
        return this.getSpawnPoint();
    }

    getAllPathCells() {
        const paths = [];
        for (let y = 0; y < this.height; y++) {
            for (let x = 0; x < this.width; x++) {
                if (this.grid[y][x] === 0) {
                    paths.push({ x, y });
                }
            }
        }
        return paths;
    }

    getEnemyGatePosition() {
        if (!this.enemyGate) return null;
        return {
            x: this.enemyGate.x * CONSTANTS.CELL_SIZE + 4,
            y: this.enemyGate.y * CONSTANTS.CELL_SIZE + 4
        };
    }

    getEnemyGateCell() {
        return this.enemyGate ? { ...this.enemyGate } : null;
    }

    getEnemyBaseGridCells() {
        return [...this.enemyBaseCells];
    }

    getEnemyBaseCells() {
        return this.enemyBaseCells.map(cell => ({
            x: cell.x * CONSTANTS.CELL_SIZE + 4,
            y: cell.y * CONSTANTS.CELL_SIZE + 4
        }));
    }

    draw(ctx) {
        for (let y = 0; y < this.height; y++) {
            for (let x = 0; x < this.width; x++) {
                const px = x * CONSTANTS.CELL_SIZE;
                const py = y * CONSTANTS.CELL_SIZE;

                if (this.grid[y][x] === 1) {
                    // Draw wall with gradient
                    const gradient = ctx.createLinearGradient(
                        px, py, px + CONSTANTS.CELL_SIZE, py + CONSTANTS.CELL_SIZE
                    );
                    gradient.addColorStop(0, '#2563eb');
                    gradient.addColorStop(1, '#1e40af');
                    
                    ctx.fillStyle = gradient;
                    ctx.fillRect(px, py, CONSTANTS.CELL_SIZE, CONSTANTS.CELL_SIZE);
                    
                    // Wall border
                    ctx.strokeStyle = '#1e3a8a';
                    ctx.lineWidth = 1;
                    ctx.strokeRect(px, py, CONSTANTS.CELL_SIZE, CONSTANTS.CELL_SIZE);
                } else {
                    // Draw path
                    ctx.fillStyle = CONSTANTS.COLORS.PATH;
                    ctx.fillRect(px, py, CONSTANTS.CELL_SIZE, CONSTANTS.CELL_SIZE);
                }
            }
        }
    }
}
