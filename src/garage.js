// The garage hall: floor, walls, ceiling, bay markings, spotlights,
// wall plaques and the entrance sign. Cars are placed in bays that
// alternate left/right down the hall in chronological order.

import * as THREE from 'three';

export const HALL = {
  halfWidth: 8,       // wall at x = ±8
  bayX: 4.7,          // car distance from centreline
  firstBayZ: 8,
  baySpacing: 9,
  entranceZ: 0,
};

export function hallLength(carCount) {
  return HALL.firstBayZ + carCount * HALL.baySpacing + 4;
}

function makeTextTexture({ lines, width = 1024, height = 512, bg = '#14161a', pad = 60 }) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = '#e8b34b';
  ctx.lineWidth = 6;
  ctx.strokeRect(14, 14, width - 28, height - 28);

  let y = pad + 10;
  for (const line of lines) {
    ctx.font = line.font;
    ctx.fillStyle = line.color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(line.text, width / 2, y);
    y += line.gap;
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function makePlaque(car) {
  const tex = makeTextTexture({
    lines: [
      { text: String(car.year), font: 'bold 150px Georgia, serif', color: '#e8b34b', gap: 175 },
      { text: `${car.make} ${car.model}`, font: 'bold 76px Georgia, serif', color: '#f0efe9', gap: 105 },
      { text: car.colorName, font: 'italic 52px Georgia, serif', color: '#9aa0a8', gap: 0 },
    ],
  });
  const plaque = new THREE.Mesh(
    new THREE.PlaneGeometry(2.6, 1.3),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7 }),
  );
  return plaque;
}

function makeFloorYear(year) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 512, 256);
  ctx.font = 'bold 140px Georgia, serif';
  ctx.fillStyle = 'rgba(232, 179, 75, 0.85)';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(year), 256, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(2.4, 1.2),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }),
  );
  // Laid flat, spun 180° in-plane so it reads right walking in from the entrance
  mesh.rotation.set(-Math.PI / 2, 0, Math.PI);
  mesh.position.y = 0.012;
  return mesh;
}

export function buildGarage(scene, carCount) {
  const length = hallLength(carCount);

  const concrete = new THREE.MeshStandardMaterial({ color: 0x54575c, roughness: 0.95 });
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x3a3d42, roughness: 0.9 });
  const ceilMat = new THREE.MeshStandardMaterial({ color: 0x26282c, roughness: 0.9 });

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(HALL.halfWidth * 2, length), concrete);
  floor.rotation.x = -Math.PI / 2;
  floor.position.z = length / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  // Centre walkway strip
  const strip = new THREE.Mesh(
    new THREE.PlaneGeometry(2.4, length),
    new THREE.MeshStandardMaterial({ color: 0x63666b, roughness: 0.9 }),
  );
  strip.rotation.x = -Math.PI / 2;
  strip.position.set(0, 0.005, length / 2);
  strip.receiveShadow = true;
  scene.add(strip);

  const ceilY = 4.6;
  for (const s of [-1, 1]) {
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(length, ceilY), wallMat);
    wall.rotation.y = -s * Math.PI / 2;
    wall.position.set(s * HALL.halfWidth, ceilY / 2, length / 2);
    scene.add(wall);
  }
  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(HALL.halfWidth * 2, ceilY), wallMat);
  backWall.position.set(0, ceilY / 2, length);
  backWall.rotation.y = Math.PI;
  scene.add(backWall);
  const frontWall = new THREE.Mesh(new THREE.PlaneGeometry(HALL.halfWidth * 2, ceilY), wallMat);
  frontWall.position.set(0, ceilY / 2, HALL.entranceZ);
  scene.add(frontWall);

  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(HALL.halfWidth * 2, length), ceilMat);
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(0, ceilY, length / 2);
  scene.add(ceiling);

  // Ceiling light strips (visual) + point lights (actual light)
  const stripMat = new THREE.MeshBasicMaterial({ color: 0xfff4dd });
  for (let z = 6; z < length; z += 7) {
    const lightStrip = new THREE.Mesh(new THREE.PlaneGeometry(0.35, 4.2), stripMat);
    lightStrip.rotation.x = Math.PI / 2;
    lightStrip.position.set(0, ceilY - 0.02, z);
    scene.add(lightStrip);
  }
  for (let z = 8; z < length; z += 14) {
    const pl = new THREE.PointLight(0xfff0d6, 22, 22, 1.6);
    pl.position.set(0, ceilY - 0.6, z);
    scene.add(pl);
  }
  scene.add(new THREE.HemisphereLight(0xdfe6ee, 0x2a2c30, 0.55));

  // Entrance sign on the inside of the front wall
  const signTex = makeTextTexture({
    width: 2048,
    height: 512,
    bg: '#101216',
    lines: [
      { text: 'THE VIRTUAL GARAGE', font: 'bold 170px Georgia, serif', color: '#e8b34b', gap: 210 },
      { text: 'a drive through the cars of our lives', font: 'italic 74px Georgia, serif', color: '#9aa0a8', gap: 0 },
    ],
  });
  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(9, 2.25),
    new THREE.MeshBasicMaterial({ map: signTex }),
  );
  sign.position.set(0, 2.7, HALL.entranceZ + 0.02);
  scene.add(sign);

  return { length, ceilY };
}

// Places one car's bay: spotlight, plaque, floor year. Returns placement info.
export function buildBay(scene, index, car, carGroup) {
  const side = index % 2 === 0 ? -1 : 1; // first car on the left
  const z = HALL.firstBayZ + index * HALL.baySpacing;
  const x = side * HALL.bayX;

  // Car faces the walkway, angled slightly toward the entrance
  carGroup.position.set(x, 0, z);
  carGroup.rotation.y = side < 0 ? Math.PI / 2 + 0.3 : -Math.PI / 2 - 0.3;
  scene.add(carGroup);

  const spot = new THREE.SpotLight(0xfff2da, 90, 16, 0.55, 0.45, 1.4);
  spot.position.set(x * 0.75, 4.3, z);
  spot.target = carGroup;
  spot.castShadow = true;
  spot.shadow.mapSize.set(512, 512);
  scene.add(spot);

  const plaque = makePlaque(car);
  plaque.position.set(side * (HALL.halfWidth - 0.03), 2.35, z);
  plaque.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2;
  scene.add(plaque);

  const yearMark = makeFloorYear(car.year);
  yearMark.position.x = side * 2.4;
  yearMark.position.z = z;
  scene.add(yearMark);

  return { x, z, side, radius: 2.6 };
}
