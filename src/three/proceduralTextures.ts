import * as THREE from 'three';

function makeCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  maxAnisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = Math.min(maxAnisotropy, 8);
  tex.needsUpdate = true;
  return tex;
}

function drawEightPointStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  stroke: string,
  fill?: string,
  lineWidth = 2,
) {
  ctx.beginPath();
  for (let i = 0; i < 16; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / 8 - Math.PI / 2;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lineWidth;
  ctx.stroke();
}

export interface PalaceTextureSet {
  doorColor: THREE.CanvasTexture;
  doorBump: THREE.CanvasTexture;
  marbleColor: THREE.CanvasTexture;
  marbleRoughness: THREE.CanvasTexture;
  wallIvoryColor: THREE.CanvasTexture;
  jaliAlpha: THREE.CanvasTexture;
  goldDustSprite: THREE.CanvasTexture;
  petalTexture: THREE.CanvasTexture;
  dispose: () => void;
}

export function createPalaceTextures(maxAnisotropy: number): PalaceTextureSet {
  // 1. Royal Emerald & Gold Engraved Palace Door (Albedo + Bump)
  const [doorCanvas, dCtx] = makeCanvas(512, 1024);
  const [doorBumpCanvas, dbCtx] = makeCanvas(512, 1024);

  // Base emerald lacquered wood gradient
  const woodGrad = dCtx.createLinearGradient(0, 0, 512, 1024);
  woodGrad.addColorStop(0, '#043827');
  woodGrad.addColorStop(0.5, '#064e3b');
  woodGrad.addColorStop(1, '#02261a');
  dCtx.fillStyle = woodGrad;
  dCtx.fillRect(0, 0, 512, 1024);

  dbCtx.fillStyle = '#404040';
  dbCtx.fillRect(0, 0, 512, 1024);

  // Subtle vertical wood grain
  for (let i = 0; i < 160; i++) {
    const x = (i / 160) * 512;
    const alpha = 0.03 + Math.random() * 0.04;
    dCtx.strokeStyle = i % 2 === 0 ? `rgba(1,22,14,${alpha})` : `rgba(212,175,55,${alpha * 0.35})`;
    dCtx.lineWidth = 1 + Math.random() * 2;
    dCtx.beginPath();
    dCtx.moveTo(x, 0);
    dCtx.bezierCurveTo(x + Math.sin(i) * 8, 340, x - Math.cos(i) * 8, 680, x, 1024);
    dCtx.stroke();
  }

  // Outer carved gold frame
  const drawBorder = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, col: string, lw: number) => {
    ctx.strokeStyle = col;
    ctx.lineWidth = lw;
    ctx.strokeRect(x, y, w, h);
  };
  drawBorder(dCtx, 18, 18, 476, 988, '#d4af37', 8);
  drawBorder(dCtx, 34, 34, 444, 956, '#9a7a2e', 3);
  drawBorder(dbCtx, 18, 18, 476, 988, '#e8e8e8', 10);
  drawBorder(dbCtx, 34, 34, 444, 956, '#b0b0b0', 4);

  // Three stacked Mughal panels per door leaf
  const panels = [
    { y: 74, h: 250 },
    { y: 364, h: 320 },
    { y: 724, h: 224 },
  ];

  panels.forEach((p, idx) => {
    dCtx.fillStyle = 'rgba(1, 30, 20, 0.52)';
    dCtx.fillRect(58, p.y, 396, p.h);
    drawBorder(dCtx, 58, p.y, 396, p.h, '#d4af37', 4.5);
    drawBorder(dCtx, 72, p.y + 14, 368, p.h - 28, '#e8cf82', 1.8);

    dbCtx.fillStyle = '#242424';
    dbCtx.fillRect(58, p.y, 396, p.h);
    drawBorder(dbCtx, 58, p.y, 396, p.h, '#f5f5f5', 7);
    drawBorder(dbCtx, 72, p.y + 14, 368, p.h - 28, '#cfcfcf', 3);

    const cx = 256;
    const cy = p.y + p.h / 2;

    if (idx === 1) {
      // Grand central geometric star medallion
      drawEightPointStar(dCtx, cx, cy, 118, 62, '#e8cf82', 'rgba(212,175,55,0.12)', 3);
      drawEightPointStar(dCtx, cx, cy, 86, 46, '#d4af37', 'rgba(4,56,39,0.8)', 2.4);
      drawEightPointStar(dCtx, cx, cy, 48, 26, '#fff2c2', 'rgba(212,175,55,0.28)', 2);
      dCtx.beginPath();
      dCtx.arc(cx, cy, 14, 0, Math.PI * 2);
      dCtx.fillStyle = '#d4af37';
      dCtx.fill();

      drawEightPointStar(dbCtx, cx, cy, 118, 62, '#ffffff', '#606060', 4);
      drawEightPointStar(dbCtx, cx, cy, 86, 46, '#efefef', '#3a3a3a', 3);
      drawEightPointStar(dbCtx, cx, cy, 48, 26, '#ffffff', '#b8b8b8', 3);

      // Corner rosette rivets
      const corners = [
        [92, p.y + 34],
        [420, p.y + 34],
        [92, p.y + p.h - 34],
        [420, p.y + p.h - 34],
      ];
      corners.forEach(([x, y]) => {
        drawEightPointStar(dCtx, x, y, 16, 8, '#d4af37', 'rgba(212,175,55,0.22)', 1.5);
        drawEightPointStar(dbCtx, x, y, 16, 8, '#e0e0e0', '#909090', 2);
      });
    } else {
      // Pointed arch floral geometric inlay inside upper & lower panels
      drawEightPointStar(dCtx, cx, cy, 72, 38, '#d4af37', 'rgba(212,175,55,0.1)', 2.4);
      drawEightPointStar(dCtx, cx, cy, 38, 20, '#e8cf82', undefined, 1.6);
      drawEightPointStar(dbCtx, cx, cy, 72, 38, '#f0f0f0', '#585858', 3);
      drawEightPointStar(dbCtx, cx, cy, 38, 20, '#dadada', undefined, 2);

      // Horizontal filigree stems
      dCtx.strokeStyle = 'rgba(212,175,55,0.65)';
      dCtx.lineWidth = 2;
      dCtx.beginPath();
      dCtx.moveTo(96, cy);
      dCtx.lineTo(cx - 82, cy);
      dCtx.moveTo(cx + 82, cy);
      dCtx.lineTo(416, cy);
      dCtx.stroke();
    }
  });

  // Subtle brass stud rivets along stile
  for (let y = 60; y < 980; y += 92) {
    for (const x of [44, 468]) {
      dCtx.beginPath();
      dCtx.arc(x, y, 5, 0, Math.PI * 2);
      dCtx.fillStyle = '#e8cf82';
      dCtx.fill();
      dbCtx.beginPath();
      dbCtx.arc(x, y, 5.5, 0, Math.PI * 2);
      dbCtx.fillStyle = '#ffffff';
      dbCtx.fill();
    }
  }

  // 2. Reflective Cream & Emerald Inlaid Marble Floor
  const [marbleCanvas, mCtx] = makeCanvas(512, 512);
  const [marbleRoughCanvas, mrCtx] = makeCanvas(512, 512);

  mCtx.fillStyle = '#e8e0cf';
  mCtx.fillRect(0, 0, 512, 512);
  mrCtx.fillStyle = '#383838'; // fairly glossy polished marble
  mrCtx.fillRect(0, 0, 512, 512);

  // Subtle marble veining
  for (let v = 0; v < 26; v++) {
    mCtx.strokeStyle = v % 3 === 0 ? 'rgba(184,155,94,0.16)' : 'rgba(120,115,105,0.12)';
    mCtx.lineWidth = 1 + Math.random() * 2.5;
    mCtx.beginPath();
    let x = Math.random() * 512;
    let y = 0;
    mCtx.moveTo(x, y);
    while (y < 512) {
      x += (Math.random() - 0.5) * 48;
      y += 24 + Math.random() * 34;
      mCtx.lineTo(x, y);
    }
    mCtx.stroke();
  }

  // Tile border & diamond inlay
  mCtx.strokeStyle = 'rgba(212,175,55,0.45)';
  mCtx.lineWidth = 4;
  mCtx.strokeRect(4, 4, 504, 504);
  mCtx.strokeStyle = 'rgba(6,78,59,0.34)';
  mCtx.lineWidth = 10;
  mCtx.strokeRect(18, 18, 476, 476);

  mCtx.save();
  mCtx.translate(256, 256);
  mCtx.rotate(Math.PI / 4);
  mCtx.strokeStyle = 'rgba(212,175,55,0.48)';
  mCtx.lineWidth = 3;
  mCtx.fillStyle = 'rgba(6,78,59,0.16)';
  mCtx.fillRect(-38, -38, 76, 76);
  mCtx.strokeRect(-38, -38, 76, 76);
  mCtx.restore();

  mrCtx.strokeStyle = '#707070';
  mrCtx.lineWidth = 6;
  mrCtx.strokeRect(4, 4, 504, 504);

  // 3. Ivory Carved Sandstone Wall
  const [wallCanvas, wCtx] = makeCanvas(512, 512);
  wCtx.fillStyle = '#ddd1b8';
  wCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 650; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const s = 1 + Math.random() * 4;
    wCtx.fillStyle = i % 2 === 0 ? 'rgba(255,250,238,0.14)' : 'rgba(130,108,72,0.09)';
    wCtx.fillRect(x, y, s, s);
  }
  // Subtle geometric lattice etching
  wCtx.strokeStyle = 'rgba(184,155,94,0.22)';
  wCtx.lineWidth = 1.5;
  for (let gx = 0; gx < 512; gx += 128) {
    for (let gy = 0; gy < 512; gy += 128) {
      drawEightPointStar(wCtx, gx + 64, gy + 64, 46, 24, 'rgba(184,155,94,0.25)', undefined, 1.3);
    }
  }

  // 4. Pierced Jali Lattice Texture
  const [jaliCanvas, jCtx] = makeCanvas(256, 256);
  jCtx.fillStyle = '#181818';
  jCtx.fillRect(0, 0, 256, 256);
  jCtx.strokeStyle = '#ffffff';
  jCtx.lineWidth = 10;
  jCtx.strokeRect(0, 0, 256, 256);
  for (let gx = 0; gx < 2; gx++) {
    for (let gy = 0; gy < 2; gy++) {
      drawEightPointStar(jCtx, gx * 128 + 64, gy * 128 + 64, 54, 28, '#ffffff', '#000000', 8);
    }
  }

  // 5. Soft Golden Dust Particle Sprite
  const [dustCanvas, duCtx] = makeCanvas(128, 128);
  const dGrad = duCtx.createRadialGradient(64, 64, 2, 64, 64, 62);
  dGrad.addColorStop(0, 'rgba(255,248,215,1)');
  dGrad.addColorStop(0.28, 'rgba(232,201,110,0.78)');
  dGrad.addColorStop(0.65, 'rgba(212,175,55,0.2)');
  dGrad.addColorStop(1, 'rgba(212,175,55,0)');
  duCtx.fillStyle = dGrad;
  duCtx.fillRect(0, 0, 128, 128);

  // 6. Delicate White Rose Petal Sprite
  const [petalCanvas, pCtx] = makeCanvas(128, 128);
  const pGrad = pCtx.createRadialGradient(64, 72, 8, 64, 64, 56);
  pGrad.addColorStop(0, '#fffdf7');
  pGrad.addColorStop(0.65, '#f6efe0');
  pGrad.addColorStop(1, '#e7dbc6');
  pCtx.fillStyle = pGrad;
  pCtx.beginPath();
  pCtx.moveTo(64, 114);
  pCtx.bezierCurveTo(18, 92, 12, 34, 44, 18);
  pCtx.bezierCurveTo(56, 12, 62, 26, 64, 28);
  pCtx.bezierCurveTo(66, 26, 72, 12, 84, 18);
  pCtx.bezierCurveTo(116, 34, 110, 92, 64, 114);
  pCtx.fill();

  const doorColor = finalizeTexture(doorCanvas, true, maxAnisotropy, 1, 1);
  const doorBump = finalizeTexture(doorBumpCanvas, false, maxAnisotropy, 1, 1);
  const marbleColor = finalizeTexture(marbleCanvas, true, maxAnisotropy, 6, 34);
  const marbleRoughness = finalizeTexture(marbleRoughCanvas, false, maxAnisotropy, 6, 34);
  const wallIvoryColor = finalizeTexture(wallCanvas, true, maxAnisotropy, 2, 2);
  const jaliAlpha = finalizeTexture(jaliCanvas, false, maxAnisotropy, 2, 4);
  const goldDustSprite = finalizeTexture(dustCanvas, true, maxAnisotropy, 1, 1);
  const petalTexture = finalizeTexture(petalCanvas, true, maxAnisotropy, 1, 1);

  return {
    doorColor,
    doorBump,
    marbleColor,
    marbleRoughness,
    wallIvoryColor,
    jaliAlpha,
    goldDustSprite,
    petalTexture,
    dispose: () => {
      doorColor.dispose();
      doorBump.dispose();
      marbleColor.dispose();
      marbleRoughness.dispose();
      wallIvoryColor.dispose();
      jaliAlpha.dispose();
      goldDustSprite.dispose();
      petalTexture.dispose();
    },
  };
}
