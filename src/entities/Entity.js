// Entity - Base class for all game entities
import { Vector2D } from '../utils/Vector2D.js';
import { CONSTANTS } from '../constants.js';

export class Entity {
    constructor(x, y, size = CONSTANTS.CELL_SIZE * 0.8) {
        this.position = new Vector2D(x, y);
        this.size = size;
        this.velocity = new Vector2D(0, 0);
        this.gridX = Math.floor(x / CONSTANTS.CELL_SIZE);
        this.gridY = Math.floor(y / CONSTANTS.CELL_SIZE);
    }

    updateGridPosition() {
        this.gridX = Math.floor(this.position.x / CONSTANTS.CELL_SIZE);
        this.gridY = Math.floor(this.position.y / CONSTANTS.CELL_SIZE);
    }

    getCenter() {
        return new Vector2D(
            this.position.x + this.size / 2,
            this.position.y + this.size / 2
        );
    }

    collidesWith(entity) {
        const dx = this.getCenter().x - entity.getCenter().x;
        const dy = this.getCenter().y - entity.getCenter().y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const minDistance = (this.size + entity.size) / 2;
        return distance < minDistance;
    }

    update() {
        // Override in subclasses
    }

    draw(ctx) {
        // Override in subclasses
    }

    isValidMove(maze, newX, newY) {
        const cellX = Math.floor(newX / CONSTANTS.CELL_SIZE);
        const cellY = Math.floor(newY / CONSTANTS.CELL_SIZE);
        
        // Check bounds
        if (cellX < 0 || cellX >= CONSTANTS.GRID_WIDTH || 
            cellY < 0 || cellY >= CONSTANTS.GRID_HEIGHT) {
            return false;
        }

        // Check if cell is a wall
        return maze.grid[cellY][cellX] === 0; // 0 is path, 1 is wall
    }

    canMoveTo(maze, x, y) {
        const corners = [
            { x: x, y: y },
            { x: x + this.size, y: y },
            { x: x, y: y + this.size },
            { x: x + this.size, y: y + this.size }
        ];

        return corners.every(corner => 
            this.isValidMove(maze, corner.x, corner.y)
        );
    }
}
