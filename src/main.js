// Main entry point
import { Game } from './Game.js';

// Wait for DOM to load
document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('gameCanvas');
    
    if (!canvas) {
        console.error('Canvas element not found!');
        return;
    }

    // Initialize game
    const game = new Game(canvas);

    // Handle window visibility changes
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            game.gameState.pause();
        } else {
            game.gameState.resume();
        }
    });

    console.log('Number Maze game initialized!');
    console.log('Controls: Arrow keys to move, Space to use power fruit');
});
