# TerraWreck: Relic Breakers

A full-screen 3D browser arcade adventure about exploring stylized ancient sites and clearing monumental relic structures, section by section.

## Play

https://mhmdparsaglchwb-cmd.github.io/TerraWreck/

The game is published as a static GitHub Pages site and loads Three.js from jsDelivr. An internet connection is needed to load the game engine. Expedition progress and upgrades are saved locally in the browser.

## Game loop

- Explore a small 3D desert island around each landmark.
- Move around the monument, orbit the camera and aim at highlighted stone sections.
- Use the fictional arcade **Relic Burst** action to clear a targeted section. This is a stylized game mechanic, not a real-world demolition simulation.
- Earn relic score and coins, choose occasional upgrade cards, and unlock the next ancient site.
- Five handcrafted stages: Sun Gate, Broken Colossus, Lost Obelisk, Temple of Echoes and Crown Pyramid.

## Controls

| Action | Touch | Desktop |
|---|---|---|
| Move | Left joystick | WASD / arrow keys |
| Look | Drag on right half | Drag with mouse |
| Clear a section | Relic Burst button | Click / E |
| Hop | — | Space |
| Pause | Top-right button | Escape |

## Graphics

The Settings menu offers High, Balanced and Performance modes. Balanced is the default for mobile devices. The game uses procedural stone textures, original geometry, lighting, shadows and debris effects.

## Project structure

- `index.html` — game interface and overlays
- `src/main.js` — 3D scene, camera, input, interactions, progression and save data
- `src/levels.js` — ancient stage definitions
- `src/style.css` — responsive full-screen interface

The GitHub Actions workflow publishes the repository root to GitHub Pages.
