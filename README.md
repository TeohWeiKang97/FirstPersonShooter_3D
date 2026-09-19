# Arena FPS

A lightweight browser-based first-person shooter built with vanilla HTML, CSS, and JavaScript. Navigate a raycast-style 3D arena, aim at a computer-controlled opponent, and defeat it using keyboard controls.

## Features

- Raycast-style 3D first-person view rendered on an HTML5 canvas
- Player movement and turning using the arrow keys
- Shooting with the Space key
- Computer-controlled enemy with movement, strafing, line-of-sight detection, and shooting
- Player and enemy health points
- Hit and miss feedback
- Victory and elimination states
- Restart button to replay the match
- Responsive layout for smaller screens

## Controls

| Key | Action |
|---|---|
| Arrow Up | Move forward |
| Arrow Down | Move backward |
| Arrow Left | Turn left |
| Arrow Right | Turn right |
| Space | Shoot |
| Restart Match | Restart the game after victory or defeat |

## Project Structure

```text
.
├── index.html   # Game interface and HUD
├── styles.css   # Layout and visual styling
├── game.js      # Game logic, rendering, controls, and enemy AI
└── README.md
```

## How to Run

1. Clone or download this repository.
2. Open `index.html` in a modern web browser.
3. Use the arrow keys to move and turn.
4. Press **Space** to shoot the enemy.

No build tools, frameworks, or external dependencies are required.

## Technical Overview

- **HTML5 Canvas:** Renders the first-person view, walls, enemy sprite, and crosshair.
- **JavaScript:** Handles game state, movement, ray casting, shooting, collision checks, enemy behavior, and the animation loop.
- **CSS:** Provides the HUD, dark-themed interface, responsive layout, and canvas styling.
- **Ray Casting:** Casts rays across the player's field of view to estimate wall distance and create a pseudo-3D perspective.
- **Enemy AI:** Tracks the player, approaches when far away, strafes when nearby, and shoots when the player is visible and within range.

## Future Improvements

- Add multiple levels and arena layouts
- Add sound effects and background music
- Introduce weapons, ammunition, and reload mechanics
- Improve enemy graphics and animations
- Add score tracking and difficulty levels
- Add mobile/touch controls
- Add textured walls and enhanced lighting

## License

This project is available for learning and personal experimentation. Add a license file if you plan to distribute or reuse the project publicly.
