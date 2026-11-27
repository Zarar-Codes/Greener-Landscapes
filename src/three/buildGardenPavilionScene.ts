import * as THREE from 'three';
import type { ProceduralTextureSet } from './proceduralTextures';

export interface GreenRoofLayerInfo {
  id: string;
  index: string;
  title: string;
  role: string;
  baseY: number;
  explodeLift: number;
  group: THREE.Group;
}

export interface GardenPavilionSceneHandle {
  root: THREE.Group;
  layers: GreenRoofLayerInfo[];
  waterMesh: THREE.Mesh;
  grassInstanced: THREE.InstancedMesh;
  applyExplode: (factor: number) => void;
  updateSubtleMotion: (elapsed: number) => void;
  dispose: () => void;
}

function createBevelledSlabGeometry(width: number, depth: number, height: number, bevel = 0.03): THREE.ExtrudeGeometry {
  const hw = width / 2;
  const hd = depth / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-hw, -hd);
  shape.lineTo(hw, -hd);
  shape.lineTo(hw, hd);
  shape.lineTo(-hw, hd);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    steps: 1,
  });
  geo.rotateX(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

function seededRand(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function buildGardenPavilionScene(
  textures: ProceduralTextureSet,
  isSoftwareGl: boolean,
): GardenPavilionSceneHandle {
  const root = new THREE.Group();
  const geometriesToDispose: THREE.BufferGeometry[] = [];
  const materialsToDispose: THREE.Material[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometriesToDispose.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materialsToDispose.push(m);
    return m;
  };

  const rand = seededRand(2026);

  // Shared PBR Materials with varied roughness/metalness across adjacent parts
  const matGroundLawn = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x566b46,
      roughness: 0.94,
      metalness: 0.0,
    }),
  );

  const matPaving = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.pavingAlbedo,
      roughness: 0.82,
      metalness: 0.02,
    }),
  );

  const matDryStone = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.stoneAlbedo,
      bumpMap: textures.stoneBump,
      bumpScale: 0.07,
      roughness: 0.92,
      metalness: 0.0,
    }),
  );

  const matCedar = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.cedarAlbedo,
      bumpMap: textures.cedarBump,
      bumpScale: 0.035,
      roughness: 0.78,
      metalness: 0.02,
    }),
  );

  const matDarkTimber = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x3b322b,
      roughness: 0.84,
      metalness: 0.04,
    }),
  );

  const matAnthraciteMetal = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x262b28,
      roughness: 0.34,
      metalness: 0.78,
    }),
  );

  const matBrushedBronze = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xb6955a,
      roughness: 0.24,
      metalness: 0.92,
    }),
  );

  const matGlass = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xdbe7e1,
      roughness: 0.08,
      metalness: 0.05,
      transmission: isSoftwareGl ? 0 : 0.72,
      transparent: true,
      opacity: isSoftwareGl ? 0.36 : 0.88,
      ior: 1.52,
      thickness: 0.15,
      clearcoat: 1.0,
      depthWrite: false,
    }),
  );

  const matConcretePlinth = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x8e8c84,
      roughness: 0.9,
      metalness: 0.0,
    }),
  );

  const matJoistPine = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xc4a277,
      roughness: 0.76,
      metalness: 0.0,
    }),
  );

  const matEpdm = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x222624,
      roughness: 0.56,
      metalness: 0.08,
    }),
  );

  const matDrainageBoard = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x2d4338,
      bumpMap: textures.drainageBump,
      bumpScale: 0.05,
      roughness: 0.42,
      metalness: 0.12,
    }),
  );

  const matFilterFleece = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xd9d6ce,
      roughness: 0.95,
      metalness: 0.0,
    }),
  );

  const matSubstrate = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.soilAlbedo,
      bumpMap: textures.soilBump,
      bumpScale: 0.06,
      roughness: 0.96,
      metalness: 0.0,
    }),
  );

  const matSedumMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x4b6e3f,
      roughness: 0.88,
      metalness: 0.0,
    }),
  );

  const matWater = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x234039,
      roughness: 0.12,
      metalness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
      transparent: true,
      opacity: 0.92,
    }),
  );

  const matContactShadow = trackMat(
    new THREE.MeshBasicMaterial({
      map: textures.contactShadow,
      transparent: true,
      depthWrite: false,
      opacity: 0.46,
    }),
  );

  // =========================================================================
  // 1. NATURAL EXTENDED TERRAIN & COTSWOLD GARDEN TERRACE (No Boxed Void)
  // =========================================================================
  const groundPlane = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(42, 64)),
    matGroundLawn,
  );
  groundPlane.rotation.x = -Math.PI / 2;
  groundPlane.position.y = -0.04;
  groundPlane.receiveShadow = true;
  root.add(groundPlane);

  // Bevelled Limestone Main Terrace
  const terraceSlab = new THREE.Mesh(
    trackGeo(createBevelledSlabGeometry(9.6, 7.0, 0.18, 0.025)),
    matPaving,
  );
  terraceSlab.position.set(0.3, -0.02, 0.35);
  terraceSlab.receiveShadow = true;
  terraceSlab.castShadow = true;
  root.add(terraceSlab);

  // Soft Radial Contact Shadow under Pavilion
  const contactPlane = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(7.2, 5.2)),
    matContactShadow,
  );
  contactPlane.rotation.x = -Math.PI / 2;
  contactPlane.position.set(-0.6, 0.185, -0.35);
  root.add(contactPlane);

  // Cotswold Dry-Stone Retaining Wall (Rear & Left Natural Architectural Perimeter)
  const backWallGroup = new THREE.Group();
  const rearWall = new THREE.Mesh(
    trackGeo(createBevelledSlabGeometry(10.8, 0.55, 1.15, 0.03)),
    matDryStone,
  );
  rearWall.position.set(0.2, 0.0, -3.45);
  rearWall.castShadow = true;
  rearWall.receiveShadow = true;
  backWallGroup.add(rearWall);

  // Coping stones along top of dry-stone wall
  const copingGeo = trackGeo(new THREE.BoxGeometry(0.62, 0.09, 0.64));
  for (let i = 0; i < 17; i++) {
    const cope = new THREE.Mesh(copingGeo, matDryStone);
    cope.position.set(-4.8 + i * 0.625, 1.22, -3.45);
    cope.rotation.y = (rand() - 0.5) * 0.02;
    cope.castShadow = true;
    cope.receiveShadow = true;
    backWallGroup.add(cope);
  }
  root.add(backWallGroup);

  // Raised Planting Border behind Dry-Stone Wall
  const raisedBed = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(10.6, 0.9, 1.5)),
    matSubstrate,
  );
  raisedBed.position.set(0.2, 0.45, -4.45);
  raisedBed.receiveShadow = true;
  root.add(raisedBed);

  // =========================================================================
  // 2. COMPOSITE CEDAR GARDEN PAVILION (Primary Architecture, Grounded y=0.18)
  // =========================================================================
  const pavilionBaseY = 0.18;
  const pavilion = new THREE.Group();
  pavilion.position.set(-0.6, pavilionBaseY, -0.35);

  const pavW = 4.6;
  const pavD = 3.2;
  const pavH = 2.55;

  // Concrete Plinth
  const plinth = new THREE.Mesh(
    trackGeo(createBevelledSlabGeometry(pavW + 0.18, pavD + 0.18, 0.16, 0.015)),
    matConcretePlinth,
  );
  plinth.position.y = 0;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  pavilion.add(plinth);

  // Interior Floor & Warm Back Wall (visible through glazed doors)
  const interiorFloor = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(pavW - 0.3, 0.06, pavD - 0.3)),
    matJoistPine,
  );
  interiorFloor.position.y = 0.19;
  interiorFloor.receiveShadow = true;
  pavilion.add(interiorFloor);

  // Rear, Left, and Right Insulated Cedar Walls
  const wallBack = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(pavW, pavH, 0.24)),
    matCedar,
  );
  wallBack.position.set(0, 0.16 + pavH / 2, -pavD / 2 + 0.12);
  wallBack.castShadow = true;
  wallBack.receiveShadow = true;
  pavilion.add(wallBack);

  const wallLeft = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.24, pavH, pavD)),
    matCedar,
  );
  wallLeft.position.set(-pavW / 2 + 0.12, 0.16 + pavH / 2, 0);
  wallLeft.castShadow = true;
  wallLeft.receiveShadow = true;
  pavilion.add(wallLeft);

  const wallRight = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.24, pavH, pavD)),
    matCedar,
  );
  wallRight.position.set(pavW / 2 - 0.12, 0.16 + pavH / 2, 0);
  wallRight.castShadow = true;
  wallRight.receiveShadow = true;
  pavilion.add(wallRight);

  // Front Cedar Corner Piers
  const frontPierGeo = trackGeo(new THREE.BoxGeometry(0.62, pavH, 0.22));
  const pierL = new THREE.Mesh(frontPierGeo, matCedar);
  pierL.position.set(-pavW / 2 + 0.31, 0.16 + pavH / 2, pavD / 2 - 0.11);
  pierL.castShadow = true;
  pierL.receiveShadow = true;
  pavilion.add(pierL);

  const pierR = new THREE.Mesh(frontPierGeo, matCedar);
  pierR.position.set(pavW / 2 - 0.31, 0.16 + pavH / 2, pavD / 2 - 0.11);
  pierR.castShadow = true;
  pierR.receiveShadow = true;
  pavilion.add(pierR);

  // Anthracite Aluminium Corner Flashings (Metalness/Roughness Contrast)
  const cornerTrimGeo = trackGeo(new THREE.BoxGeometry(0.08, pavH + 0.04, 0.08));
  const cornerCoords: Array<[number, number]> = [
    [-pavW / 2, -pavD / 2],
    [pavW / 2, -pavD / 2],
    [-pavW / 2, pavD / 2],
    [pavW / 2, pavD / 2],
  ];
  for (const [cx, cz] of cornerCoords) {
    const trim = new THREE.Mesh(cornerTrimGeo, matAnthraciteMetal);
    trim.position.set(cx, 0.16 + pavH / 2, cz);
    trim.castShadow = true;
    pavilion.add(trim);
  }

  // Bi-Fold Glazed Front Doors + Mullions + Brushed Bronze Handles
  const doorOpeningW = pavW - 1.24;
  const doorOpeningH = pavH - 0.14;
  const frameZ = pavD / 2 - 0.14;

  const topFrame = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(doorOpeningW, 0.09, 0.12)),
    matAnthraciteMetal,
  );
  topFrame.position.set(0, 0.16 + doorOpeningH - 0.045, frameZ);
  pavilion.add(topFrame);

  const bottomTrack = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(doorOpeningW, 0.05, 0.14)),
    matAnthraciteMetal,
  );
  bottomTrack.position.set(0, 0.185, frameZ);
  pavilion.add(bottomTrack);

  const mullionGeo = trackGeo(new THREE.BoxGeometry(0.065, doorOpeningH, 0.1));
  const panelCount = 3;
  for (let m = 0; m <= panelCount; m++) {
    const mx = -doorOpeningW / 2 + (m * doorOpeningW) / panelCount;
    const mullion = new THREE.Mesh(mullionGeo, matAnthraciteMetal);
    mullion.position.set(mx, 0.16 + doorOpeningH / 2, frameZ);
    mullion.castShadow = true;
    pavilion.add(mullion);
  }

  const glassPane = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(doorOpeningW - 0.06, doorOpeningH - 0.12, 0.025)),
    matGlass,
  );
  glassPane.position.set(0, 0.16 + doorOpeningH / 2, frameZ);
  glassPane.renderOrder = 3;
  pavilion.add(glassPane);

  // Brushed Bronze Architectural Door Handle
  const handleBar = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.014, 0.014, 0.42, 12)),
    matBrushedBronze,
  );
  handleBar.position.set(0.5, 1.22, frameZ + 0.08);
  pavilion.add(handleBar);

  // Interior Architectural Timber Studio Desk Silhouette
  const deskTop = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.85, 0.06, 0.72)),
    matJoistPine,
  );
  deskTop.position.set(-0.2, 0.94, -0.55);
  pavilion.add(deskTop);

  // Cedar Entrance Step
  const entryStep = new THREE.Mesh(
    trackGeo(createBevelledSlabGeometry(3.2, 0.56, 0.13, 0.015)),
    matDarkTimber,
  );
  entryStep.position.set(0, 0.0, pavD / 2 + 0.34);
  entryStep.castShadow = true;
  entryStep.receiveShadow = true;
  pavilion.add(entryStep);

  // =========================================================================
  // 3. INTEGRATED VERTICAL LIVING WALL (East Facade of Pavilion)
  // =========================================================================
  const livingWallGroup = new THREE.Group();
  livingWallGroup.position.set(pavW / 2 + 0.04, 0.38, 0);

  const lwBacking = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.09, 2.08, 2.55)),
    matAnthraciteMetal,
  );
  lwBacking.position.y = 1.04;
  lwBacking.castShadow = true;
  lwBacking.receiveShadow = true;
  livingWallGroup.add(lwBacking);

  // Instanced botanical pockets (ferns, heuchera, ivy tones)
  const lwCols = 9;
  const lwRows = 7;
  const lwCount = lwCols * lwRows;
  const foliageLeafGeo = trackGeo(new THREE.DodecahedronGeometry(0.145, 1));
  const foliageLeafMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.85,
      metalness: 0.0,
    }),
  );
  const lwInstanced = new THREE.InstancedMesh(foliageLeafGeo, foliageLeafMat, lwCount);
  lwInstanced.castShadow = true;
  lwInstanced.receiveShadow = true;

  const lwPalette = [
    new THREE.Color(0x2f5a33),
    new THREE.Color(0x46733f),
    new THREE.Color(0x638c48),
    new THREE.Color(0x3a613b),
    new THREE.Color(0x6c4347), // deep plum heuchera accent
  ];

  const dummy = new THREE.Object3D();
  let lwIdx = 0;
  for (let r = 0; r < lwRows; r++) {
    for (let c = 0; c < lwCols; c++) {
      const lz = -1.12 + (c / (lwCols - 1)) * 2.24;
      const ly = 0.2 + (r / (lwRows - 1)) * 1.68;
      dummy.position.set(0.11 + rand() * 0.07, ly + (rand() - 0.5) * 0.05, lz + (rand() - 0.5) * 0.05);
      dummy.rotation.set(rand() * Math.PI, rand() * Math.PI, rand() * Math.PI);
      const sx = 0.72 + rand() * 0.45;
      const sy = 0.85 + rand() * 0.4;
      const sz = 0.85 + rand() * 0.45;
      dummy.scale.set(sx, sy, sz);
      dummy.updateMatrix();
      lwInstanced.setMatrixAt(lwIdx, dummy.matrix);

      // Horizontal botanical wave band of plum heuchera
      const isHeucheraBand = r === 3 && c >= 2 && c <= 6;
      const col = isHeucheraBand ? lwPalette[4] : lwPalette[Math.floor(rand() * 4)];
      lwInstanced.setColorAt(lwIdx, col);
      lwIdx++;
    }
  }
  lwInstanced.instanceMatrix.needsUpdate = true;
  if (lwInstanced.instanceColor) lwInstanced.instanceColor.needsUpdate = true;
  lwInstanced.computeBoundingSphere();
  livingWallGroup.add(lwInstanced);
  pavilion.add(livingWallGroup);

  root.add(pavilion);

  // =========================================================================
  // 4. EXPLODABLE 5-LAYER EXTENSIVE GREEN ROOF ASSEMBLY
  // =========================================================================
  const roofCenterX = -0.6;
  const roofCenterZ = -0.35;
  const roofW = pavW + 0.65; // generous architectural eaves overhang
  const roofD = pavD + 0.65;
  const roofStartY = pavilionBaseY + 0.16 + pavH;

  const layers: GreenRoofLayerInfo[] = [];

  // Layer 1: Structural Timber Joists & Roof Deck
  const layer1 = new THREE.Group();
  layer1.position.set(roofCenterX, roofStartY, roofCenterZ);
  const deckSlab = new THREE.Mesh(
    trackGeo(createBevelledSlabGeometry(roofW, roofD, 0.12, 0.015)),
    matCedar,
  );
  deckSlab.castShadow = true;
  deckSlab.receiveShadow = true;
  layer1.add(deckSlab);

  const joistGeo = trackGeo(new THREE.BoxGeometry(0.08, 0.12, roofD - 0.25));
  for (let j = -4; j <= 4; j++) {
    const joist = new THREE.Mesh(joistGeo, matJoistPine);
    joist.position.set(j * 0.56, -0.04, 0);
    joist.castShadow = true;
    layer1.add(joist);
  }
  root.add(layer1);
  layers.push({
    id: 'structural-deck',
    index: '01',
    title: 'Structural Timber Deck & Joists',
    role: 'Load-bearing timber frame and roof deck engineered for saturated green roof weight.',
    baseY: roofStartY,
    explodeLift: 0.0,
    group: layer1,
  });

  // Layer 2: Waterproof EPDM Membrane & Root Barrier + Aluminium Edge Trim
  const layer2Y = roofStartY + 0.135;
  const layer2 = new THREE.Group();
  layer2.position.set(roofCenterX, layer2Y, roofCenterZ);

  const epdmSheet = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(roofW - 0.06, 0.05, roofD - 0.06)),
    matEpdm,
  );
  epdmSheet.position.y = 0.025;
  epdmSheet.castShadow = true;
  epdmSheet.receiveShadow = true;
  layer2.add(epdmSheet);

  // Anodized Anthracite Aluminium Perimeter Drip Trim (4 bevelled edges)
  const trimH = 0.22;
  const trimThick = 0.06;
  const frontTrim = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(roofW + 0.06, trimH, trimThick)),
    matAnthraciteMetal,
  );
  frontTrim.position.set(0, trimH / 2 - 0.02, roofD / 2);
  frontTrim.castShadow = true;
  layer2.add(frontTrim);

  const backTrim = frontTrim.clone();
  backTrim.position.z = -roofD / 2;
  layer2.add(backTrim);

  const sideTrimL = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(trimThick, trimH, roofD)),
    matAnthraciteMetal,
  );
  sideTrimL.position.set(-roofW / 2, trimH / 2 - 0.02, 0);
  sideTrimL.castShadow = true;
  layer2.add(sideTrimL);

  const sideTrimR = sideTrimL.clone();
  sideTrimR.position.x = roofW / 2;
  layer2.add(sideTrimR);

  root.add(layer2);
  layers.push({
    id: 'waterproofing',
    index: '02',
    title: 'Waterproof Membrane & Root Barrier',
    role: 'Continuous EPDM waterproofing, root protection barrier and anthracite aluminium edge trim.',
    baseY: layer2Y,
    explodeLift: 0.65,
    group: layer2,
  });

  // Layer 3: Drainage Reservoir Layer + Perimeter Pebble Margin
  const layer3Y = layer2Y + 0.06;
  const layer3 = new THREE.Group();
  layer3.position.set(roofCenterX, layer3Y, roofCenterZ);

  const drainageBoard = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(roofW - 0.24, 0.07, roofD - 0.24)),
    matDrainageBoard,
  );
  drainageBoard.position.y = 0.035;
  drainageBoard.castShadow = true;
  drainageBoard.receiveShadow = true;
  layer3.add(drainageBoard);

  // Perimeter Cotswold Gravel Drainage Margin (InstancedMesh)
  const pebbleGeo = trackGeo(new THREE.IcosahedronGeometry(0.048, 0));
  const pebbleMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.88,
      metalness: 0.0,
    }),
  );
  const pebblePositions: Array<[number, number]> = [];
  const halfInnerW = (roofW - 0.36) / 2;
  const halfInnerD = (roofD - 0.36) / 2;
  for (let i = 0; i < 42; i++) {
    const t = -halfInnerW + (i / 41) * (halfInnerW * 2);
    pebblePositions.push([t, halfInnerD]);
    pebblePositions.push([t, -halfInnerD]);
  }
  for (let i = 0; i < 28; i++) {
    const t = -halfInnerD + (i / 27) * (halfInnerD * 2);
    pebblePositions.push([halfInnerW, t]);
    pebblePositions.push([-halfInnerW, t]);
  }
  const pebbleInstanced = new THREE.InstancedMesh(pebbleGeo, pebbleMat, pebblePositions.length);
  const pebbleTones = [
    new THREE.Color(0xd7ccb6),
    new THREE.Color(0xc4b79e),
    new THREE.Color(0xe2dac8),
  ];
  pebblePositions.forEach(([px, pz], idx) => {
    dummy.position.set(px + (rand() - 0.5) * 0.08, 0.085, pz + (rand() - 0.5) * 0.08);
    dummy.rotation.set(rand() * Math.PI, rand() * Math.PI, 0);
    dummy.scale.set(0.8 + rand() * 0.6, 0.55 + rand() * 0.3, 0.8 + rand() * 0.5);
    dummy.updateMatrix();
    pebbleInstanced.setMatrixAt(idx, dummy.matrix);
    pebbleInstanced.setColorAt(idx, pebbleTones[idx % pebbleTones.length]);
  });
  pebbleInstanced.instanceMatrix.needsUpdate = true;
  if (pebbleInstanced.instanceColor) pebbleInstanced.instanceColor.needsUpdate = true;
  pebbleInstanced.computeBoundingSphere();
  layer3.add(pebbleInstanced);

  root.add(layer3);
  layers.push({
    id: 'drainage',
    index: '03',
    title: 'Drainage & Water Retention Layer',
    role: 'Dimpled reservoir board retaining moisture for dry spells while shedding excess rainwater cleanly.',
    baseY: layer3Y,
    explodeLift: 1.32,
    group: layer3,
  });

  // Layer 4: Filter Fleece & Engineered Lightweight Growing Substrate
  const layer4Y = layer3Y + 0.08;
  const layer4 = new THREE.Group();
  layer4.position.set(roofCenterX, layer4Y, roofCenterZ);

  const fleece = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(roofW - 0.56, 0.025, roofD - 0.56)),
    matFilterFleece,
  );
  fleece.position.y = 0.012;
  layer4.add(fleece);

  const substrateBed = new THREE.Mesh(
    trackGeo(createBevelledSlabGeometry(roofW - 0.62, roofD - 0.62, 0.11, 0.02)),
    matSubstrate,
  );
  substrateBed.position.y = 0.03;
  substrateBed.castShadow = true;
  substrateBed.receiveShadow = true;
  layer4.add(substrateBed);

  root.add(layer4);
  layers.push({
    id: 'substrate',
    index: '04',
    title: 'Filter Fleece & Engineered Substrate',
    role: 'Permeable geotextile fleece topped with free-draining crushed-brick and organic growing medium.',
    baseY: layer4Y,
    explodeLift: 1.98,
    group: layer4,
  });

  // Layer 5: Extensive Living Sedum & Wildflower Meadow Blanket
  const layer5Y = layer4Y + 0.15;
  const layer5 = new THREE.Group();
  layer5.position.set(roofCenterX, layer5Y, roofCenterZ);

  const sedumBase = new THREE.Mesh(
    trackGeo(createBevelledSlabGeometry(roofW - 0.68, roofD - 0.68, 0.075, 0.02)),
    matSedumMat,
  );
  sedumBase.position.y = 0.0;
  sedumBase.castShadow = true;
  sedumBase.receiveShadow = true;
  layer5.add(sedumBase);

  // Instanced Sedum & Wildflower Clusters (340 instances)
  const sedumCount = 340;
  const sedumGeo = trackGeo(new THREE.DodecahedronGeometry(0.11, 1));
  const sedumMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.86,
      metalness: 0.0,
    }),
  );
  const sedumInstanced = new THREE.InstancedMesh(sedumGeo, sedumMat, sedumCount);
  sedumInstanced.castShadow = true;
  sedumInstanced.receiveShadow = true;

  const sedumPalette = [
    new THREE.Color(0x4f783d), // lush green sedum
    new THREE.Color(0x6b9249), // fresh moss green
    new THREE.Color(0x889b52), // yellow-green stonecrop
    new THREE.Color(0x8b5244), // bronze-red sedum spurium
    new THREE.Color(0xd5ba52), // yellow sedum acre bloom
    new THREE.Color(0xdfd6c7), // white wildflower blossom
  ];

  const spanX = roofW - 0.86;
  const spanZ = roofD - 0.86;
  for (let i = 0; i < sedumCount; i++) {
    const sx = (rand() - 0.5) * spanX;
    const sz = (rand() - 0.5) * spanZ;
    const isFlower = rand() > 0.78;
    const scaleBase = isFlower ? 0.52 + rand() * 0.35 : 0.75 + rand() * 0.75;
    dummy.position.set(sx, 0.095 + (isFlower ? 0.07 : 0.025) * rand(), sz);
    dummy.rotation.set(rand() * 0.8, rand() * Math.PI * 2, rand() * 0.8);
    dummy.scale.set(scaleBase * 1.15, scaleBase * 0.65, scaleBase * 1.15);
    dummy.updateMatrix();
    sedumInstanced.setMatrixAt(i, dummy.matrix);

    const tone = isFlower
      ? sedumPalette[rand() > 0.45 ? 4 : 5]
      : sedumPalette[Math.floor(rand() * 4)];
    sedumInstanced.setColorAt(i, tone);
  }
  sedumInstanced.instanceMatrix.needsUpdate = true;
  if (sedumInstanced.instanceColor) sedumInstanced.instanceColor.needsUpdate = true;
  sedumInstanced.computeBoundingSphere();
  layer5.add(sedumInstanced);

  // Ornamental Meadow Grass Blades on Roof & Behind Retaining Wall (InstancedMesh)
  const grassCount = 150;
  const grassBladeGeo = trackGeo(new THREE.ConeGeometry(0.018, 0.36, 4));
  grassBladeGeo.translate(0, 0.18, 0);
  const grassMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.82,
      metalness: 0.0,
    }),
  );
  const grassInstanced = new THREE.InstancedMesh(grassBladeGeo, grassMat, grassCount);
  const grassBaseTransforms: Array<{ x: number; y: number; z: number; ry: number; rx: number; s: number }> = [];
  const grassColors = [
    new THREE.Color(0x6b8f48),
    new THREE.Color(0x88a45c),
    new THREE.Color(0xb8ad73), // golden stipa grass plumes
  ];

  for (let i = 0; i < grassCount; i++) {
    const gx = (rand() - 0.5) * (spanX - 0.2);
    const gz = (rand() - 0.5) * (spanZ - 0.2);
    const ry = rand() * Math.PI * 2;
    const rx = (rand() - 0.5) * 0.38;
    const s = 0.72 + rand() * 0.65;
    grassBaseTransforms.push({ x: gx, y: 0.08, z: gz, ry, rx, s });

    dummy.position.set(gx, 0.08, gz);
    dummy.rotation.set(rx, ry, 0);
    dummy.scale.setScalar(s);
    dummy.updateMatrix();
    grassInstanced.setMatrixAt(i, dummy.matrix);
    grassInstanced.setColorAt(i, grassColors[i % grassColors.length]);
  }
  grassInstanced.instanceMatrix.needsUpdate = true;
  if (grassInstanced.instanceColor) grassInstanced.instanceColor.needsUpdate = true;
  grassInstanced.computeBoundingSphere();
  layer5.add(grassInstanced);

  root.add(layer5);
  layers.push({
    id: 'sedum-meadow',
    index: '05',
    title: 'Living Sedum & Wildflower Blanket',
    role: 'Drought-tolerant sedum mat and native wildflowers providing year-round texture and pollinator habitat.',
    baseY: layer5Y,
    explodeLift: 2.66,
    group: layer5,
  });

  // =========================================================================
  // 5. ARCHITECTURAL TIMBER PERGOLA & NATURAL WILDLIFE POND (Right Terrace)
  // =========================================================================
  const pondGroup = new THREE.Group();
  pondGroup.position.set(3.25, 0.18, 0.4);

  // Limestone Pond Coping Rim (4 bevelled blocks)
  const rimW = 2.65;
  const rimD = 3.6;
  const copingH = 0.24;
  const copingThick = 0.24;

  const rimN = new THREE.Mesh(
    trackGeo(createBevelledSlabGeometry(rimW + copingThick * 2, copingThick, copingH, 0.015)),
    matDryStone,
  );
  rimN.position.set(0, 0, -rimD / 2 - copingThick / 2);
  rimN.castShadow = true;
  rimN.receiveShadow = true;
  pondGroup.add(rimN);

  const rimS = rimN.clone();
  rimS.position.z = rimD / 2 + copingThick / 2;
  pondGroup.add(rimS);

  const rimE = new THREE.Mesh(
    trackGeo(createBevelledSlabGeometry(copingThick, rimD, copingH, 0.015)),
    matDryStone,
  );
  rimE.position.set(rimW / 2 + copingThick / 2, 0, 0);
  rimE.castShadow = true;
  rimE.receiveShadow = true;
  pondGroup.add(rimE);

  const rimWMesh = rimE.clone();
  rimWMesh.position.x = -rimW / 2 - copingThick / 2;
  pondGroup.add(rimWMesh);

  // Pond Bed & Water Surface
  const pondBed = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(rimW, 0.05, rimD)),
    matEpdm,
  );
  pondBed.position.y = 0.03;
  pondGroup.add(pondBed);

  const waterMesh = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(rimW - 0.04, rimD - 0.04, 16, 16)),
    matWater,
  );
  waterMesh.rotation.x = -Math.PI / 2;
  waterMesh.position.y = 0.19;
  waterMesh.receiveShadow = true;
  pondGroup.add(waterMesh);

  // Water Lily Pads
  const lilyGeo = trackGeo(new THREE.CylinderGeometry(0.16, 0.16, 0.012, 16, 1, false, 0.25, Math.PI * 1.85));
  const lilyMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x3b6337, roughness: 0.55, metalness: 0.0 }),
  );
  const lilyCoords: Array<[number, number, number]> = [
    [-0.45, -0.6, 0.9],
    [-0.12, -0.82, 0.72],
    [0.52, 0.45, 1.05],
    [0.24, 0.75, 0.8],
  ];
  for (const [lx, lz, ls] of lilyCoords) {
    const pad = new THREE.Mesh(lilyGeo, lilyMat);
    pad.position.set(lx, 0.205, lz);
    pad.rotation.y = rand() * Math.PI * 2;
    pad.scale.setScalar(ls);
    pondGroup.add(pad);
  }

  // Marginal Reeds around Pond Back Corner (InstancedMesh)
  const reedCount = 48;
  const reedGeo = trackGeo(new THREE.CylinderGeometry(0.008, 0.016, 0.95, 5));
  reedGeo.translate(0, 0.475, 0);
  const reedMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x456b3b, roughness: 0.78 }));
  const reedInstanced = new THREE.InstancedMesh(reedGeo, reedMat, reedCount);
  for (let i = 0; i < reedCount; i++) {
    const rx = 0.45 + rand() * 0.75;
    const rz = -1.55 + rand() * 1.35;
    dummy.position.set(rx, 0.12, rz);
    dummy.rotation.set((rand() - 0.5) * 0.26, rand() * Math.PI, (rand() - 0.5) * 0.26);
    dummy.scale.set(1, 0.65 + rand() * 0.6, 1);
    dummy.updateMatrix();
    reedInstanced.setMatrixAt(i, dummy.matrix);
  }
  reedInstanced.instanceMatrix.needsUpdate = true;
  reedInstanced.computeBoundingSphere();
  pondGroup.add(reedInstanced);

  root.add(pondGroup);

  // Dark Timber Architectural Pergola Framing the Front-Left Courtyard
  const pergola = new THREE.Group();
  pergola.position.set(-2.95, 0.18, 2.3);
  const postGeo = trackGeo(new THREE.BoxGeometry(0.14, 2.38, 0.14));
  const postOffsets: Array<[number, number]> = [
    [-1.1, -0.95],
    [1.1, -0.95],
    [-1.1, 0.95],
    [1.1, 0.95],
  ];
  for (const [px, pz] of postOffsets) {
    const post = new THREE.Mesh(postGeo, matDarkTimber);
    post.position.set(px, 1.19, pz);
    post.castShadow = true;
    post.receiveShadow = true;
    pergola.add(post);
  }

  const beamGeo = trackGeo(new THREE.BoxGeometry(2.55, 0.14, 0.12));
  const beamFront = new THREE.Mesh(beamGeo, matDarkTimber);
  beamFront.position.set(0, 2.34, 0.95);
  beamFront.castShadow = true;
  pergola.add(beamFront);

  const beamBack = beamFront.clone();
  beamBack.position.z = -0.95;
  pergola.add(beamBack);

  const rafterGeo = trackGeo(new THREE.BoxGeometry(0.07, 0.11, 2.28));
  for (let r = -4; r <= 4; r++) {
    const rafter = new THREE.Mesh(rafterGeo, matDarkTimber);
    rafter.position.set(r * 0.28, 2.45, 0);
    rafter.castShadow = true;
    pergola.add(rafter);
  }
  root.add(pergola);

  // Background Pleached Trees Behind Dry-Stone Wall (Composite multi-part: trunk + tiered canopy)
  const treePositions: Array<[number, number, number]> = [
    [-3.6, 0.85, -4.55],
    [-1.4, 0.85, -4.55],
    [0.8, 0.85, -4.55],
    [3.0, 0.85, -4.55],
  ];
  const trunkGeo = trackGeo(new THREE.CylinderGeometry(0.06, 0.085, 1.9, 10));
  const trunkMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x5c4f41, roughness: 0.92 }));
  const canopyCoreGeo = trackGeo(createBevelledSlabGeometry(1.75, 0.72, 1.25, 0.08));
  const canopyMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x3b5f35, roughness: 0.88 }));

  for (const [tx, ty, tz] of treePositions) {
    const treeGroup = new THREE.Group();
    treeGroup.position.set(tx, ty, tz);

    const trunk = new THREE.Mesh(trunkGeo, trunkMat);
    trunk.position.y = 0.95;
    trunk.castShadow = true;
    treeGroup.add(trunk);

    const canopy = new THREE.Mesh(canopyCoreGeo, canopyMat);
    canopy.position.y = 1.82;
    canopy.castShadow = true;
    canopy.receiveShadow = true;
    treeGroup.add(canopy);

    // Subtle organic foliage lobes around trimmed pleached crown
    for (let l = 0; l < 6; l++) {
      const lobe = new THREE.Mesh(foliageLeafGeo, canopyMat);
      lobe.position.set((rand() - 0.5) * 1.5, 1.95 + rand() * 1.05, (rand() - 0.5) * 0.55);
      lobe.scale.setScalar(1.3 + rand() * 0.7);
      lobe.castShadow = true;
      treeGroup.add(lobe);
    }

    root.add(treeGroup);
  }

  // Scratch Object3D reused across frames (zero GC in render loop)
  const scratchObj = new THREE.Object3D();

  function applyExplode(factor: number): void {
    for (let i = 0; i < layers.length; i++) {
      const layer = layers[i];
      layer.group.position.y = layer.baseY + layer.explodeLift * factor;
    }
  }

  function updateSubtleMotion(elapsed: number): void {
    // Gentle breeze sway on ornamental roof grass blades
    for (let i = 0; i < grassBaseTransforms.length; i++) {
      const g = grassBaseTransforms[i];
      const sway = Math.sin(elapsed * 1.35 + g.x * 1.4 + g.z * 1.1) * 0.08;
      scratchObj.position.set(g.x, g.y, g.z);
      scratchObj.rotation.set(g.rx + sway, g.ry, sway * 0.6);
      scratchObj.scale.setScalar(g.s);
      scratchObj.updateMatrix();
      grassInstanced.setMatrixAt(i, scratchObj.matrix);
    }
    grassInstanced.instanceMatrix.needsUpdate = true;
  }

  return {
    root,
    layers,
    waterMesh,
    grassInstanced,
    applyExplode,
    updateSubtleMotion,
    dispose: () => {
      geometriesToDispose.forEach((g) => g.dispose());
      materialsToDispose.forEach((m) => m.dispose());
    },
  };
}
