// Player - The orange Number 2 character
import { Entity } from './Entity.js';
import { Vector2D } from '../utils/Vector2D.js';
import { CONSTANTS } from '../constants.js';

export class Player extends Entity {
    constructor(x, y) {
        super(x, y);
        this.speed = CONSTANTS.PLAYER_SPEED;
        this.direction = new Vector2D(0, 0);
        this.nextDirection = new Vector2D(0, 0);
        this.powerMode = false;
        this.powerEndTime = 0;
        this.sprite = null;
        this.spriteReady = false;
        this.loadSprite();
    }

    setDirection(dx, dy) {
        this.nextDirection = new Vector2D(dx, dy);
    }

    activatePower(duration = CONSTANTS.POWER_DURATION) {
        this.powerMode = true;
        this.powerEndTime = Date.now() + duration;
    }

    update(maze) {
        // Check if power mode should end
        if (this.powerMode && Date.now() > this.powerEndTime) {
            this.powerMode = false;
        }

        // Try to change direction if next direction is set
        if (!this.nextDirection.equals(new Vector2D(0, 0))) {
            const testX = this.position.x + this.nextDirection.x * this.speed;
            const testY = this.position.y + this.nextDirection.y * this.speed;
            
            if (this.canMoveTo(maze, testX, testY)) {
                this.direction = this.nextDirection.clone();
            }
        }

        // Move in current direction
        if (!this.direction.equals(new Vector2D(0, 0))) {
            const newX = this.position.x + this.direction.x * this.speed;
            const newY = this.position.y + this.direction.y * this.speed;

            if (this.canMoveTo(maze, newX, newY)) {
                this.position.x = newX;
                this.position.y = newY;
                this.updateGridPosition();
            }
        }
    }

    loadSprite() {
        const img = new Image();
        img.src = 'assets/no2.png'; // Place your custom art here
        img.onload = () => {
            this.sprite = img;
            this.spriteReady = true;
        };
        img.onerror = () => {
            this.sprite = null;
            this.spriteReady = false;
        };
    }

    draw(ctx) {
        const centerX = this.position.x + this.size / 2;
        const centerY = this.position.y + this.size / 2;

        if (this.spriteReady && this.sprite) {
            ctx.save();
            // Slightly scale up when powered for feedback
            const scale = this.powerMode ? 1.08 : 1;
            const drawSize = this.size * scale;
            ctx.translate(centerX, centerY);
            ctx.drawImage(
                this.sprite,
                -drawSize / 2,
                -drawSize / 2,
                drawSize,
                drawSize
            );
            ctx.restore();
            return;
        }

        // Fallback: draw body (orange circle)
        ctx.fillStyle = this.powerMode ? '#ffd700' : CONSTANTS.COLORS.PLAYER;
        ctx.beginPath();
        ctx.arc(centerX, centerY, this.size / 2, 0, Math.PI * 2);
        ctx.fill();

        // Draw the number "2"
        ctx.fillStyle = '#fff';
        ctx.font = `bold ${this.size * 0.6}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('2', centerX, centerY);

        // Draw eyes
        const eyeOffset = this.size * 0.15;
        const eyeSize = this.size * 0.08;
        
        ctx.fillStyle = '#000';
        // Left eye
        ctx.beginPath();
        ctx.arc(centerX - eyeOffset, centerY - eyeOffset, eyeSize, 0, Math.PI * 2);
        ctx.fill();
        
        // Right eye
        ctx.beginPath();
        ctx.arc(centerX + eyeOffset, centerY - eyeOffset, eyeSize, 0, Math.PI * 2);
        ctx.fill();

        // Draw mouth (smile or powered-up smile)
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2;
        ctx.beginPath();
        const mouthY = centerY + eyeOffset;
        if (this.powerMode) {
            // Big smile when powered
            ctx.arc(centerX, mouthY - 2, this.size * 0.2, 0, Math.PI);
        } else {
            // Normal smile
            ctx.arc(centerX, mouthY, this.size * 0.15, 0, Math.PI);
        }
        ctx.stroke();
    }

    reset(x, y) {
        this.position.x = x;
        this.position.y = y;
        this.direction = new Vector2D(0, 0);
        this.nextDirection = new Vector2D(0, 0);
        this.powerMode = false;
        this.updateGridPosition();
    }
}
