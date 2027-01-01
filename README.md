# TerraWreck: Relic Breakers

A full-screen, mobile-first 3D browser arcade game. Explore five stylized ancient sites and clear each landmark section by section using a fictional **Resonance** action.

## Play

Open the GitHub Pages deployment:

https://mhmdparsaglchwb-cmd.github.io/TerraWreck/

The game uses Three.js as an ES module from jsDelivr. An internet connection is required to load the engine. Progress is saved locally in the browser on the same device.

## Current gameplay

- Five stages: Sun Gate, Colossus, Obelisk, Temple of Echoes, and Crown Pyramid.
- Original procedural 3D geometry, generated stone textures, desert scenery, lighting, shadows, and debris effects.
- Arcade-only fictional resonance interaction. No real-world demolition instructions or simulation.
- Stage unlocks, stars, score, pause, restart, map, and local progress saving.
- Touch movement pad, resonance button, hop button, and desktop keyboard controls.
- Fullscreen mode and responsive portrait / landscape HUD.

## Controls

| Action | Touch | Keyboard |
|---|---|---|
| Move | Left movement pad | WASD / arrow keys |
| Resonance | Hold RESONANCE | E |
| Hop | HOP | Space |
| Pause | Top-right pause | Escape |
| Camera orbit | — | Mouse drag |
| Camera zoom | — | Mouse wheel |

## Development

The project is static-hosted on GitHub Pages. Three.js is loaded as an ES module. The official Three.js manual documents this CDN + static-hosting approach: https://threejs.org/manual/pages/installation.html

## Publish

The GitHub Actions workflow in `.github/workflows/deploy.yml` publishes the repository root on pushes to `main`.
