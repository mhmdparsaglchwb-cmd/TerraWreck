# TerraWreck

**TerraWreck** is an original 3D browser-based heavy earthworks game focused on operating machinery, excavating layered terrain, collecting resources, and upgrading equipment.

## Current build

The first playable foundation is now in the repository:

- Procedural 3D desert worksite with a pyramid landmark, rocks, lighting, fog, and shadows.
- A third-person excavator assembled from 3D geometry.
- Terrain deformation while digging, with soil extraction and credit rewards.
- Progression currency, equipment levels, fuel, and local save data.
- Touch joystick and dig button for phones; WASD / arrow keys and E for keyboard.
- Camera orbit with mouse drag, zoom with wheel, and fullscreen toggle.
- Responsive HUD designed for mobile screens.

## Run

Open the repository with GitHub Pages enabled, or serve the root directory with any static web server. The game loads Three.js as an ES module from jsDelivr, so an internet connection is required for the library.

## Controls

| Action | Mobile | Keyboard / Desktop |
|---|---|---|
| Drive | Left joystick | WASD / arrow keys |
| Dig | Hold DIG | Hold E |
| Orbit camera | — | Drag canvas |
| Zoom | — | Mouse wheel |
| Fullscreen | Top-right button | Top-right button |

## Roadmap

1. Improve excavation physics and add distinct soil / rock strata.
2. Add more machinery, attachments, missions, and worksite regions.
3. Add a server-backed multiplayer mode and authoritative shared world state.
4. Optimize rendering and input for mid-range Android devices.

This is an actively developed prototype foundation, not yet the final multiplayer release.

## Publish on GitHub Pages

1. Open **Settings → Pages** in this repository.
2. Under **Build and deployment → Source**, choose **GitHub Actions**.
3. The included workflow deploys the site after pushes to `main`.
4. After a successful deployment, open the Pages URL shown in the workflow's deployment environment.
