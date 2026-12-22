import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { createPalaceTextures } from './proceduralTextures';
import { WEDDING_MEDIA } from '../data/wedding';

export interface PalaceSceneProps {
  /** 0..1 continuous scroll progress through the wedding chapters */
  scrollProgress: number;
  /** Whether the doors have been opened by the visitor */
  doorsOpen: boolean;
  /** Trigger celebratory rose petal burst when doors open */
  petalBurstKey: number;
}

// Pre-allocated math helpers outside render loop (zero GC)
const _dummy = new THREE.Object3D();
const _targetBg = new THREE.Color();
const _emeraldNight = new THREE.Color('#032218');
const _midnightGarden = new THREE.Color('#07182c');
const _goldenBanquet = new THREE.Color('#1d170c');

function createScallopedArchGeometry(outerW: number, outerH: number, archW: number, archH: number, depth: number) {
  const shape = new THREE.Shape();
  const hw = outerW / 2;
  shape.moveTo(-hw, 0);
  shape.lineTo(hw, 0);
  shape.lineTo(hw, outerH);
  shape.lineTo(-hw, outerH);
  shape.closePath();

  const hole = new THREE.Path();
  const ahw = archW / 2;
  const springY = archH * 0.56;
  hole.moveTo(-ahw, 0);
  hole.lineTo(ahw, 0);
  hole.lineTo(ahw, springY);
  // Pointed Mughal scalloped curve on right side
  hole.bezierCurveTo(ahw * 0.96, archH * 0.72, ahw * 0.68, archH * 0.8, ahw * 0.42, archH * 0.88);
  hole.bezierCurveTo(ahw * 0.22, archH * 0.94, ahw * 0.08, archH * 0.98, 0, archH);
  // Left mirror side
  hole.bezierCurveTo(-ahw * 0.08, archH * 0.98, -ahw * 0.22, archH * 0.94, -ahw * 0.42, archH * 0.88);
  hole.bezierCurveTo(-ahw * 0.68, archH * 0.8, -ahw * 0.96, archH * 0.72, -ahw, springY);
  hole.closePath();
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.1,
    bevelSize: 0.08,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -depth / 2);
  return geo;
}

function createTurnedColumn(height: number, material: THREE.Material, goldMat: THREE.Material): THREE.Group {
  const group = new THREE.Group();
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(0.42, 0),
    new THREE.Vector2(0.42, 0.28),
    new THREE.Vector2(0.32, 0.42),
    new THREE.Vector2(0.28, 0.56),
    new THREE.Vector2(0.25, height - 0.92),
    new THREE.Vector2(0.31, height - 0.72),
    new THREE.Vector2(0.44, height - 0.34),
    new THREE.Vector2(0.48, height),
    new THREE.Vector2(0.01, height),
  ];
  const shaft = new THREE.Mesh(new THREE.LatheGeometry(pts, 16), material);
  shaft.castShadow = true;
  shaft.receiveShadow = true;
  group.add(shaft);

  const baseRing = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.04, 10, 20), goldMat);
  baseRing.rotation.x = Math.PI / 2;
  baseRing.position.y = 0.42;
  group.add(baseRing);

  const neckRing = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.04, 10, 20), goldMat);
  neckRing.rotation.x = Math.PI / 2;
  neckRing.position.y = height - 0.72;
  group.add(neckRing);

  return group;
}

function createArabicLantern(goldMat: THREE.Material, glowMat: THREE.Material, chainLen = 2.0): THREE.Group {
  const pivot = new THREE.Group();

  const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, chainLen, 6), goldMat);
  chain.position.y = -chainLen / 2;
  pivot.add(chain);

  const body = new THREE.Group();
  body.position.y = -chainLen - 0.46;

  // Dome cap
  const domePts = [
    new THREE.Vector2(0.01, 0.56),
    new THREE.Vector2(0.06, 0.48),
    new THREE.Vector2(0.22, 0.36),
    new THREE.Vector2(0.3, 0.22),
    new THREE.Vector2(0.32, 0.16),
  ];
  const dome = new THREE.Mesh(new THREE.LatheGeometry(domePts, 10), goldMat);
  body.add(dome);

  // Glowing glass core
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.44, 6), glowMat);
  glass.position.y = -0.06;
  body.add(glass);

  // Brass corner ribs
  for (let i = 0; i < 6; i++) {
    const angle = (i * Math.PI) / 3;
    const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.016, 0.46, 5), goldMat);
    rib.position.set(Math.cos(angle) * 0.23, -0.06, Math.sin(angle) * 0.23);
    body.add(rib);
  }

  // Bottom taper & finial
  const baseCone = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.28, 6), goldMat);
  baseCone.rotation.x = Math.PI;
  baseCone.position.y = -0.4;
  body.add(baseCone);

  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), goldMat);
  finial.position.y = -0.56;
  body.add(finial);

  pivot.add(body);
  return pivot;
}

function createChandelier(goldMat: THREE.Material, crystalMat: THREE.Material, glowMat: THREE.Material): THREE.Group {
  const group = new THREE.Group();
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.2, 8), goldMat);
  rod.position.y = 1.6;
  group.add(rod);

  const tiers = [
    { r: 2.0, y: 0.45, count: 14, h: 0.42 },
    { r: 1.38, y: -0.15, count: 10, h: 0.52 },
    { r: 0.72, y: -0.7, count: 6, h: 0.48 },
  ];

  tiers.forEach((tier) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(tier.r, 0.05, 8, 32), goldMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = tier.y;
    group.add(ring);

    for (let i = 0; i < tier.count; i++) {
      const a = (i / tier.count) * Math.PI * 2;
      const drop = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), crystalMat);
      drop.scale.set(0.75, tier.h * 3.1, 0.75);
      drop.position.set(Math.cos(a) * tier.r, tier.y - 0.16, Math.sin(a) * tier.r);
      group.add(drop);

      if (i % 2 === 0) {
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), glowMat);
        bulb.position.set(Math.cos(a) * (tier.r * 0.94), tier.y + 0.12, Math.sin(a) * (tier.r * 0.94));
        group.add(bulb);
      }
    }
  });

  const finial = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), crystalMat);
  finial.position.y = -1.25;
  group.add(finial);
  return group;
}

function createFloralUrn(goldMat: THREE.Material, flowerMat: THREE.Material, leafMat: THREE.Material): THREE.Group {
  const urn = new THREE.Group();
  const pts = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(0.32, 0),
    new THREE.Vector2(0.2, 0.2),
    new THREE.Vector2(0.18, 0.45),
    new THREE.Vector2(0.42, 0.78),
    new THREE.Vector2(0.36, 0.98),
    new THREE.Vector2(0.46, 1.06),
  ];
  const vase = new THREE.Mesh(new THREE.LatheGeometry(pts, 14), goldMat);
  urn.add(vase);

  const foliage = new THREE.Mesh(new THREE.SphereGeometry(0.55, 10, 8), leafMat);
  foliage.scale.set(1.05, 0.65, 1.05);
  foliage.position.y = 1.2;
  urn.add(foliage);

  for (let i = 0; i < 9; i++) {
    const angle = (i / 9) * Math.PI * 2;
    const rad = i % 2 === 0 ? 0.36 : 0.18;
    const rose = new THREE.Mesh(new THREE.IcosahedronGeometry(0.14, 1), flowerMat);
    rose.position.set(Math.cos(angle) * rad, 1.38 + (i % 2) * 0.16, Math.sin(angle) * rad);
    urn.add(rose);
  }
  const crownRose = new THREE.Mesh(new THREE.IcosahedronGeometry(0.16, 1), flowerMat);
  crownRose.position.set(0, 1.56, 0);
  urn.add(crownRose);
  return urn;
}

export function PalaceScene({ scrollProgress, doorsOpen, petalBurstKey }: PalaceSceneProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const scrollRef = useRef(scrollProgress);
  const doorsOpenRef = useRef(doorsOpen);
  const burstRef = useRef(petalBurstKey);
  const [webglFailed, setWebglFailed] = useState(false);

  scrollRef.current = scrollProgress;
  doorsOpenRef.current = doorsOpen;
  burstRef.current = petalBurstKey;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    let isSoftwareGl = false;

    try {
      const probeCanvas = document.createElement('canvas');
      const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
      if (!gl) {
        setWebglFailed(true);
        return;
      }
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);

      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#032218');
    scene.fog = new THREE.FogExp2('#032218', 0.017);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(
      52,
      (container.clientWidth || window.innerWidth) / (container.clientHeight || window.innerHeight),
      0.1,
      210,
    );
    camera.position.set(0, 3.6, 15.8);
    camera.lookAt(0, 3.5, -2);

    const textures = createPalaceTextures(renderer.capabilities.getMaxAnisotropy());

    // === PBR MATERIALS ===
    const goldMat = new THREE.MeshStandardMaterial({
      color: '#d4af37',
      metalness: 0.9,
      roughness: 0.24,
    });
    const antiqueGoldMat = new THREE.MeshStandardMaterial({
      color: '#b89b5e',
      metalness: 0.85,
      roughness: 0.34,
    });
    const ivoryStoneMat = new THREE.MeshStandardMaterial({
      map: textures.wallIvoryColor,
      color: '#efe4cf',
      roughness: 0.68,
      metalness: 0.04,
    });
    const emeraldVelvetMat = new THREE.MeshStandardMaterial({
      color: '#064e3b',
      roughness: 0.82,
      metalness: 0.05,
    });
    const doorWoodMat = new THREE.MeshStandardMaterial({
      map: textures.doorColor,
      bumpMap: textures.doorBump,
      bumpScale: 0.09,
      roughness: 0.36,
      metalness: 0.28,
    });
    const marbleFloorMat = new THREE.MeshStandardMaterial({
      map: textures.marbleColor,
      roughnessMap: textures.marbleRoughness,
      color: '#efe7d6',
      roughness: 0.26,
      metalness: 0.16,
    });
    const lanternGlowMat = new THREE.MeshStandardMaterial({
      color: '#fff1c1',
      emissive: '#f0b843',
      emissiveIntensity: 1.85,
      roughness: 0.2,
    });
    const crystalMat = new THREE.MeshPhysicalMaterial({
      color: '#fffaf0',
      roughness: 0.08,
      metalness: 0.1,
      clearcoat: 1.0,
      transparent: true,
      opacity: isSoftwareGl ? 0.72 : 0.86,
      emissive: '#f2d38a',
      emissiveIntensity: 0.35,
    });
    const waterMat = new THREE.MeshStandardMaterial({
      color: '#0a3a3d',
      roughness: 0.08,
      metalness: 0.65,
      transparent: true,
      opacity: 0.88,
    });
    const whiteRoseMat = new THREE.MeshStandardMaterial({
      color: '#fffdf5',
      roughness: 0.72,
      metalness: 0,
    });
    const leafMat = new THREE.MeshStandardMaterial({
      color: '#0d4633',
      roughness: 0.78,
      metalness: 0.02,
    });
    const jaliMat = new THREE.MeshStandardMaterial({
      color: '#c9a64c',
      alphaMap: textures.jaliAlpha,
      transparent: true,
      alphaTest: 0.4,
      side: THREE.DoubleSide,
      roughness: 0.4,
      metalness: 0.65,
    });

    // === LIGHTING RIG (Warm/Cool contrast) ===
    const hemiLight = new THREE.HemisphereLight('#9ec2ff', '#16382b', 0.75);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#ffdfb0', 1.45);
    keyLight.position.set(12, 20, 18);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -22;
    keyLight.shadow.camera.right = 22;
    keyLight.shadow.camera.top = 22;
    keyLight.shadow.camera.bottom = -22;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#7ca8e8', 0.62);
    rimLight.position.set(-10, 12, -25);
    scene.add(rimLight);

    const doorLight = new THREE.PointLight('#ffcf70', 6.5, 22, 1.5);
    doorLight.position.set(0, 3.6, 5.4);
    scene.add(doorLight);

    const valimaLight = new THREE.PointLight('#ffd88a', 9.0, 48, 1.3);
    valimaLight.position.set(0, 9.5, -96);
    scene.add(valimaLight);

    const nikahLight = new THREE.PointLight('#f5d593', 6.0, 34, 1.4);
    nikahLight.position.set(0, 6.5, -54);
    scene.add(nikahLight);

    // === CONTINUOUS FLOOR ===
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(46, 170), marbleFloorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, -56);
    floor.receiveShadow = true;
    scene.add(floor);

    // Central golden inlaid runner border
    for (const side of [-1, 1]) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.03, 148), goldMat);
      strip.position.set(side * 2.55, 0.015, -54);
      scene.add(strip);
    }

    // === ROYAL PALACE ENTRANCE DOORS (z = 6.2) ===
    const entranceGroup = new THREE.Group();
    entranceGroup.position.set(0, 0, 6.2);

    const mainArchGeo = createScallopedArchGeometry(16, 11.4, 5.8, 8.2, 1.3);
    const mainArch = new THREE.Mesh(mainArchGeo, ivoryStoneMat);
    mainArch.receiveShadow = true;
    mainArch.castShadow = true;
    entranceGroup.add(mainArch);

    // Emerald marble spandrel trim above door
    const trimArchGeo = createScallopedArchGeometry(6.9, 8.8, 5.8, 8.2, 1.45);
    const trimArch = new THREE.Mesh(trimArchGeo, emeraldVelvetMat);
    entranceGroup.add(trimArch);

    const crestBand = new THREE.Mesh(new THREE.BoxGeometry(16.6, 0.52, 1.65), goldMat);
    crestBand.position.y = 11.45;
    entranceGroup.add(crestBand);

    // Left & Right Door Pivots (hinged at outer edges x = ±2.82)
    const leftDoorPivot = new THREE.Group();
    leftDoorPivot.position.set(-2.82, 0, 0.05);
    const leftDoorPanel = new THREE.Mesh(new THREE.BoxGeometry(2.8, 6.9, 0.28), doorWoodMat);
    leftDoorPanel.position.set(1.4, 3.45, 0);
    leftDoorPanel.castShadow = true;
    leftDoorPivot.add(leftDoorPanel);

    // Ornate handle assembly (rotates before doors swing!)
    const leftHandleGroup = new THREE.Group();
    leftHandleGroup.position.set(2.42, 3.1, 0.22);
    leftHandleGroup.add(new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.06, 16).rotateX(Math.PI / 2), goldMat));
    const leftRing = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.035, 10, 20), antiqueGoldMat);
    leftRing.position.set(0, -0.2, 0.06);
    leftHandleGroup.add(leftRing);
    leftDoorPivot.add(leftHandleGroup);

    const rightDoorPivot = new THREE.Group();
    rightDoorPivot.position.set(2.82, 0, 0.05);
    const rightDoorPanel = new THREE.Mesh(new THREE.BoxGeometry(2.8, 6.9, 0.28), doorWoodMat);
    rightDoorPanel.position.set(-1.4, 3.45, 0);
    rightDoorPanel.castShadow = true;
    rightDoorPivot.add(rightDoorPanel);

    const rightHandleGroup = new THREE.Group();
    rightHandleGroup.position.set(-2.42, 3.1, 0.22);
    rightHandleGroup.add(new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.06, 16).rotateX(Math.PI / 2), goldMat));
    const rightRing = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.035, 10, 20), antiqueGoldMat);
    rightRing.position.set(0, -0.2, 0.06);
    rightHandleGroup.add(rightRing);
    rightDoorPivot.add(rightHandleGroup);

    entranceGroup.add(leftDoorPivot, rightDoorPivot);

    // Glowing light seam spilling between closed doors
    const seamGlowMat = new THREE.MeshBasicMaterial({
      color: '#ffdf8c',
      transparent: true,
      opacity: 0.78,
    });
    const seamStrip = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 6.8), seamGlowMat);
    seamStrip.position.set(0, 3.4, 0.22);
    entranceGroup.add(seamStrip);

    // Upper carved tympanum transom behind arch top
    const transom = new THREE.Mesh(new THREE.BoxGeometry(5.8, 1.5, 0.3), jaliMat);
    transom.position.set(0, 7.6, -0.1);
    entranceGroup.add(transom);

    // Flanking royal urns & columns at entrance
    for (const side of [-1, 1]) {
      const col = createTurnedColumn(11.1, ivoryStoneMat, goldMat);
      col.position.set(side * 4.5, 0, 0.95);
      entranceGroup.add(col);

      const urn = createFloralUrn(goldMat, whiteRoseMat, leafMat);
      urn.position.set(side * 3.8, 0, 2.2);
      entranceGroup.add(urn);
    }

    scene.add(entranceGroup);

    // === REPEATING MUGHAL COURTYARD & SANCTUARY ARCHES ===
    const courtyardArchGeo = createScallopedArchGeometry(17.5, 11.2, 8.2, 8.8, 0.9);
    const archPositions = [-6, -18, -32, -46, -60, -76, -90, -104];
    const lanterns: THREE.Group[] = [];

    archPositions.forEach((z, i) => {
      const arch = new THREE.Mesh(courtyardArchGeo, i >= 6 ? antiqueGoldMat : ivoryStoneMat);
      arch.position.set(0, 0, z);
      arch.receiveShadow = true;
      scene.add(arch);

      for (const side of [-1, 1]) {
        const col = createTurnedColumn(10.8, ivoryStoneMat, goldMat);
        col.position.set(side * 4.7, 0, z + 0.6);
        scene.add(col);

        const lantern = createArabicLantern(goldMat, lanternGlowMat, i % 2 === 0 ? 1.9 : 2.5);
        lantern.position.set(side * 3.5, 9.0, z + 0.9);
        lantern.userData.phase = i * 1.1 + side * 0.7;
        scene.add(lantern);
        lanterns.push(lantern);

        // Side Jali lattice screens along corridor
        if (i < 6) {
          const jali = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 7.6), jaliMat);
          jali.rotation.y = side === -1 ? Math.PI / 2 : -Math.PI / 2;
          jali.position.set(side * 7.8, 3.8, z - 6.0);
          scene.add(jali);
        }

        // Emerald silk drapes framing the grand banquet hall & entrance
        if (i === 0 || i === 6 || i === 7) {
          const drape = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.52, 8.2, 10), emeraldVelvetMat);
          drape.position.set(side * 3.7, 4.1, z + 0.35);
          drape.rotation.z = side * 0.08;
          scene.add(drape);
        }

        // White rose & jasmine floral urns along the ceremonial aisle
        if (i % 2 === 0 || i === 7) {
          const urn = createFloralUrn(goldMat, whiteRoseMat, leafMat);
          urn.position.set(side * 3.15, 0, z + 2.4);
          scene.add(urn);
        }
      }
    });

    // === ENTRANCE HANGING LANTERNS ===
    for (const side of [-1, 1]) {
      const entryLantern = createArabicLantern(goldMat, lanternGlowMat, 1.8);
      entryLantern.position.set(side * 3.1, 8.8, 7.6);
      entryLantern.userData.phase = side * 0.8;
      scene.add(entryLantern);
      lanterns.push(entryLantern);
    }

    // === REFLECTING WATER POOL (Moonlit Garden transition, z = -61 to -83) ===
    const poolBasin = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.24, 21), ivoryStoneMat);
    poolBasin.position.set(0, 0.12, -72);
    scene.add(poolBasin);

    const poolWater = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 20.2), waterMat);
    poolWater.rotation.x = -Math.PI / 2;
    poolWater.position.set(0, 0.25, -72);
    scene.add(poolWater);

    // Fountain plinth rings
    for (const fz of [-66, -72, -78]) {
      const jetBase = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.45, 0.32, 12), goldMat);
      jetBase.position.set(0, 0.24, fz);
      scene.add(jetBase);
    }

    // === GRAND CRYSTAL CHANDELIERS ===
    const courtyardChandelier = createChandelier(goldMat, crystalMat, lanternGlowMat);
    courtyardChandelier.position.set(0, 9.6, -25);
    scene.add(courtyardChandelier);

    const valimaChandelier = createChandelier(goldMat, crystalMat, lanternGlowMat);
    valimaChandelier.scale.set(1.38, 1.38, 1.38);
    valimaChandelier.position.set(0, 10.6, -97);
    scene.add(valimaChandelier);

    // === SOARING MUGHAL DOME BACKDROP (Valima Stage) ===
    const backDome = new THREE.Mesh(
      new THREE.SphereGeometry(9.5, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2),
      emeraldVelvetMat,
    );
    backDome.position.set(0, 8.6, -112);
    scene.add(backDome);

    const domeFinial = new THREE.Mesh(new THREE.ConeGeometry(0.36, 2.8, 12), goldMat);
    domeFinial.position.set(0, 19.2, -112);
    scene.add(domeFinial);

    // Glowing crescent moon in midnight sky
    const moonGroup = new THREE.Group();
    moonGroup.position.set(8.5, 19, -126);
    const moonMat = new THREE.MeshBasicMaterial({ color: '#fff3cc' });
    const moonOuter = new THREE.Mesh(new THREE.CircleGeometry(3.4, 32), moonMat);
    const moonCut = new THREE.Mesh(new THREE.CircleGeometry(2.8, 32), new THREE.MeshBasicMaterial({ color: '#032218' }));
    moonCut.position.set(1.15, 0.65, 0.1);
    moonGroup.add(moonOuter, moonCut);
    scene.add(moonGroup);

    // === GOLDEN DUST PARTICLES ===
    const dustCount = 460;
    const dustPositions = new Float32Array(dustCount * 3);
    const dustSpeeds = new Float32Array(dustCount);
    for (let i = 0; i < dustCount; i++) {
      dustPositions[i * 3] = (Math.random() - 0.5) * 18;
      dustPositions[i * 3 + 1] = 0.6 + Math.random() * 11;
      dustPositions[i * 3 + 2] = 14 - Math.random() * 124;
      dustSpeeds[i] = 0.25 + Math.random() * 0.65;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
    const dustMat = new THREE.PointsMaterial({
      map: textures.goldDustSprite,
      color: '#ffe49e',
      size: 0.34,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const dustPoints = new THREE.Points(dustGeo, dustMat);
    scene.add(dustPoints);

    // === FLOATING WHITE ROSE PETALS (InstancedMesh) ===
    const petalCount = 130;
    const petalGeo = new THREE.PlaneGeometry(0.26, 0.32);
    const petalMat = new THREE.MeshStandardMaterial({
      map: textures.petalTexture,
      color: '#fffdf5',
      roughness: 0.8,
      metalness: 0,
      side: THREE.DoubleSide,
      transparent: true,
      alphaTest: 0.15,
    });
    const petalMesh = new THREE.InstancedMesh(petalGeo, petalMat, petalCount);
    petalMesh.frustumCulled = false;

    const petalData = Array.from({ length: petalCount }, () => ({
      x: (Math.random() - 0.5) * 14,
      y: Math.random() * 11,
      z: 14 - Math.random() * 118,
      rx: Math.random() * Math.PI * 2,
      ry: Math.random() * Math.PI * 2,
      rz: Math.random() * Math.PI * 2,
      speedY: 0.32 + Math.random() * 0.45,
      sway: 0.6 + Math.random() * 1.4,
      phase: Math.random() * Math.PI * 2,
    }));
    scene.add(petalMesh);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Smooth animation state
    let smoothScroll = scrollRef.current;
    let doorAnim = doorsOpenRef.current ? 1 : 0;
    let lastBurst = burstRef.current;
    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();
    let elapsed = 0;

    const onResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
    };
    const onContextRestored = () => {
      lastTime = performance.now();
      tick();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function updateScene(dt: number) {
      elapsed += dt;

      // Damped scroll progress
      smoothScroll = THREE.MathUtils.damp(smoothScroll, scrollRef.current, prefersReduced ? 12 : 4.2, dt);

      // Door handle turn + inward swing
      const targetDoor = doorsOpenRef.current ? 1 : 0;
      doorAnim = THREE.MathUtils.damp(doorAnim, targetDoor, prefersReduced ? 12 : 2.1, dt);

      // Handle turns in first 25% of animation
      const handleTurn = Math.min(doorAnim / 0.25, 1) * 0.65;
      leftHandleGroup.rotation.z = -handleTurn;
      rightHandleGroup.rotation.z = handleTurn;

      // Doors swing open inward from 15%..100%
      const swing = Math.max(0, (doorAnim - 0.14) / 0.86);
      const swingAngle = swing * (Math.PI * 0.56);
      leftDoorPivot.rotation.y = swingAngle;
      rightDoorPivot.rotation.y = -swingAngle;
      seamGlowMat.opacity = (1 - swing) * 0.82;

      // Celebratory petal burst on door open
      if (burstRef.current !== lastBurst) {
        lastBurst = burstRef.current;
        for (let i = 0; i < 42; i++) {
          petalData[i].x = (Math.random() - 0.5) * 4.8;
          petalData[i].y = 1.5 + Math.random() * 5.2;
          petalData[i].z = 5.4 + Math.random() * 4.5;
        }
      }

      // Camera travels smoothly from door exterior (z=15.8) through palace courtyard to Valima banquet hall (z=-90)
      const camZClosed = 15.8;
      const camZOpenStart = 2.6;
      const camZEnd = -88.5;

      const entranceGlide = Math.min(1, doorAnim * 1.15);
      const baseZ = THREE.MathUtils.lerp(camZClosed, camZOpenStart, entranceGlide);
      const targetZ = doorAnim > 0.15 ? THREE.MathUtils.lerp(baseZ, camZEnd, smoothScroll) : camZClosed;

      const breatheX = prefersReduced ? 0 : Math.sin(elapsed * 0.35) * 0.26 + Math.sin(smoothScroll * Math.PI * 3) * 0.55;
      const breatheY = prefersReduced ? 3.8 : 3.6 + Math.sin(elapsed * 0.45) * 0.14 + smoothScroll * 0.85;

      camera.position.set(breatheX, breatheY, targetZ);
      camera.lookAt(breatheX * 0.35, 3.8 + smoothScroll * 0.45, targetZ - 16);

      // Subtle atmospheric lighting transition: Emerald Twilight -> Moonlit Garden -> Golden Valima Reception
      if (smoothScroll < 0.62) {
        _targetBg.copy(_emeraldNight).lerp(_midnightGarden, Math.max(0, (smoothScroll - 0.38) / 0.24));
      } else {
        _targetBg.copy(_midnightGarden).lerp(_goldenBanquet, Math.min(1, (smoothScroll - 0.62) / 0.32));
      }
      (scene.background as THREE.Color).lerp(_targetBg, 0.08);
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.copy(scene.background as THREE.Color);
      }
      (moonCut.material as THREE.MeshBasicMaterial).color.copy(scene.background as THREE.Color);

      // Gently swing hanging lanterns & slowly turn chandeliers
      if (!prefersReduced) {
        for (let i = 0; i < lanterns.length; i++) {
          const l = lanterns[i];
          l.rotation.z = Math.sin(elapsed * 0.9 + l.userData.phase) * 0.045;
          l.rotation.x = Math.cos(elapsed * 0.7 + l.userData.phase) * 0.025;
        }
        courtyardChandelier.rotation.y = elapsed * 0.06;
        valimaChandelier.rotation.y = -elapsed * 0.05;

        // Drift golden dust upward
        const pos = dustGeo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < dustCount; i++) {
          let y = pos.getY(i) + dustSpeeds[i] * dt * 0.42;
          if (y > 12) y = 0.5;
          pos.setY(i, y);
        }
        pos.needsUpdate = true;

        // Gracefully tumble white rose petals
        for (let i = 0; i < petalCount; i++) {
          const p = petalData[i];
          p.y -= p.speedY * dt;
          if (p.y < 0.1) {
            p.y = 10.6;
            p.x = (Math.random() - 0.5) * 14;
          }
          const swayX = Math.sin(elapsed * p.sway + p.phase) * 0.45;
          _dummy.position.set(p.x + swayX, p.y, p.z);
          _dummy.rotation.set(p.rx + elapsed * 0.4, p.ry + elapsed * 0.35, p.rz + elapsed * 0.25);
          _dummy.scale.setScalar(1);
          _dummy.updateMatrix();
          petalMesh.setMatrixAt(i, _dummy.matrix);
        }
        petalMesh.instanceMatrix.needsUpdate = true;
      }
    }

    function tick() {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      updateScene(dt);
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    }

    // Initialize petal transforms once before first draw
    updateScene(0.016);
    tick();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.geometry.dispose();
          const mat = mesh.material;
          if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
          else mat.dispose();
        }
      });
      textures.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglFailed) {
    return (
      <div className="fixed inset-0 z-0 bg-[#012217]" aria-hidden="true">
        <img
          src={WEDDING_MEDIA.courtyard}
          alt="Royal Mughal Palace Courtyard"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#012217]/70 via-[#012217]/40 to-[#012217]/90" />
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className="fixed inset-0 z-0 overflow-hidden bg-[#032218]"
      aria-hidden="true"
    />
  );
}
