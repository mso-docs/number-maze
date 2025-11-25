// GameState - Manages the overall game state
import { CONSTANTS } from '../constants.js';

export class GameState {
    constructor() {
        this.state = CONSTANTS.STATES.START;
        this.lives = CONSTANTS.INITIAL_LIVES;
        this.level = 1;
        this.powerFruits = 0;
        this.isPaused = false;
    }

    setState(newState) {
        this.state = newState;
    }

    getState() {
        return this.state;
    }

    isPlaying() {
        return this.state === CONSTANTS.STATES.PLAYING;
    }

    isGameOver() {
        return this.state === CONSTANTS.STATES.GAME_OVER;
    }

    isShopOpen() {
        return this.state === CONSTANTS.STATES.SHOP;
    }

    loseLife() {
        this.lives--;
        if (this.lives <= 0) {
            this.setState(CONSTANTS.STATES.GAME_OVER);
            return true;
        }
        return false;
    }

    getLives() {
        return this.lives;
    }

    nextLevel() {
        this.level++;
    }

    getLevel() {
        return this.level;
    }

    addPowerFruit() {
        this.powerFruits++;
    }

    usePowerFruit() {
        if (this.powerFruits > 0) {
            this.powerFruits--;
            return true;
        }
        return false;
    }

    getPowerFruits() {
        return this.powerFruits;
    }

    reset() {
        this.state = CONSTANTS.STATES.START;
        this.lives = CONSTANTS.INITIAL_LIVES;
        this.level = 1;
        this.powerFruits = 0;
        this.isPaused = false;
    }

    pause() {
        this.isPaused = true;
    }

    resume() {
        this.isPaused = false;
    }

    togglePause() {
        this.isPaused = !this.isPaused;
    }
}
