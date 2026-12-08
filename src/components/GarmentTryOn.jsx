import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Camera,
  Check,
  Crosshair,
  Download,
  Eye,
  Layers,
  RefreshCw,
  ShoppingBag,
  Upload,
  UserCheck,
  X,
} from 'lucide-react';
import { warpImageQuad } from '../utils/triangleWarp';
import { cutoutAndTrimGarment } from '../utils/garmentCutout';
import { analyzeSubjectInBrowser } from '../services/browserVision';
import { estimateBodyPositionSAM2 } from '../services/tryOnService';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import ProductImage, { resolveLocalProductImage } from './ProductImage';
import AROverlay from './AROverlay';
import aviatorOverlay from '../assets/vto/aviator-overlay.svg';
import catEyeOverlay from '../assets/vto/cat-eye-overlay.svg';
import clearOverlay from '../assets/vto/clear-overlay.svg';
import ovalOverlay from '../assets/vto/oval-overlay.svg';
import roundOverlay from '../assets/vto/round-overlay.svg';
import shieldOverlay from '../assets/vto/shield-overlay.svg';
import squareOverlay from '../assets/vto/square-overlay.svg';
import wayfarerOverlay from '../assets/vto/wayfarer-overlay.svg';

const GLASSES_OVERLAY_MAP = {
  aviator: aviatorOverlay,
  catEye: catEyeOverlay,
  clear: clearOverlay,
  oval: ovalOverlay,
  round: roundOverlay,
  shield: shieldOverlay,
  square: squareOverlay,
  wayfarer: wayfarerOverlay,
};

const L = {
  nose: 0,
  lEye: 2,
  rEye: 5,
  lEar: 7,
  rEar: 8,
  lShoulder: 11,
  rShoulder: 12,
  lHip: 23,
  rHip: 24,
  lKnee: 25,
  rKnee: 26,
  lAnkle: 27,
  rAnkle: 28,
};

const SAMPLE_MODELS = [
  {
    id: 'm1',
    name: 'Studio Reference A',
    subtitle: "Female · 5'9\" · Size M",
    img: '/src/assets/images/studio_model_female_1796734300627.jpg',
    defaultLandmarks: {
      0: { x: 0.50, y: 0.14 },
      2: { x: 0.525, y: 0.125 },
      5: { x: 0.475, y: 0.125 },
      7: { x: 0.55, y: 0.135 },
      8: { x: 0.45, y: 0.135 },
      11: { x: 0.625, y: 0.25 },
      12: { x: 0.375, y: 0.25 },
      23: { x: 0.585, y: 0.47 },
      24: { x: 0.415, y: 0.47 },
      25: { x: 0.56, y: 0.72 },
      26: { x: 0.44, y: 0.72 },
      27: { x: 0.55, y: 0.96 },
      28: { x: 0.45, y: 0.96 },
    },
  },
  {
    id: 'm2',
    name: 'Studio Reference B',
    subtitle: "Male · 6'1\" · Size L",
    img: '/src/assets/images/studio_model_male_1796734299299.jpg',
    defaultLandmarks: {
      0: { x: 0.50, y: 0.13 },
      2: { x: 0.525, y: 0.115 },
      5: { x: 0.475, y: 0.115 },
      7: { x: 0.55, y: 0.125 },
      8: { x: 0.45, y: 0.125 },
      11: { x: 0.635, y: 0.24 },
      12: { x: 0.365, y: 0.24 },
      23: { x: 0.59, y: 0.53 },
      24: { x: 0.41, y: 0.53 },
      25: { x: 0.57, y: 0.77 },
      26: { x: 0.43, y: 0.77 },
      27: { x: 0.56, y: 0.98 },
      28: { x: 0.44, y: 0.98 },
    },
  },
  {
    id: 'm3',
    name: 'Studio Reference C',
    subtitle: "Full Look · 5'10\" · Size S",
    img: '/src/assets/images/studio_model_tall_1796734300103.jpg',
    defaultLandmarks: {
      0: { x: 0.50, y: 0.135 },
      2: { x: 0.522, y: 0.122 },
      5: { x: 0.478, y: 0.122 },
      7: { x: 0.545, y: 0.13 },
      8: { x: 0.455, y: 0.13 },
      11: { x: 0.605, y: 0.235 },
      12: { x: 0.395, y: 0.235 },
      23: { x: 0.575, y: 0.47 },
      24: { x: 0.425, y: 0.47 },
      25: { x: 0.555, y: 0.69 },
      26: { x: 0.445, y: 0.69 },
      27: { x: 0.55, y: 0.89 },
      28: { x: 0.45, y: 0.89 },
    },
  },
];

const FALLBACK_LANDMARKS = SAMPLE_MODELS[1].defaultLandmarks;

function getDefaultFitForProduct(product) {
  const category = (product?.category || '').toLowerCase();
  const vtoType = (product?.vtoType || '').toLowerCase();
  const name = (product?.name || '').toLowerCase();

  if (category === 'glasses' || (vtoType === 'face' && product?.tryOn?.overlayKey)) {
    return { widthScale: 1.0, lengthScale: 1.0, offsetX: 0, offsetY: 0, opacity: 0.95 };
  }
  if (category === 'dresses') {
    return { widthScale: 1.04, lengthScale: 1.15, offsetX: 0, offsetY: 0, opacity: 0.96 };
  }
  if (name.includes('coat') || name.includes('suiting')) {
    return { widthScale: 1.06, lengthScale: 1.12, offsetX: 0, offsetY: 0, opacity: 0.97 };
  }
  if (vtoType === 'lower-body' || category === 'bottoms') {
    return { widthScale: 1.0, lengthScale: 1.0, offsetX: 0, offsetY: 0, opacity: 0.96 };
  }
  if (vtoType === 'feet' || category === 'shoes') {
    return { widthScale: 1.0, lengthScale: 1.0, offsetX: 0, offsetY: 0, opacity: 0.96 };
  }
  if (vtoType === 'neck' || category === 'jewelry') {
    return { widthScale: 1.0, lengthScale: 1.0, offsetX: 0, offsetY: 0, opacity: 0.96 };
  }
  if (category === 'makeup') {
    return { widthScale: 1.0, lengthScale: 1.0, offsetX: 0, offsetY: 0, opacity: 0.72 };
  }
  return { widthScale: 1.0, lengthScale: 1.0, offsetX: 0, offsetY: 0, opacity: 0.96 };
}

async function loadImage(src) {
  const img = new Image();
  if (src && (src.startsWith('http://') || src.startsWith('https://'))) {
    img.crossOrigin = 'anonymous';
  }
  img.src = src;
  await img.decode();
  return img;
}

function toDataUrlScaled(img, max = 1024) {
  const s = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.round(img.naturalWidth * s);
  const h = Math.round(img.naturalHeight * s);
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  c.getContext('2d').drawImage(img, 0, 0, w, h);
  return c.toDataURL('image/jpeg', 0.9);
}

function getPt(lm, index, w, h, fallback) {
  const p = lm?.[index] || fallback?.[index] || { x: 0.5, y: 0.5 };
  return { x: p.x * w, y: p.y * h };
}

function buildBodyFrame(lm, w, h) {
  const ls = getPt(lm, L.lShoulder, w, h, FALLBACK_LANDMARKS);
  const rs = getPt(lm, L.rShoulder, w, h, FALLBACK_LANDMARKS);
  const lh = getPt(lm, L.lHip, w, h, FALLBACK_LANDMARKS);
  const rh = getPt(lm, L.rHip, w, h, FALLBACK_LANDMARKS);
  const lk = getPt(lm, L.lKnee, w, h, FALLBACK_LANDMARKS);
  const rk = getPt(lm, L.rKnee, w, h, FALLBACK_LANDMARKS);
  const la = getPt(lm, L.lAnkle, w, h, FALLBACK_LANDMARKS);
  const ra = getPt(lm, L.rAnkle, w, h, FALLBACK_LANDMARKS);
  const nose = getPt(lm, L.nose, w, h, FALLBACK_LANDMARKS);
  const lEye = getPt(lm, L.lEye, w, h, FALLBACK_LANDMARKS);
  const rEye = getPt(lm, L.rEye, w, h, FALLBACK_LANDMARKS);

  const shoulderMid = { x: (ls.x + rs.x) / 2, y: (ls.y + rs.y) / 2 };
  const hipMid = { x: (lh.x + rh.x) / 2, y: (lh.y + rh.y) / 2 };
  const kneeMid = { x: (lk.x + rk.x) / 2, y: (lk.y + rk.y) / 2 };
  const ankleMid = { x: (la.x + ra.x) / 2, y: (la.y + ra.y) / 2 };

  const spine = { x: hipMid.x - shoulderMid.x, y: hipMid.y - shoulderMid.y };
  const torsoLen = Math.hypot(spine.x, spine.y) || h * 0.24;
  const down = { x: spine.x / torsoLen, y: spine.y / torsoLen };

  // Rotate downward spine vector -90deg so rightDir points from viewer's LEFT toward viewer's RIGHT
  let right = { x: down.y, y: -down.x };
  const shoulderDelta = { x: ls.x - rs.x, y: ls.y - rs.y };
  if (shoulderDelta.x * right.x + shoulderDelta.y * right.y < 0) {
    right = { x: -right.x, y: -right.y };
  }

  const shoulderW = Math.max(Math.hypot(ls.x - rs.x, ls.y - rs.y), w * 0.14);
  const hipW = Math.max(Math.hypot(lh.x - rh.x, lh.y - rh.y), shoulderW * 0.72);
  const legLen = Math.max(Math.hypot(ankleMid.x - hipMid.x, ankleMid.y - hipMid.y), torsoLen * 1.45);

  return {
    ls,
    rs,
    lh,
    rh,
    lk,
    rk,
    la,
    ra,
    nose,
    lEye,
    rEye,
    shoulderMid,
    hipMid,
    kneeMid,
    ankleMid,
    down,
    right,
    shoulderW,
    hipW,
    torsoLen,
    legLen,
  };
}

function makeQuad(topCenter, bottomCenter, halfWidthTop, halfWidthBottom, rightVec, shiftX, shiftY) {
  const TL = [topCenter.x - rightVec.x * halfWidthTop + shiftX, topCenter.y - rightVec.y * halfWidthTop + shiftY];
  const TR = [topCenter.x + rightVec.x * halfWidthTop + shiftX, topCenter.y + rightVec.y * halfWidthTop + shiftY];
  const BR = [bottomCenter.x + rightVec.x * halfWidthBottom + shiftX, bottomCenter.y + rightVec.y * halfWidthBottom + shiftY];
  const BL = [bottomCenter.x - rightVec.x * halfWidthBottom + shiftX, bottomCenter.y - rightVec.y * halfWidthBottom + shiftY];
  return [TL, TR, BR, BL];
}

function computePlacementQuad({ product, poseLm, faceLm, bounds, w, h, fit }) {
  const frame = buildBodyFrame(poseLm, w, h);
  const { down, right, shoulderMid, hipMid, ankleMid, nose, lEye, rEye, shoulderW, hipW, torsoLen, legLen } = frame;

  const shiftX = (fit.offsetX || 0) * w * 0.25;
  const shiftY = (fit.offsetY || 0) * h * 0.25;

  const category = (product?.category || '').toLowerCase();
  const vtoType = (product?.vtoType || '').toLowerCase();
  const name = (product?.name || '').toLowerCase();
  const boundsAspect = bounds.height / Math.max(bounds.width, 1);

  // Eyewear / Sunglasses
  if (category === 'glasses' || (vtoType === 'face' && product?.tryOn?.overlayKey)) {
    let bridgeCenter = { x: (lEye.x + rEye.x) / 2, y: (lEye.y + rEye.y) / 2 };
    let glassWidth = Math.max(Math.hypot(lEye.x - rEye.x, lEye.y - rEye.y) * 2.55, shoulderW * 0.42);
    let glassRight = right;
    let glassDown = down;

    if (faceLm && faceLm[33] && faceLm[263] && faceLm[168]) {
      const pL = { x: faceLm[33].x * w, y: faceLm[33].y * h };
      const pR = { x: faceLm[263].x * w, y: faceLm[263].y * h };
      const templeL = faceLm[127] ? { x: faceLm[127].x * w, y: faceLm[127].y * h } : pL;
      const templeR = faceLm[356] ? { x: faceLm[356].x * w, y: faceLm[356].y * h } : pR;
      const span = Math.hypot(templeR.x - templeL.x, templeR.y - templeL.y);
      const eyeSpan = Math.hypot(pR.x - pL.x, pR.y - pL.y);
      glassWidth = Math.max(span * (product?.tryOn?.widthMultiplier || 1.08), eyeSpan * 2.15);

      const dx = pR.x - pL.x;
      const dy = pR.y - pL.y;
      const len = Math.hypot(dx, dy) || 1;
      glassRight = dx >= 0 ? { x: dx / len, y: dy / len } : { x: -dx / len, y: -dy / len };
      glassDown = { x: -glassRight.y, y: glassRight.x };
      if (glassDown.y < 0) glassDown = { x: -glassDown.x, y: -glassDown.y };
      bridgeCenter = {
        x: (pL.x + pR.x) / 2 + glassDown.x * glassWidth * (product?.tryOn?.bridgeOffsetY || 0.02),
        y: (pL.y + pR.y) / 2 + glassDown.y * glassWidth * (product?.tryOn?.bridgeOffsetY || 0.02),
      };
    }

    const halfW = (glassWidth / 2) * fit.widthScale;
    const halfH = halfW * Math.max(boundsAspect, 0.36) * fit.lengthScale;
    const top = { x: bridgeCenter.x - glassDown.x * halfH, y: bridgeCenter.y - glassDown.y * halfH };
    const bottom = { x: bridgeCenter.x + glassDown.x * halfH, y: bridgeCenter.y + glassDown.y * halfH };
    return makeQuad(top, bottom, halfW, halfW, glassRight, shiftX, shiftY);
  }

  // Lower-body: Jeans & Trousers
  if (vtoType === 'lower-body' || category === 'bottoms') {
    const top = {
      x: hipMid.x - down.x * legLen * 0.09,
      y: hipMid.y - down.y * legLen * 0.09,
    };
    const height = legLen * 1.05 * fit.lengthScale;
    const bottom = {
      x: top.x + down.x * height,
      y: top.y + down.y * height,
    };
    const halfW = Math.max(hipW * 0.88, shoulderW * 0.56) * fit.widthScale;
    return makeQuad(top, bottom, halfW, halfW, right, shiftX, shiftY);
  }

  // Footwear
  if (vtoType === 'feet' || category === 'shoes') {
    const shoeW = Math.max(hipW * 0.95, shoulderW * 0.65) * fit.widthScale;
    const shoeH = shoeW * Math.min(Math.max(boundsAspect, 0.55), 0.95) * fit.lengthScale;
    const top = { x: ankleMid.x - down.x * shoeH * 0.32, y: ankleMid.y - down.y * shoeH * 0.32 };
    const bottom = { x: top.x + down.x * shoeH, y: top.y + down.y * shoeH };
    return makeQuad(top, bottom, shoeW / 2, shoeW / 2, right, shiftX, shiftY);
  }

  // Jewelry (Necklace)
  if (vtoType === 'neck' || category === 'jewelry') {
    const neckW = shoulderW * 0.44 * fit.widthScale;
    const neckH = neckW * Math.max(boundsAspect, 0.85) * fit.lengthScale;
    const top = {
      x: shoulderMid.x - down.x * torsoLen * 0.1,
      y: shoulderMid.y - down.y * torsoLen * 0.1,
    };
    const bottom = { x: top.x + down.x * neckH, y: top.y + down.y * neckH };
    return makeQuad(top, bottom, neckW / 2, neckW / 2, right, shiftX, shiftY);
  }

  // Accessories (Hats or Totes/Backpacks)
  if (vtoType === 'accessories' || category === 'accessories') {
    if (name.includes('hat')) {
      const hatW = shoulderW * 0.95 * fit.widthScale;
      const hatH = hatW * Math.max(boundsAspect, 0.6) * fit.lengthScale;
      const crownCenter = {
        x: nose.x - down.x * torsoLen * 0.34,
        y: nose.y - down.y * torsoLen * 0.34,
      };
      const top = { x: crownCenter.x - down.x * hatH * 0.55, y: crownCenter.y - down.y * hatH * 0.55 };
      const bottom = { x: crownCenter.x + down.x * hatH * 0.45, y: crownCenter.y + down.y * hatH * 0.45 };
      return makeQuad(top, bottom, hatW / 2, hatW / 2, right, shiftX, shiftY);
    }
    const bagW = shoulderW * 0.86 * fit.widthScale;
    const bagH = bagW * Math.max(boundsAspect, 0.95) * fit.lengthScale;
    const bagAnchor = {
      x: hipMid.x + right.x * (hipW * 0.85),
      y: hipMid.y + down.y * torsoLen * 0.18,
    };
    const top = { x: bagAnchor.x - down.x * bagH * 0.45, y: bagAnchor.y - down.y * bagH * 0.45 };
    const bottom = { x: top.x + down.x * bagH, y: top.y + down.y * bagH };
    return makeQuad(top, bottom, bagW / 2, bagW / 2, right, shiftX, shiftY);
  }

  // Dresses
  if (category === 'dresses') {
    const top = {
      x: shoulderMid.x - down.x * torsoLen * 0.14,
      y: shoulderMid.y - down.y * torsoLen * 0.14,
    };
    const dressH = (torsoLen + legLen * 0.62) * fit.lengthScale;
    const bottom = { x: top.x + down.x * dressH, y: top.y + down.y * dressH };
    const dressW = shoulderW * 1.44 * fit.widthScale;
    return makeQuad(top, bottom, dressW / 2, dressW / 2, right, shiftX, shiftY);
  }

  // Upper-Body Default (Outerwear & Tops)
  // Align collar cleanly around base of neck; include sleeve silhouette width from boundsAspect
  const isLongCoat = name.includes('coat') || name.includes('suiting');
  const baseWidthMultiplier = isLongCoat ? 1.54 : 1.62;
  const totalWidth = shoulderW * baseWidthMultiplier * fit.widthScale;
  const aspectHeight = totalWidth * Math.max(0.88, Math.min(boundsAspect, 1.55));
  const lengthMultiplier = isLongCoat ? 1.68 : 1.24;
  const targetHeight = Math.max(torsoLen * lengthMultiplier, aspectHeight * 0.95) * fit.lengthScale;

  const top = {
    x: shoulderMid.x - down.x * torsoLen * 0.15,
    y: shoulderMid.y - down.y * torsoLen * 0.15,
  };
  const bottom = {
    x: top.x + down.x * targetHeight,
    y: top.y + down.y * targetHeight,
  };

  return makeQuad(top, bottom, totalWidth / 2, totalWidth / 2, right, shiftX, shiftY);
}

function renderMakeupOverlay(ctx, { product, faceLm, poseLm, w, h, fit }) {
  const frame = buildBodyFrame(poseLm, w, h);
  const eyeDist = Math.max(
    Math.hypot(frame.lEye.x - frame.rEye.x, frame.lEye.y - frame.rEye.y),
    w * 0.045
  );
  const shiftX = (fit.offsetX || 0) * w * 0.12;
  const shiftY = (fit.offsetY || 0) * h * 0.12;
  const name = (product?.name || '').toLowerCase();
  const strength = Math.min(1, Math.max(0.2, fit.opacity ?? 0.72));

  ctx.save();
  ctx.translate(shiftX, shiftY);

  if (name.includes('lip')) {
    const outerLipIdx = [61, 185, 40, 39, 37, 0, 267, 269, 270, 409, 291, 375, 321, 405, 314, 17, 84, 181, 91, 146];
    ctx.globalCompositeOperation = 'multiply';
    ctx.globalAlpha = strength * 0.65;
    ctx.filter = `blur(${Math.max(1.5, eyeDist * 0.035)}px)`;
    ctx.fillStyle = '#7e483c';
    ctx.beginPath();
    if (faceLm && outerLipIdx.every((i) => faceLm[i])) {
      outerLipIdx.forEach((idx, pos) => {
        const x = faceLm[idx].x * w;
        const y = faceLm[idx].y * h;
        if (pos === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
    } else {
      const mx = frame.nose.x;
      const my = frame.nose.y + eyeDist * 0.56;
      ctx.ellipse(mx, my, eyeDist * 0.42 * fit.widthScale, eyeDist * 0.16 * fit.lengthScale, 0, 0, Math.PI * 2);
    }
    ctx.closePath();
    ctx.fill();
  } else if (name.includes('concealer')) {
    const leftEye = faceLm?.[145] ? { x: faceLm[145].x * w, y: faceLm[145].y * h } : frame.rEye;
    const rightEye = faceLm?.[374] ? { x: faceLm[374].x * w, y: faceLm[374].y * h } : frame.lEye;
    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = strength * 0.32;
    ctx.filter = `blur(${Math.max(4, eyeDist * 0.14)}px)`;
    [leftEye, rightEye].forEach((eye) => {
      const cy = eye.y + eyeDist * 0.22;
      const grad = ctx.createRadialGradient(eye.x, cy, 0, eye.x, cy, eyeDist * 0.44 * fit.widthScale);
      grad.addColorStop(0, 'rgba(255, 240, 224, 0.9)');
      grad.addColorStop(1, 'rgba(255, 240, 224, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(eye.x, cy, eyeDist * 0.44 * fit.widthScale, 0, Math.PI * 2);
      ctx.fill();
    });
  } else {
    // Luminous cheek & bridge highlighter glow
    const lCheek = faceLm?.[116] ? { x: faceLm[116].x * w, y: faceLm[116].y * h } : { x: frame.rEye.x - eyeDist * 0.22, y: frame.nose.y + eyeDist * 0.08 };
    const rCheek = faceLm?.[345] ? { x: faceLm[345].x * w, y: faceLm[345].y * h } : { x: frame.lEye.x + eyeDist * 0.22, y: frame.nose.y + eyeDist * 0.08 };
    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = strength * 0.36;
    ctx.filter = `blur(${Math.max(4, eyeDist * 0.16)}px)`;
    [lCheek, rCheek].forEach((pt) => {
      const r = eyeDist * 0.48 * fit.widthScale;
      const grad = ctx.createRadialGradient(pt.x, pt.y, 0, pt.x, pt.y, r);
      grad.addColorStop(0, 'rgba(255, 245, 225, 0.95)');
      grad.addColorStop(1, 'rgba(255, 245, 225, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  ctx.restore();
}

export default function GarmentTryOn({ product, onClose }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const { addToCart } = useStore();

  const canvasRef = useRef(null);
  const photoRef = useRef(null);
  const landmarksRef = useRef(null);
  const faceLandmarksRef = useRef(null);
  const garmentCutoutRef = useRef(null);
  const bodyMaskRef = useRef(null);
  const dragStateRef = useRef(null);

  const [step, setStep] = useState(1);
  const [status, setStatus] = useState('idle');
  const [progress, setProgress] = useState(0);
  const [genMessage, setGenMessage] = useState('Preparing studio reference...');
  const [errorMessage, setErrorMessage] = useState('');
  const [isDraggingFile, setIsDraggingFile] = useState(false);

  const [fit, setFit] = useState(() => getDefaultFitForProduct(product));
  const [selectedSize, setSelectedSize] = useState(product?.sizes?.[0] || 'M');
  const [addedSuccess, setAddedSuccess] = useState(false);
  const [detectionMeta, setDetectionMeta] = useState(null);
  const [showBodyMask, setShowBodyMask] = useState(false);
  const [clipToSilhouette, setClipToSilhouette] = useState(false);
  const [showFitGuides, setShowFitGuides] = useState(false);
  const [compareOriginal, setCompareOriginal] = useState(false);
  const [liveCameraMode, setLiveCameraMode] = useState(false);

  const isEyewear =
    (product?.category || '').toLowerCase() === 'glasses' ||
    ((product?.vtoType || '').toLowerCase() === 'face' && Boolean(product?.tryOn?.overlayKey));
  const isMakeup = (product?.category || '').toLowerCase() === 'makeup';

  useEffect(() => {
    setFit(getDefaultFitForProduct(product));
    setSelectedSize(product?.sizes?.[0] || 'M');
    const vto = (product?.vtoType || '').toLowerCase();
    const cat = (product?.category || '').toLowerCase();
    // Clip tight tops/bottoms cleanly; keep coats, eyewear & bags unclipped so silhouettes extend naturally
    setClipToSilhouette(cat === 'tops' || vto === 'lower-body');
  }, [product]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !liveCameraMode) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, liveCameraMode]);

  useEffect(() => {
    if (status !== 'ready' || step !== 3) return;
    const canvas = canvasRef.current;
    const photo = photoRef.current;
    const lm = landmarksRef.current;
    const garmentCutout = garmentCutoutRef.current;
    if (!canvas || !photo || !lm || !garmentCutout) return;

    const ctx = canvas.getContext('2d');
    canvas.width = photo.naturalWidth;
    canvas.height = photo.naturalHeight;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(photo, 0, 0);

    if (!compareOriginal) {
      if (isMakeup) {
        renderMakeupOverlay(ctx, {
          product,
          faceLm: faceLandmarksRef.current,
          poseLm: lm,
          w: canvas.width,
          h: canvas.height,
          fit,
        });
      } else {
        const { canvas: garmentCanvas, bounds } = garmentCutout;
        const src = [
          [bounds.minX, bounds.minY],
          [bounds.maxX, bounds.minY],
          [bounds.maxX, bounds.maxY],
          [bounds.minX, bounds.maxY],
        ];
        const dst = computePlacementQuad({
          product,
          poseLm: lm,
          faceLm: faceLandmarksRef.current,
          bounds,
          w: canvas.width,
          h: canvas.height,
          fit,
        });

        const layer = document.createElement('canvas');
        layer.width = canvas.width;
        layer.height = canvas.height;
        const lctx = layer.getContext('2d');
        warpImageQuad(lctx, garmentCanvas, src, dst);

        if (clipToSilhouette && bodyMaskRef.current && !isEyewear) {
          lctx.globalCompositeOperation = 'destination-in';
          lctx.drawImage(bodyMaskRef.current, 0, 0, canvas.width, canvas.height);
          lctx.globalCompositeOperation = 'source-over';
        }

        ctx.save();
        ctx.globalAlpha = fit.opacity ?? 0.96;
        ctx.shadowColor = 'rgba(0, 0, 0, 0.34)';
        ctx.shadowBlur = Math.max(6, Math.round(canvas.width * 0.014));
        ctx.shadowOffsetY = Math.max(2, Math.round(canvas.height * 0.005));
        ctx.drawImage(layer, 0, 0);
        ctx.restore();
      }
    }

    if (showBodyMask && bodyMaskRef.current) {
      ctx.save();
      ctx.globalAlpha = 0.28;
      ctx.drawImage(bodyMaskRef.current, 0, 0, canvas.width, canvas.height);
      ctx.restore();
    }

    if (showFitGuides) {
      const keyIndices =
        isEyewear || isMakeup
          ? [L.nose, L.lEye, L.rEye]
          : [L.lShoulder, L.rShoulder, L.lHip, L.rHip, L.lAnkle, L.rAnkle];
      ctx.save();
      keyIndices.forEach((idx) => {
        const pt = lm[idx];
        if (!pt) return;
        const x = pt.x * canvas.width;
        const y = pt.y * canvas.height;
        ctx.beginPath();
        ctx.arc(x, y, Math.max(5, canvas.width * 0.008), 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(99, 102, 241, 0.92)';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#ffffff';
        ctx.stroke();
      });
      ctx.restore();
    }
  }, [
    status,
    step,
    fit,
    showBodyMask,
    clipToSilhouette,
    showFitGuides,
    compareOriginal,
    product,
    isEyewear,
    isMakeup,
  ]);

  async function processImage(photoSrc, presetLandmarks = null) {
    setStep(2);
    setStatus('detecting');
    setProgress(20);
    setGenMessage('Isolating clean garment silhouette...');
    setErrorMessage('');
    setDetectionMeta(null);
    bodyMaskRef.current = null;
    faceLandmarksRef.current = null;

    try {
      const photo = await loadImage(photoSrc);
      photoRef.current = photo;

      const resolvedGarmentSrc = isEyewear
        ? GLASSES_OVERLAY_MAP[product?.tryOn?.overlayKey] || wayfarerOverlay
        : resolveLocalProductImage(product, product?.image);

      const garmentImg = await loadImage(resolvedGarmentSrc);
      garmentCutoutRef.current = cutoutAndTrimGarment(garmentImg);

      setProgress(52);
      setGenMessage(
        isEyewear || isMakeup
          ? 'Detecting facial contours & key feature landmarks...'
          : 'Analyzing body posture & shoulder landmarks...'
      );

      let visionResult = null;
      try {
        visionResult = await analyzeSubjectInBrowser(photo, { detectFace: isEyewear || isMakeup });
      } catch {
        visionResult = null;
      }

      if (visionResult?.faceLandmarks) {
        faceLandmarksRef.current = visionResult.faceLandmarks;
      }
      if (visionResult?.maskCanvas) {
        bodyMaskRef.current = visionResult.maskCanvas;
      }

      if (visionResult?.landmarks?.[L.lShoulder] && visionResult?.landmarks?.[L.lHip]) {
        landmarksRef.current = visionResult.landmarks;
        setDetectionMeta({
          engine: visionResult.engine,
          fitMetrics: visionResult.fitMetrics,
        });
      } else {
        setProgress(76);
        setGenMessage('Checking studio alignment calibration...');
        let serverSam = null;
        try {
          serverSam = await estimateBodyPositionSAM2(toDataUrlScaled(photo));
        } catch {
          serverSam = null;
        }

        if (serverSam?.landmarks?.[L.lShoulder] && serverSam?.landmarks?.[L.lHip]) {
          landmarksRef.current = serverSam.landmarks;
          if (serverSam.maskBase64) {
            bodyMaskRef.current = await loadImage(serverSam.maskBase64);
          }
          setDetectionMeta({
            engine: serverSam.engine || 'Backend Pose Segmentation',
            fitMetrics: serverSam.fitMetrics || null,
          });
        } else {
          landmarksRef.current = presetLandmarks || FALLBACK_LANDMARKS;
          setDetectionMeta({
            engine: presetLandmarks ? 'Calibrated Studio Reference' : 'Manual Drag Alignment',
            fitMetrics: null,
          });
        }
      }

      setProgress(100);
      setTimeout(() => {
        setStatus('ready');
        setStep(3);
      }, 180);
    } catch (err) {
      console.error('Try-on processing error:', err);
      setStatus('error');
      setStep(1);
      setErrorMessage('Could not load the selected photo or garment image. Try another reference photo.');
    }
  }

  function handleFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        processImage(event.target.result);
      }
    };
    reader.readAsDataURL(file);
  }

  function handleDownload() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `Fitsy-TryOn-${product.name.replace(/\s+/g, '-')}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  }

  async function handleAddToCartLook() {
    if (!isAuthenticated) {
      onClose();
      navigate('/auth', {
        state: { from: location, notice: 'Please sign in to add items to your bag.' },
      });
      return;
    }
    const result = await addToCart({ product, size: selectedSize, openDrawer: false });
    if (result?.requiresAuth) {
      onClose();
      navigate('/auth', {
        state: { from: location, notice: 'Please sign in to add items to your bag.' },
      });
      return;
    }
    if (result?.success !== false) {
      setAddedSuccess(true);
      setTimeout(() => setAddedSuccess(false), 3000);
    }
  }

  function handleCanvasPointerDown(e) {
    dragStateRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      baseX: fit.offsetX,
      baseY: fit.offsetY,
    };
  }

  function handleCanvasPointerMove(e) {
    if (!dragStateRef.current || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const dx = ((e.clientX - dragStateRef.current.startX) / Math.max(rect.width, 1)) * 4;
    const dy = ((e.clientY - dragStateRef.current.startY) / Math.max(rect.height, 1)) * 4;
    setFit((prev) => ({
      ...prev,
      offsetX: Math.max(-1, Math.min(1, dragStateRef.current.baseX + dx)),
      offsetY: Math.max(-1, Math.min(1, dragStateRef.current.baseY + dy)),
    }));
  }

  function handleCanvasPointerUp() {
    dragStateRef.current = null;
  }

  if (liveCameraMode) {
    return <AROverlay product={product} onClose={() => setLiveCameraMode(false)} />;
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Virtual Fitting Studio"
    >
      <div
        className="bg-[var(--bg-elevated)] text-[var(--ink)] border border-[var(--line)] rounded-lg w-full max-w-5xl max-h-[92vh] flex flex-col shadow-[var(--shadow-modal)] overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-[var(--line)] flex items-center justify-between gap-4 bg-[var(--bg)]">
          <div className="min-w-0">
            <h2 className="font-editorial text-2xl font-semibold text-[var(--ink)] truncate">
              Virtual Fitting Studio
            </h2>
            <p className="text-xs text-[var(--ink-muted)] truncate">
              {product.name} · Size {selectedSize}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setLiveCameraMode(true)}
              className="px-3.5 py-2 rounded-md border border-[var(--line-strong)] bg-[var(--bg-elevated)] hover:border-[var(--accent)] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Camera className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span className="hidden sm:inline">Live Camera AR</span>
            </button>

            <div className="hidden md:flex items-center gap-2 text-xs font-medium text-[var(--ink-muted)]">
              <span className={step === 1 ? 'text-[var(--accent)] font-semibold' : ''}>1. Reference</span>
              <span aria-hidden="true">/</span>
              <span className={step === 2 ? 'text-[var(--accent)] font-semibold' : ''}>2. Calibration</span>
              <span aria-hidden="true">/</span>
              <span className={step === 3 ? 'text-[var(--accent)] font-semibold' : ''}>3. Preview</span>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close fitting studio"
              className="w-10 h-10 flex items-center justify-center rounded-md text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--bg-subtle)] cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {/* Step 1: Select Reference */}
          {step === 1 && (
            <div className="space-y-8">
              {errorMessage && (
                <div className="p-4 rounded-md bg-[var(--status-err-bg)] text-[var(--status-err)] text-xs font-medium">
                  {errorMessage}
                </div>
              )}

              <div className="p-4 rounded-md bg-[var(--bg)] border border-[var(--line)] flex items-center gap-4">
                <div className="w-14 h-16 rounded-md overflow-hidden bg-[var(--bg-subtle)] border border-[var(--line)] shrink-0">
                  <ProductImage
                    product={product}
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-[var(--ink-muted)]">{product.category}</p>
                  <p className="text-sm font-semibold text-[var(--ink)] truncate">{product.name}</p>
                  <p className="font-mono text-xs text-[var(--ink-muted)] tabular-nums">
                    ${Number(product.price).toFixed(2)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setLiveCameraMode(true)}
                  className="px-3.5 py-2 rounded-md bg-[var(--accent-soft)] text-[var(--accent)] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>Use Webcam</span>
                </button>
              </div>

              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDraggingFile(true);
                }}
                onDragLeave={() => setIsDraggingFile(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDraggingFile(false);
                  handleFile(e.dataTransfer.files?.[0]);
                }}
                className={`relative border border-dashed rounded-lg p-8 text-center transition-colors cursor-pointer ${
                  isDraggingFile
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                    : 'border-[var(--line-strong)] bg-[var(--bg)] hover:border-[var(--accent)]'
                }`}
              >
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFile(e.target.files?.[0])}
                  aria-label="Upload front-facing portrait"
                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                />
                <Upload className="w-6 h-6 text-[var(--accent)] mx-auto mb-3" />
                <p className="text-sm font-semibold text-[var(--ink)]">
                  Drop a front-facing portrait or click to browse
                </p>
                <p className="text-xs text-[var(--ink-muted)] mt-1">
                  Runs real-time pose and face landmark detection directly in your browser.
                </p>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-[var(--ink)]">
                  <UserCheck className="w-4 h-4 text-[var(--accent)]" />
                  <span>Or choose a calibrated studio model</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {SAMPLE_MODELS.map((model) => (
                    <button
                      key={model.id}
                      type="button"
                      onClick={() => processImage(model.img, model.defaultLandmarks)}
                      className="group text-left rounded-lg overflow-hidden border border-[var(--line)] bg-[var(--bg)] hover:border-[var(--accent)] transition-colors cursor-pointer"
                    >
                      <div className="aspect-[3/4] overflow-hidden bg-[var(--bg-subtle)]">
                        <img
                          src={model.img}
                          alt={model.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                        />
                      </div>
                      <div className="p-3">
                        <p className="text-xs font-semibold text-[var(--ink)]">{model.name}</p>
                        <p className="text-[11px] text-[var(--ink-muted)] mt-0.5">{model.subtitle}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Progress */}
          {step === 2 && (
            <div className="py-16 flex flex-col items-center justify-center text-center space-y-5">
              <div className="w-12 h-12 rounded-full border-2 border-[var(--line)] border-t-[var(--accent)] animate-spin" />
              <div className="space-y-1">
                <p className="font-editorial text-2xl font-semibold text-[var(--ink)]">
                  Calibrating Garment Fit
                </p>
                <p className="text-xs text-[var(--ink-muted)]">{genMessage}</p>
              </div>
              <div className="w-full max-w-sm h-1.5 bg-[var(--bg-subtle)] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[var(--accent)] transition-all duration-200"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <span className="font-mono text-xs text-[var(--ink-muted)] tabular-nums">{progress}%</span>
            </div>
          )}

          {/* Step 3: Interactive Result */}
          {step === 3 && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-7 space-y-3">
                <div className="relative rounded-lg overflow-hidden border border-[var(--line)] bg-[var(--bg-subtle)] flex items-center justify-center max-h-[540px]">
                  <canvas
                    ref={canvasRef}
                    onPointerDown={handleCanvasPointerDown}
                    onPointerMove={handleCanvasPointerMove}
                    onPointerUp={handleCanvasPointerUp}
                    onPointerLeave={handleCanvasPointerUp}
                    className="max-w-full max-h-[540px] object-contain cursor-grab active:cursor-grabbing"
                  />

                  <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
                    <div className="flex flex-wrap items-center gap-2 pointer-events-auto">
                      <button
                        type="button"
                        onClick={() => setCompareOriginal((v) => !v)}
                        className={`px-3 py-1.5 rounded-md border text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer backdrop-blur-sm ${
                          compareOriginal
                            ? 'bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)]'
                            : 'bg-[var(--bg-elevated)]/90 border-[var(--line)] text-[var(--ink)]'
                        }`}
                      >
                        <Layers className="w-3.5 h-3.5" />
                        <span>{compareOriginal ? 'Showing Original' : 'Compare Original'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setShowFitGuides((v) => !v)}
                        className={`px-3 py-1.5 rounded-md border text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer backdrop-blur-sm ${
                          showFitGuides
                            ? 'bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)]'
                            : 'bg-[var(--bg-elevated)]/90 border-[var(--line)] text-[var(--ink)]'
                        }`}
                      >
                        <Crosshair className="w-3.5 h-3.5" />
                        <span>{showFitGuides ? 'Hide Guides' : 'Fit Guides'}</span>
                      </button>
                    </div>

                    {bodyMaskRef.current && !isEyewear && (
                      <button
                        type="button"
                        onClick={() => setShowBodyMask((v) => !v)}
                        className="pointer-events-auto px-3 py-1.5 rounded-md bg-[var(--bg-elevated)]/90 border border-[var(--line)] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer backdrop-blur-sm"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>{showBodyMask ? 'Hide Mask' : 'Show Mask'}</span>
                      </button>
                    )}
                  </div>
                </div>
                <p className="text-xs text-[var(--ink-muted)]">
                  Drag directly on the portrait or adjust the sliders to fine-tune width, length, and vertical seating.
                </p>
              </div>

              <div className="lg:col-span-5 space-y-5">
                <div className="p-4 rounded-md bg-[var(--bg)] border border-[var(--line)] space-y-2.5 text-xs">
                  <div className="flex justify-between gap-2">
                    <span className="text-[var(--ink-muted)]">Fitting Engine</span>
                    <span className="font-medium text-[var(--ink)] text-right">
                      {detectionMeta?.engine || 'Interactive Studio Placement'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--ink-muted)]">Shoulder Span</span>
                    <span className="font-mono tabular-nums">
                      {detectionMeta?.fitMetrics?.shoulderSpanPx != null
                        ? `${detectionMeta.fitMetrics.shoulderSpanPx}px`
                        : 'Calibrated Reference'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--ink-muted)]">Pose Visibility</span>
                    <span className="font-mono tabular-nums">
                      {detectionMeta?.fitMetrics?.poseVisibility != null
                        ? `${Math.round(detectionMeta.fitMetrics.poseVisibility * 100)}%`
                        : 'Manual Ready'}
                    </span>
                  </div>
                </div>

                <div className="p-4 rounded-md bg-[var(--bg)] border border-[var(--line)] space-y-3.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[var(--ink)]">Garment Alignment</span>
                    <button
                      type="button"
                      onClick={() => setFit(getDefaultFitForProduct(product))}
                      className="text-[var(--accent)] hover:underline cursor-pointer"
                    >
                      Reset
                    </button>
                  </div>

                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-[var(--ink-muted)]">Width Scale</span>
                      <span className="font-mono tabular-nums">{fit.widthScale.toFixed(2)}x</span>
                    </div>
                    <input
                      type="range"
                      min="0.65"
                      max="1.5"
                      step="0.02"
                      value={fit.widthScale}
                      onChange={(e) => setFit((f) => ({ ...f, widthScale: Number(e.target.value) }))}
                      className="w-full accent-[var(--accent)] cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-[var(--ink-muted)]">Length Scale</span>
                      <span className="font-mono tabular-nums">{fit.lengthScale.toFixed(2)}x</span>
                    </div>
                    <input
                      type="range"
                      min="0.65"
                      max="1.5"
                      step="0.02"
                      value={fit.lengthScale}
                      onChange={(e) => setFit((f) => ({ ...f, lengthScale: Number(e.target.value) }))}
                      className="w-full accent-[var(--accent)] cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-[var(--ink-muted)]">Vertical Offset</span>
                      <span className="font-mono tabular-nums">{fit.offsetY.toFixed(2)}</span>
                    </div>
                    <input
                      type="range"
                      min="-0.6"
                      max="0.6"
                      step="0.02"
                      value={fit.offsetY}
                      onChange={(e) => setFit((f) => ({ ...f, offsetY: Number(e.target.value) }))}
                      className="w-full accent-[var(--accent)] cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-[var(--ink-muted)]">Fabric Opacity</span>
                      <span className="font-mono tabular-nums">{Math.round(fit.opacity * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min="0.45"
                      max="1"
                      step="0.02"
                      value={fit.opacity}
                      onChange={(e) => setFit((f) => ({ ...f, opacity: Number(e.target.value) }))}
                      className="w-full accent-[var(--accent)] cursor-pointer"
                    />
                  </div>

                  {bodyMaskRef.current && !isEyewear && (
                    <label className="flex items-center justify-between pt-2 border-t border-[var(--line)] cursor-pointer">
                      <span className="text-[var(--ink-muted)]">Clip to Body Silhouette</span>
                      <input
                        type="checkbox"
                        checked={clipToSilhouette}
                        onChange={(e) => setClipToSilhouette(e.target.checked)}
                        className="accent-[var(--accent)] cursor-pointer"
                      />
                    </label>
                  )}
                </div>

                {product.sizes?.length > 1 && (
                  <div className="flex flex-wrap gap-2">
                    {product.sizes.map((size) => (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        className={`px-3 py-1.5 rounded-md font-mono text-xs border cursor-pointer ${
                          selectedSize === size
                            ? 'bg-[var(--ink)] text-[var(--bg)] border-[var(--ink)]'
                            : 'border-[var(--line)] text-[var(--ink-muted)]'
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                )}

                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={handleAddToCartLook}
                    className="w-full py-3 rounded-md bg-[var(--accent)] text-[var(--accent-ink)] hover:bg-[var(--accent-hover)] text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>Add Size {selectedSize} to Bag (${Number(product.price).toFixed(2)})</span>
                  </button>

                  {addedSuccess && (
                    <div className="p-2.5 rounded-md bg-[var(--status-ok-bg)] text-[var(--status-ok)] text-xs font-medium flex items-center justify-center gap-1.5">
                      <Check className="w-3.5 h-3.5" />
                      <span>Added to shopping bag</span>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={handleDownload}
                      className="py-2.5 px-3 rounded-md border border-[var(--line-strong)] text-xs font-medium text-[var(--ink)] hover:bg-[var(--bg-subtle)] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Save Image</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="py-2.5 px-3 rounded-md border border-[var(--line-strong)] text-xs font-medium text-[var(--ink)] hover:bg-[var(--bg-subtle)] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Change Photo</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
