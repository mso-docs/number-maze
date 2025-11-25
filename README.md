# 🔢 Number Maze - Action Maze Chase Game

An exciting maze chase game where you play as an orange Number 2, collecting dots while avoiding evil shapes!

## 🎮 Game Features

- **Dynamic Player**: Control an orange Number 2 character with eyes and a mouth
- **Four Evil Enemies**: Avoid four different evil shapes (square, triangle, circle, star) with frowny faces
- **Randomly Generated Mazes**: Each level features a unique, procedurally generated maze
- **Power-Up System**: Collect power fruits to temporarily turn the tables and eat your enemies
- **Shop System**: Exchange dots for power fruits between levels
- **Lives System**: You have 3 lives to complete as many levels as possible
- **High Score Tracking**: Your dots serve as your score, saved locally
- **Progressive Difficulty**: Each level increases the challenge

## 🕹️ How to Play

### Controls
- **Arrow Keys**: Move your Number 2 character through the maze
- **Spacebar**: Use a stored power fruit (when you have one)

### Gameplay
1. **Collect Dots**: Navigate the maze and eat all the yellow dots
2. **Avoid Enemies**: Four evil shapes will chase you - don't let them catch you!
3. **Power Fruits**: Collect pink power fruits to activate power mode
4. **Power Mode**: When powered up, you can eat the enemies for bonus points
5. **Complete Levels**: Collect all dots to finish the level
6. **Shop**: Between levels, spend dots to buy power fruits for the next level
7. **Survive**: You have 3 lives - game over when all lives are lost!

### Scoring
- **1 point** per dot collected
- **50 points** per power fruit collected
- **100 points** per enemy eaten during power mode
- Your total dots = your high score!

## 📁 Project Structure

```
No2-Maze/
├── index.html              # Main HTML file with UI and styling
└── src/
    ├── constants.js        # Game constants and configuration
    ├── main.js            # Entry point
    ├── Game.js            # Main game controller
    ├── utils/
    │   └── Vector2D.js    # 2D vector math utility
    ├── entities/
    │   ├── Entity.js      # Base entity class
    │   ├── Player.js      # Player character (Number 2)
    │   └── Enemy.js       # Enemy characters (evil shapes)
    ├── world/
    │   └── Maze.js        # Maze generation and rendering
    ├── items/
    │   ├── Dot.js         # Collectible dots
    │   └── PowerFruit.js  # Power-up fruits
    ├── ui/
    │   ├── UI.js          # UI management
    │   └── Shop.js        # Shop interface
    └── managers/
        ├── ScoreManager.js    # Score and high score tracking
        └── GameState.js       # Game state management
```

## 🏗️ Architecture

The game follows clean architecture principles with modular design:

- **Separation of Concerns**: Each class has a single responsibility
- **Entity System**: Base `Entity` class extended by `Player` and `Enemy`
- **Component-Based**: Items, UI, and managers are separate modules
- **State Management**: Centralized game state handling
- **Procedural Generation**: Random maze generation using recursive backtracking

## 🚀 Running the Game

### Option 1: Simple Local Server
```bash
# Using Python 3
python -m http.server 8000

# Using Node.js (if you have http-server installed)
npx http-server

# Then open: http://localhost:8000
```

### Option 2: VS Code Live Server
1. Install "Live Server" extension in VS Code
2. Right-click on `index.html`
3. Select "Open with Live Server"

### Option 3: Direct File Open
Simply open `index.html` in a modern web browser that supports ES6 modules.

## 🎨 Game Objects

### Player (Number 2)
- Orange circular character with the number "2"
- Has eyes and a smile
- Turns golden during power mode
- Speed: 3 pixels/frame

### Enemies (Evil Shapes)
- **Square**: Red rectangular enemy
- **Triangle**: Cyan triangular enemy
- **Circle**: Magenta circular enemy
- **Star**: Orange star-shaped enemy
- All have evil frowny faces
- Turn blue when scared (during power mode)
- Speed: 2 pixels/frame (1.5 when scared)

### Items
- **Dots**: Yellow collectible dots (6px radius)
- **Power Fruits**: Pink cherry-like power-ups (16px)

## ⚙️ Customization

You can easily customize game parameters in `src/constants.js`:

```javascript
CONSTANTS = {
    INITIAL_LIVES: 3,           // Starting lives
    ENEMY_COUNT: 4,             // Number of enemies
    POWER_DURATION: 8000,       // Power mode duration (ms)
    PLAYER_SPEED: 3,            // Player movement speed
    ENEMY_SPEED: 2,             // Enemy movement speed
    POWER_FRUIT_COST: 50,       // Shop price for power fruits
    // ... and more!
}
```

## 🔧 Technical Details

- **Canvas-based rendering**: Uses HTML5 Canvas API
- **60 FPS game loop**: Smooth animation using `requestAnimationFrame`
- **Collision detection**: Circle-based collision for smooth gameplay
- **Pathfinding**: Simple AI with direction-based enemy movement
- **Local storage**: High scores saved in browser
- **Responsive UI**: Modal-based shop and game over screens

## 🎯 Game Tips

1. **Plan Your Route**: Look ahead to plan efficient dot collection paths
2. **Use Power Mode Wisely**: Save power fruits for when you're cornered
3. **Corner Enemies**: Use power mode in tight spaces to eat multiple enemies
4. **Shop Strategy**: Buy power fruits before harder levels
5. **Lead Enemies**: Guide enemies away from uncollected dot areas
6. **Learn Enemy Patterns**: Each shape moves predictably - use this to your advantage

## 📝 License

This project is open source and available for educational purposes.

## 🎉 Enjoy the Game!

Challenge yourself to beat your high score and see how many levels you can complete!
