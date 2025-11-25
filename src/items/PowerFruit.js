// PowerFruit - Special fruit that gives the player temporary power
import { CONSTANTS } from '../constants.js';

export class PowerFruit {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.collected = false;
        this.size = 16;
        this.rotation = 0;
    }

    checkCollision(player) {
        if (this.collected) return false;

        const dx = (this.x + CONSTANTS.CELL_SIZE / 2) - (player.position.x + player.size / 2);
        const dy = (this.y + CONSTANTS.CELL_SIZE / 2) - (player.position.y + player.size / 2);
        const distance = Math.sqrt(dx * dx + dy * dy);

        return distance < player.size / 2 + this.size;
    }

    collect() {
        this.collected = true;
    }

    update() {
        this.rotation += 0.05;
    }

    draw(ctx) {
        if (this.collected) return;

        const centerX = this.x + CONSTANTS.CELL_SIZE / 2;
        const centerY = this.y + CONSTANTS.CELL_SIZE / 2;

        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.rotate(this.rotation);

        // Glow effect
        const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, this.size * 1.5);
        gradient.addColorStop(0, CONSTANTS.COLORS.POWER_FRUIT);
        gradient.addColorStop(0.5, 'rgba(255, 20, 147, 0.5)');
        gradient.addColorStop(1, 'rgba(255, 20, 147, 0)');

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(0, 0, this.size * 1.5, 0, Math.PI * 2);
        ctx.fill();

        // Draw cherry-like fruit
        ctx.fillStyle = CONSTANTS.COLORS.POWER_FRUIT;
        
        // Two circles for cherry
        ctx.beginPath();
        ctx.arc(-this.size * 0.3, 0, this.size * 0.5, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.beginPath();
        ctx.arc(this.size * 0.3, 0, this.size * 0.5, 0, Math.PI * 2);
        ctx.fill();

        // Stem
        ctx.strokeStyle = '#228b22';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-this.size * 0.3, -this.size * 0.4);
        ctx.quadraticCurveTo(0, -this.size * 0.8, 0, -this.size);
        ctx.moveTo(this.size * 0.3, -this.size * 0.4);
        ctx.quadraticCurveTo(0, -this.size * 0.8, 0, -this.size);
        ctx.stroke();

        // Highlight on fruit
        ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.beginPath();
        ctx.arc(-this.size * 0.4, -this.size * 0.1, this.size * 0.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(this.size * 0.2, -this.size * 0.1, this.size * 0.15, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }
}
