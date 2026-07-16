// Procedural low-poly car models. Each car is built from rounded boxes and
// cylinders so we can match body shape, colour and signature details
// (twin exhausts, roof racks) without needing licensed 3D assets.
//
// Car local space: forward = +Z, up = +Y. Units are metres.

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// cabin.slantF / slantR: how far the windscreen / rear glass lean back (m).
// A sedan has a long sloped rear deck; a wagon's tailgate is near-vertical.
const BODY_SPECS = {
  sedan: {
    length: 4.3, width: 1.68, clearance: 0.2, bodyH: 0.5,
    cabin: { len: 2.4, h: 0.58, zOff: -0.15, slantF: 0.62, slantR: 0.55 },
    wheelR: 0.32,
  },
  hatch: {
    length: 4.1, width: 1.68, clearance: 0.19, bodyH: 0.5,
    cabin: { len: 2.5, h: 0.62, zOff: -0.5, slantF: 0.6, slantR: 0.2 },
    wheelR: 0.32,
  },
  wagon: {
    length: 4.65, width: 1.73, clearance: 0.2, bodyH: 0.52,
    cabin: { len: 3.0, h: 0.62, zOff: -0.6, slantF: 0.62, slantR: 0.14 },
    wheelR: 0.33,
  },
  crossover: {
    length: 4.45, width: 1.78, clearance: 0.3, bodyH: 0.56,
    cabin: { len: 2.7, h: 0.66, zOff: -0.42, slantF: 0.58, slantR: 0.3 },
    wheelR: 0.37, cladding: true,
  },
  outback: {
    length: 4.85, width: 1.85, clearance: 0.29, bodyH: 0.58,
    cabin: { len: 3.1, h: 0.66, zOff: -0.6, slantF: 0.62, slantR: 0.16 },
    wheelR: 0.38, cladding: true,
  },
};

const glassMat = new THREE.MeshStandardMaterial({
  color: 0x0e1a24, roughness: 0.08, metalness: 0.9,
});
const tyreMat = new THREE.MeshStandardMaterial({ color: 0x161616, roughness: 0.9 });
const hubMat = new THREE.MeshStandardMaterial({ color: 0xb8bcc0, roughness: 0.3, metalness: 0.85 });
const claddingMat = new THREE.MeshStandardMaterial({ color: 0x2b2d2f, roughness: 0.85 });
const chromeMat = new THREE.MeshStandardMaterial({ color: 0xd8dcdf, roughness: 0.15, metalness: 1.0 });
const headlightMat = new THREE.MeshStandardMaterial({
  color: 0xfff6d8, emissive: 0xfff2c0, emissiveIntensity: 0.5, roughness: 0.2,
});
const taillightMat = new THREE.MeshStandardMaterial({
  color: 0x991111, emissive: 0xcc1414, emissiveIntensity: 0.4, roughness: 0.25,
});
const grilleMat = new THREE.MeshStandardMaterial({ color: 0x1c1e20, roughness: 0.6 });

function rbox(w, h, d, r = 0.05) {
  return new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2, h / 2, d / 2));
}

// Extrude a side-profile shape (x = car z, y = up) across the car's width.
function extrudeProfile(points, width, material, bevel = 0.02) {
  const shape = new THREE.Shape();
  shape.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) shape.lineTo(points[i][0], points[i][1]);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: width, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2,
  });
  geo.translate(0, 0, -width / 2);
  const mesh = new THREE.Mesh(geo, material);
  mesh.rotation.y = -Math.PI / 2; // profile x-axis becomes car z (forward)
  return mesh;
}

// Cabin greenhouse: painted trapezoid with a wider glass band inset into it,
// so the pillars show paint and the sides/screens show glass.
function makeCabin(spec, paintMat) {
  const { len, h, slantF, slantR } = spec.cabin;
  const zF = len / 2;
  const zR = -len / 2;
  const group = new THREE.Group();

  const cabW = spec.width * 0.86;
  const cabin = extrudeProfile(
    [[zR, 0], [zF, 0], [zF - slantF, h], [zR + slantR, h]],
    cabW, paintMat, 0.03,
  );
  group.add(cabin);

  const frontAt = (y) => zF - slantF * (y / h);
  const rearAt = (y) => zR + slantR * (y / h);
  const y0 = h * 0.2;
  const y1 = h * 0.86;
  const m = 0.11; // pillar width
  const glass = extrudeProfile(
    [
      [rearAt(y0) + m, y0],
      [frontAt(y0) - m, y0],
      [frontAt(y1) - m, y1],
      [rearAt(y1) + m, y1],
    ],
    cabW + 0.06, glassMat, 0.01,
  );
  group.add(glass);
  return group;
}

function addWheel(group, spec, x, z) {
  const wheel = new THREE.Mesh(
    new THREE.CylinderGeometry(spec.wheelR, spec.wheelR, 0.24, 20),
    tyreMat,
  );
  wheel.rotation.z = Math.PI / 2;
  wheel.position.set(x, spec.wheelR, z);
  group.add(wheel);

  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(spec.wheelR * 0.55, spec.wheelR * 0.55, 0.26, 12),
    hubMat,
  );
  hub.rotation.z = Math.PI / 2;
  hub.position.set(x, spec.wheelR, z);
  group.add(hub);
}

export function buildCar(car) {
  const spec = BODY_SPECS[car.bodyType] || BODY_SPECS.sedan;
  const group = new THREE.Group();

  const paintMat = new THREE.MeshStandardMaterial({
    color: car.colorHex, roughness: 0.28, metalness: 0.55,
  });

  // Lower body
  const bodyY = spec.clearance + spec.bodyH / 2;
  const body = new THREE.Mesh(rbox(spec.width, spec.bodyH, spec.length, 0.09), paintMat);
  body.position.y = bodyY;
  group.add(body);

  // Cabin greenhouse with sloped windscreen / rear glass
  const cabinBaseY = spec.clearance + spec.bodyH - 0.05;
  const cabin = makeCabin(spec, paintMat);
  cabin.position.set(0, cabinBaseY, spec.cabin.zOff);
  group.add(cabin);

  // Wheels — pushed out slightly proud of the body so they read clearly
  const wx = spec.width / 2 - 0.01;
  const wz = spec.length * 0.32;
  addWheel(group, spec, wx, wz);
  addWheel(group, spec, -wx, wz);
  addWheel(group, spec, wx, -wz);
  addWheel(group, spec, -wx, -wz);

  // Face: grille + headlights (front = +Z)
  const noseZ = spec.length / 2 + 0.005;
  const grille = new THREE.Mesh(new THREE.BoxGeometry(spec.width * 0.42, 0.14, 0.06), grilleMat);
  grille.position.set(0, bodyY + 0.05, noseZ);
  group.add(grille);
  for (const s of [-1, 1]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.13, 0.06), headlightMat);
    hl.position.set(s * (spec.width / 2 - 0.28), bodyY + 0.06, noseZ);
    group.add(hl);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.12, 0.06), taillightMat);
    tl.position.set(s * (spec.width / 2 - 0.26), bodyY + 0.08, -noseZ);
    group.add(tl);
  }

  // Bumpers
  for (const s of [-1, 1]) {
    const bumper = new THREE.Mesh(
      rbox(spec.width * 0.98, 0.14, 0.12, 0.05),
      spec.cladding ? claddingMat : paintMat,
    );
    bumper.position.set(0, spec.clearance + 0.09, s * (spec.length / 2 - 0.02));
    group.add(bumper);
  }

  // Mirrors
  for (const s of [-1, 1]) {
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.09, 0.14), paintMat);
    mirror.position.set(
      s * (spec.width / 2 + 0.06),
      spec.clearance + spec.bodyH + 0.08,
      spec.cabin.zOff + spec.cabin.len / 2 - 0.12,
    );
    group.add(mirror);
  }

  // Lower-body cladding for the crossovers
  if (spec.cladding) {
    for (const s of [-1, 1]) {
      const sill = new THREE.Mesh(
        rbox(0.08, 0.16, spec.length * 0.72, 0.03),
        claddingMat,
      );
      sill.position.set(s * (spec.width / 2 - 0.01), spec.clearance + 0.06, 0);
      group.add(sill);
    }
  }

  // Exhaust: twin dual pipes for the 3.0R, single pipe otherwise
  const pipeGeo = new THREE.CylinderGeometry(0.045, 0.045, 0.16, 10);
  const pipeXs = car.twinExhaust ? [-0.62, -0.48, 0.48, 0.62] : [-0.5];
  for (const px of pipeXs) {
    const pipe = new THREE.Mesh(pipeGeo, chromeMat);
    pipe.rotation.x = Math.PI / 2;
    pipe.position.set(px * (spec.width / 2) / 0.62 * 0.62, spec.clearance + 0.02, -(spec.length / 2 + 0.03));
    group.add(pipe);
  }

  // Roof rails / roof racks (sit on the flat roof between the slants)
  const roofY = cabinBaseY + spec.cabin.h + 0.04;
  const roofLen = spec.cabin.len - spec.cabin.slantF - spec.cabin.slantR;
  const roofZ = spec.cabin.zOff + (spec.cabin.slantR - spec.cabin.slantF) / 2;
  if (car.roofRails || car.roofRacks) {
    for (const s of [-1, 1]) {
      const rail = new THREE.Mesh(rbox(0.07, 0.07, roofLen * 0.95, 0.03), chromeMat);
      rail.position.set(s * spec.width * 0.34, roofY, roofZ);
      group.add(rail);
    }
  }
  if (car.roofRacks) {
    for (const zOff of [-1, 1]) {
      const bar = new THREE.Mesh(rbox(spec.width * 0.74, 0.06, 0.08, 0.03), claddingMat);
      bar.position.set(0, roofY + 0.05, roofZ + zOff * roofLen * 0.3);
      group.add(bar);
    }
  }

  group.traverse((obj) => {
    if (obj.isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });

  group.userData.car = car;
  group.userData.length = spec.length;
  return group;
}
