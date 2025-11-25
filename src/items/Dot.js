// Dot - Collectible dots scattered throughout the maze
import { CONSTANTS } from '../constants.js';

export class Dot {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.collected = false;
        this.size = 6;
        this.pulseOffset = Math.random() * Math.PI * 2; // Random pulse offset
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

    draw(ctx, time) {
        if (this.collected) return;

        const centerX = this.x + CONSTANTS.CELL_SIZE / 2;
        const centerY = this.y + CONSTANTS.CELL_SIZE / 2;

        // Pulsing effect
        const pulse = Math.sin(time * 0.005 + this.pulseOffset) * 0.5 + 0.5;
        const currentSize = this.size * (0.8 + pulse * 0.4);

        // Glow effect
        const gradient = ctx.createRadialGradient(
            centerX, centerY, 0,
            centerX, centerY, currentSize * 2
        );
        gradient.addColorStop(0, CONSTANTS.COLORS.DOT);
        gradient.addColorStop(0.5, 'rgba(255, 255, 0, 0.5)');
        gradient.addColorStop(1, 'rgba(255, 255, 0, 0)');

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(centerX, centerY, currentSize * 2, 0, Math.PI * 2);
        ctx.fill();

        // Main dot
        ctx.fillStyle = CONSTANTS.COLORS.DOT;
        ctx.beginPath();
        ctx.arc(centerX, centerY, currentSize, 0, Math.PI * 2);
        ctx.fill();
    }
}
