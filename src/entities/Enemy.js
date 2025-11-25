// Enemy - The evil shapes that chase the player
import { Entity } from './Entity.js';
import { Vector2D } from '../utils/Vector2D.js';
import { CONSTANTS } from '../constants.js';

export class Enemy extends Entity {
    constructor(x, y, color, shapeType) {
        super(x, y);
        this.color = color;
        this.shapeType = shapeType; // 'square', 'triangle', 'circle', 'star'
        this.speed = CONSTANTS.ENEMY_SPEED;
        this.scared = false;
        this.eaten = false;
        this.respawnTimer = 0;
        this.direction = new Vector2D(0, 0);
        this.patrolTimer = 0;
        this.chaseMemory = 0;
        this.mode = 'base'; // base -> exiting -> patrol -> chase -> flee
        this.homeCells = [];
        this.homeGateCell = null;
        this.homeGatePosition = null;
        this.baseCellKeys = new Set();
        this.exitTimer = this.randomReleaseTime();
    }

    setScared(scared) {
        this.scared = scared;
        this.speed = scared ? CONSTANTS.POWERED_ENEMY_SPEED : CONSTANTS.ENEMY_SPEED;
    }

    respawn(x, y) {
        this.position.x = x;
        this.position.y = y;
        this.eaten = false;
        this.scared = false;
        this.speed = CONSTANTS.ENEMY_SPEED;
        this.mode = 'base';
        this.exitTimer = this.randomReleaseTime();
        this.direction = new Vector2D(0, 0);
        this.patrolTimer = 0;
        this.updateGridPosition();
    }

    setHome(baseCells = [], gateCell = null) {
        this.homeCells = baseCells;
        this.homeGateCell = gateCell;
        this.homeGatePosition = gateCell
            ? {
                x: gateCell.x * CONSTANTS.CELL_SIZE + 4,
                y: gateCell.y * CONSTANTS.CELL_SIZE + 4
            }
            : null;
        this.baseCellKeys = new Set(baseCells.map(cell => `${cell.x}:${cell.y}`));
    }

    randomReleaseTime() {
        const min = CONSTANTS.ENEMY_BASE_RELEASE_MIN;
        const max = CONSTANTS.ENEMY_BASE_RELEASE_MAX;
        return Math.floor(min + Math.random() * (max - min));
    }

    findPath(maze, targetX, targetY, preferAway = false) {
        // Greedy step toward or away from target using available paths
        const directions = [
            { x: 0, y: -1 }, // up
            { x: 0, y: 1 },  // down
            { x: -1, y: 0 }, // left
            { x: 1, y: 0 }   // right
        ];

        let bestDirection = null;
        let bestDistance = preferAway ? -Infinity : Infinity;

        for (const dir of directions) {
            const newX = this.position.x + dir.x * this.speed;
            const newY = this.position.y + dir.y * this.speed;

            if (this.canMoveTo(maze, newX, newY)) {
                const distance = Math.sqrt(
                    Math.pow(newX - targetX, 2) + 
                    Math.pow(newY - targetY, 2)
                );

                const isBetter = preferAway ? distance > bestDistance : distance < bestDistance;
                if (isBetter) {
                    bestDistance = distance;
                    bestDirection = dir;
                }
            }
        }

        return bestDirection ? new Vector2D(bestDirection.x, bestDirection.y) : new Vector2D(0, 0);
    }

    getAvailableDirections(maze, stayInBase = false) {
        const directions = [
            new Vector2D(0, -1),
            new Vector2D(0, 1),
            new Vector2D(-1, 0),
            new Vector2D(1, 0)
        ];

        return directions.filter((dir) => {
            const newX = this.position.x + dir.x * this.speed;
            const newY = this.position.y + dir.y * this.speed;
            if (!this.canMoveTo(maze, newX, newY)) return false;

            if (stayInBase && this.baseCellKeys.size > 0) {
                const cellX = Math.floor(newX / CONSTANTS.CELL_SIZE);
                const cellY = Math.floor(newY / CONSTANTS.CELL_SIZE);
                const key = `${cellX}:${cellY}`;
                const isGate = this.homeGateCell && cellX === this.homeGateCell.x && cellY === this.homeGateCell.y;
                return this.baseCellKeys.has(key) || isGate;
            }

            return true;
        });
    }

    patrol(maze, stayInBase = false) {
        this.patrolTimer--;
        const available = this.getAvailableDirections(maze, stayInBase);
        const reverse = new Vector2D(-this.direction.x, -this.direction.y);
        const forwardAvailable = available.some(dir => dir.equals(this.direction));

        if (this.patrolTimer <= 0 || !forwardAvailable) {
            const filtered = available.filter(dir => !dir.equals(reverse));
            const pool = filtered.length > 0 ? filtered : available;
            this.direction = pool.length > 0 ? pool[Math.floor(Math.random() * pool.length)] : new Vector2D(0, 0);
            this.patrolTimer = CONSTANTS.ENEMY_PATROL_TURN_INTERVAL;
        }
    }

    canSeePlayer(maze, player) {
        const enemyCenter = this.getCenter();
        const playerCenter = player.getCenter();
        const toPlayer = playerCenter.subtract(enemyCenter);
        const distance = toPlayer.magnitude();

        if (distance > CONSTANTS.ENEMY_VISION_RANGE) return false;

        const facing = this.direction.equals(new Vector2D(0, 0)) ? new Vector2D(0, -1) : this.direction.normalize();
        const dirToPlayer = toPlayer.normalize();
        const dot = facing.x * dirToPlayer.x + facing.y * dirToPlayer.y;
        const clampedDot = Math.min(1, Math.max(-1, dot));
        const angle = Math.acos(clampedDot);

        if (angle > CONSTANTS.ENEMY_VISION_ANGLE / 2) return false;

        return this.hasLineOfSight(maze, enemyCenter, playerCenter);
    }

    hasLineOfSight(maze, from, to) {
        const dx = to.x - from.x;
        const dy = to.y - from.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const steps = Math.max(1, Math.ceil(distance / (CONSTANTS.CELL_SIZE / 2)));

        for (let i = 1; i <= steps; i++) {
            const t = i / steps;
            const sampleX = from.x + dx * t;
            const sampleY = from.y + dy * t;
            const cellX = Math.floor(sampleX / CONSTANTS.CELL_SIZE);
            const cellY = Math.floor(sampleY / CONSTANTS.CELL_SIZE);

            if (cellX < 0 || cellX >= CONSTANTS.GRID_WIDTH || cellY < 0 || cellY >= CONSTANTS.GRID_HEIGHT) {
                return false;
            }
            if (maze.grid[cellY][cellX] === 1) return false;
        }

        return true;
    }

    isAtGate() {
        if (!this.homeGateCell) return false;
        return this.gridX === this.homeGateCell.x && this.gridY === this.homeGateCell.y;
    }

    moveInDirection(maze) {
        if (!this.direction) return;
        const newX = this.position.x + this.direction.x * this.speed;
        const newY = this.position.y + this.direction.y * this.speed;

        if (this.canMoveTo(maze, newX, newY)) {
            this.position.x = newX;
            this.position.y = newY;
            this.updateGridPosition();
        } else {
            // Hit wall, force a new patrol decision next frame
            this.patrolTimer = 0;
        }
    }

    update(maze, player) {
        if (this.eaten) {
            this.respawnTimer--;
            if (this.respawnTimer <= 0) {
                const spawnPoint = this.homeCells.length > 0
                    ? this.homeCells[Math.floor(Math.random() * this.homeCells.length)]
                    : maze.getEnemySpawn();
                this.respawn(spawnPoint.x, spawnPoint.y);
            }
            return;
        }

        // Update scared state based on player power mode
        this.setScared(player.powerMode);

        const seesPlayer = !this.scared && this.canSeePlayer(maze, player);
        if (seesPlayer) {
            this.mode = 'chase';
            this.chaseMemory = CONSTANTS.ENEMY_CHASE_MEMORY;
        } else if (this.mode === 'chase') {
            if (this.chaseMemory > 0) {
                this.chaseMemory--;
            } else {
                this.mode = 'patrol';
            }
        }

        if (this.scared) {
            this.mode = 'flee';
        } else if (this.mode === 'flee' && !this.scared) {
            this.mode = 'patrol';
        }

        switch (this.mode) {
            case 'base':
                this.exitTimer--;
                this.patrol(maze, true);
                if (this.exitTimer <= 0) {
                    this.mode = 'exiting';
                }
                break;
            case 'exiting':
                if (this.homeGatePosition) {
                    this.direction = this.findPath(maze, this.homeGatePosition.x, this.homeGatePosition.y);
                    if (this.isAtGate()) {
                        this.mode = 'patrol';
                    }
                } else {
                    this.mode = 'patrol';
                }
                break;
            case 'chase':
                this.direction = this.findPath(maze, player.position.x, player.position.y);
                break;
            case 'flee':
                this.direction = this.findPath(maze, player.position.x, player.position.y, true);
                break;
            default:
                this.patrol(maze);
                break;
        }

        this.moveInDirection(maze);
    }

    draw(ctx) {
        if (this.eaten) return;

        const centerX = this.position.x + this.size / 2;
        const centerY = this.position.y + this.size / 2;
        const radius = this.size / 2;

        ctx.fillStyle = this.scared ? CONSTANTS.COLORS.ENEMY_SCARED : this.color;

        // Draw shape based on type
        ctx.beginPath();
        switch (this.shapeType) {
            case 'square':
                ctx.rect(this.position.x, this.position.y, this.size, this.size);
                break;
            case 'triangle':
                ctx.moveTo(centerX, this.position.y);
                ctx.lineTo(this.position.x, this.position.y + this.size);
                ctx.lineTo(this.position.x + this.size, this.position.y + this.size);
                ctx.closePath();
                break;
            case 'circle':
                ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
                break;
            case 'star':
                this.drawStar(ctx, centerX, centerY, 5, radius, radius * 0.5);
                break;
        }
        ctx.fill();

        // Draw evil face
        this.drawFace(ctx, centerX, centerY);
    }

    drawStar(ctx, cx, cy, spikes, outerRadius, innerRadius) {
        let rot = Math.PI / 2 * 3;
        let x = cx;
        let y = cy;
        const step = Math.PI / spikes;

        ctx.moveTo(cx, cy - outerRadius);
        for (let i = 0; i < spikes; i++) {
            x = cx + Math.cos(rot) * outerRadius;
            y = cy + Math.sin(rot) * outerRadius;
            ctx.lineTo(x, y);
            rot += step;

            x = cx + Math.cos(rot) * innerRadius;
            y = cy + Math.sin(rot) * innerRadius;
            ctx.lineTo(x, y);
            rot += step;
        }
        ctx.lineTo(cx, cy - outerRadius);
        ctx.closePath();
    }

    drawFace(ctx, centerX, centerY) {
        const eyeOffset = this.size * 0.15;
        const eyeSize = this.size * 0.08;
        
        // Eyes
        ctx.fillStyle = this.scared ? '#fff' : '#fff';
        ctx.beginPath();
        ctx.arc(centerX - eyeOffset, centerY - eyeOffset * 0.5, eyeSize, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(centerX + eyeOffset, centerY - eyeOffset * 0.5, eyeSize, 0, Math.PI * 2);
        ctx.fill();

        // Pupils
        if (!this.scared) {
            ctx.fillStyle = '#000';
            ctx.beginPath();
            ctx.arc(centerX - eyeOffset, centerY - eyeOffset * 0.5, eyeSize * 0.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(centerX + eyeOffset, centerY - eyeOffset * 0.5, eyeSize * 0.5, 0, Math.PI * 2);
            ctx.fill();
        }

        // Mouth (frown)
        ctx.strokeStyle = this.scared ? '#fff' : '#000';
        ctx.lineWidth = 2;
        ctx.beginPath();
        const mouthY = centerY + eyeOffset;
        if (this.scared) {
            // Scared mouth (flat)
            ctx.moveTo(centerX - eyeOffset, mouthY);
            ctx.lineTo(centerX + eyeOffset, mouthY);
        } else {
            // Clear frown: arc bows downward
            ctx.arc(centerX, mouthY - eyeOffset * 0.4, this.size * 0.18, 0, Math.PI);
        }
        ctx.stroke();
    }
}
