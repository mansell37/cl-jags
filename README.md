# The Virtual Garage (cl-jags)

A walkable 3D garage of the cars we've owned across our lifetimes. Walk down the
hall in chronological order, from the oldest car to the newest, and learn a bit
about each one along the way.

Built with [Three.js](https://threejs.org/) and Vite. Cars are stylised low-poly
models generated procedurally — matched by body shape, colour and signature
details (twin exhausts, roof racks) rather than licensed 3D assets.

## Controls

- **WASD / arrow keys** — walk
- **Mouse** — look around
- **Shift** — run
- **Esc** — release the mouse / menu
- On touch devices: drag on the left half to walk, right half to look.

Walk up to a car and its info card appears with specs, history and stories.

## Adding a car

Everything lives in [src/cars.js](src/cars.js). Add an entry with year, make,
model, colour, body type (`sedan`, `hatch`, `wagon`, `crossover`, `outback`),
engine details, a few facts, and an optional personal story. The garage lays
itself out automatically.

The six current cars each have a hand-tuned blueprint in
[src/carFactory.js](src/carFactory.js) (silhouette, windows, grille/light
styles); new cars fall back to the closest blueprint for their body type.

## Using real 3D models

Any car can swap its procedural model for a real one: download a `.glb`
(e.g. a Creative Commons model from sketchfab.com — downloads need a free
account), drop it in `public/models/`, and set on the car entry:

```js
modelFile: 'legacy-bp-wagon.glb',
modelRotationY: Math.PI / 2, // rotate so the nose faces +Z, if needed
```

The model is auto-scaled to the car's real length and sat on the floor;
`modelScale` and `modelYOffset` fine-tune it. If the file is missing or fails
to load, the procedural car stays. Keep the licence attribution (author +
model URL) in the car's entry as a comment.

## Running locally

```sh
npm install
npm run dev
```

## Deploying on Railway

Link this repo to a Railway service — no config needed. Railway's Node builder
runs `npm install`, `npm run build` (Vite builds to `dist/`) and `npm start`
(serves `dist/` on `$PORT`).
