// UI - User interface manager
export class UI {
    constructor() {
        this.scoreElement = document.getElementById('score');
        this.livesElement = document.getElementById('lives');
        this.levelElement = document.getElementById('level');
        this.powerFruitsElement = document.getElementById('powerFruits');
    }

    updateScore(score) {
        this.scoreElement.textContent = score;
    }

    updateLives(lives) {
        this.livesElement.textContent = lives;
    }

    updateLevel(level) {
        this.levelElement.textContent = level;
    }

    updatePowerFruits(count) {
        this.powerFruitsElement.textContent = count;
    }

    showStartScreen(onStart) {
        const modal = document.getElementById('startModal');
        const overlay = document.getElementById('overlay');
        const button = document.getElementById('startGame');

        modal.style.display = 'block';
        overlay.style.display = 'block';

        const handler = () => {
            modal.style.display = 'none';
            overlay.style.display = 'none';
            button.removeEventListener('click', handler);
            onStart();
        };

        button.addEventListener('click', handler);
    }

    showGameOver(score, onRestart) {
        const modal = document.getElementById('gameOverModal');
        const overlay = document.getElementById('overlay');
        const button = document.getElementById('restartGame');
        const scoreText = document.getElementById('finalScore');
        const title = document.getElementById('gameOverTitle');

        title.textContent = 'Game Over!';
        scoreText.textContent = `Final Score: ${score}`;

        modal.style.display = 'block';
        overlay.style.display = 'block';

        const handler = () => {
            modal.style.display = 'none';
            overlay.style.display = 'none';
            button.removeEventListener('click', handler);
            onRestart();
        };

        button.addEventListener('click', handler);
    }

    hideAllModals() {
        document.getElementById('startModal').style.display = 'none';
        document.getElementById('gameOverModal').style.display = 'none';
        document.getElementById('shopModal').style.display = 'none';
        document.getElementById('overlay').style.display = 'none';
    }
}
