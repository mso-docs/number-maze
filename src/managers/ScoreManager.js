// ScoreManager - Manages score and high score
export class ScoreManager {
    constructor() {
        this.score = 0;
        this.highScore = this.loadHighScore();
    }

    addPoints(points) {
        this.score += points;
        if (this.score > this.highScore) {
            this.highScore = this.score;
            this.saveHighScore();
        }
    }

    getScore() {
        return this.score;
    }

    getHighScore() {
        return this.highScore;
    }

    reset() {
        this.score = 0;
    }

    loadHighScore() {
        const saved = localStorage.getItem('numberMazeHighScore');
        return saved ? parseInt(saved, 10) : 0;
    }

    saveHighScore() {
        localStorage.setItem('numberMazeHighScore', this.highScore.toString());
    }
}
