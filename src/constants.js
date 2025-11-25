// Game Constants
export const CONSTANTS = {
    // Canvas dimensions
    CANVAS_WIDTH: 800,
    CANVAS_HEIGHT: 600,
    
    // Grid settings
    CELL_SIZE: 40,
    GRID_WIDTH: 20,  // 800 / 40
    GRID_HEIGHT: 15, // 600 / 40
    
    // Game settings
    INITIAL_LIVES: 3,
    ENEMY_COUNT: 4,
    DOTS_TO_COMPLETE_LEVEL: 50, // Minimum dots per level
    
    // Enemy behavior
    ENEMY_VISION_RANGE: 220,
    ENEMY_VISION_ANGLE: Math.PI / 2.5, // ~72 degrees cone
    ENEMY_PATROL_TURN_INTERVAL: 45,
    ENEMY_BASE_RELEASE_MIN: 45,
    ENEMY_BASE_RELEASE_MAX: 120,
    ENEMY_CHASE_MEMORY: 60,

    // Power fruit settings
    POWER_DURATION: 8000, // 8 seconds
    POWER_FRUIT_SPAWN_CHANCE: 0.15, // 15% chance per level
    POWER_FRUITS_PER_LEVEL: 2,
    EXTRA_POWER_FRUIT_CHANCE: 0.35,
    
    // Shop settings
    POWER_FRUIT_COST: 50,
    
    // Speed settings (pixels per frame at 60fps)
    PLAYER_SPEED: 3,
    ENEMY_SPEED: 2,
    POWERED_ENEMY_SPEED: 1.5,
    
    // Colors
    COLORS: {
        WALL: '#1e3a8a',
        PATH: '#000000',
        DOT: '#ffff00',
        PLAYER: '#ff8c00',
        ENEMY_NORMAL: ['#ff0000', '#00ffff', '#ff00ff', '#ffa500'],
        ENEMY_SCARED: '#0000ff',
        POWER_FRUIT: '#ff1493'
    },
    
    // Game states
    STATES: {
        START: 'START',
        PLAYING: 'PLAYING',
        SHOP: 'SHOP',
        GAME_OVER: 'GAME_OVER',
        PAUSED: 'PAUSED'
    }
};
