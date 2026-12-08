/**
 * Clean studio background removal + edge feathering + tight opaque bounds detection.
 * Prevents jagged edges, collar speckles, and clipped sleeves when warping garments.
 */

function computeMedianBackgroundRgb(data, width, height) {
  const rList = [];
  const gList = [];
  const bList = [];

  const stepX = Math.max(1, Math.floor(width / 32));
  const stepY = Math.max(1, Math.floor(height / 32));

  const sample = (x, y) => {
    const idx = (y * width + x) * 4;
    if (data[idx + 3] < 200) return;
    rList.push(data[idx]);
    gList.push(data[idx + 1]);
    bList.push(data[idx + 2]);
  };

  for (let x = 0; x < width; x += stepX) {
    sample(x, 0);
    sample(x, height - 1);
  }
  for (let y = 0; y < height; y += stepY) {
    sample(0, y);
    sample(width - 1, y);
  }

  if (rList.length === 0) return [220, 220, 220];

  rList.sort((a, b) => a - b);
  gList.sort((a, b) => a - b);
  bList.sort((a, b) => a - b);
  const mid = Math.floor(rList.length / 2);
  return [rList[mid], gList[mid], bList[mid]];
}

export function cutoutAndTrimGarment(img) {
  const canvas = document.createElement('canvas');
  const W = (canvas.width = img.naturalWidth || img.width || 600);
  const H = (canvas.height = img.naturalHeight || img.height || 800);
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, W, H);

  const imgData = ctx.getImageData(0, 0, W, H);
  const data = imgData.data;

  // Check if image already has substantial transparency (e.g., PNG overlay or SVG)
  let transparentCount = 0;
  const totalPixels = W * H;
  for (let i = 3; i < data.length; i += 16) {
    if (data[i] < 20) transparentCount++;
  }
  const alreadyCutout = transparentCount > (totalPixels / 4) * 0.08;

  if (!alreadyCutout) {
    const [bgR, bgG, bgB] = computeMedianBackgroundRgb(data, W, H);

    // Collect corner colors too in case gradient lighting differs on one corner
    const corners = [
      0,
      (W - 1) * 4,
      (H - 1) * W * 4,
      (W * H - 1) * 4,
    ].map((i) => [data[i], data[i + 1], data[i + 2]]);

    const colorDist = (pixelIdx) => {
      const i = pixelIdx * 4;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      let minDist = Math.hypot(r - bgR, g - bgG, b - bgB);
      for (const [cr, cg, cb] of corners) {
        const d = Math.hypot(r - cr, g - cg, b - cb);
        if (d < minDist) minDist = d;
      }
      return minDist;
    };

    const T_LOW = 32;
    const T_HIGH = 62;
    const visited = new Uint8Array(totalPixels);
    const bgMask = new Uint8Array(totalPixels);
    const queue = new Int32Array(totalPixels);
    let head = 0;
    let tail = 0;

    const pushIfBg = (px) => {
      if (visited[px]) return;
      visited[px] = 1;
      if (colorDist(px) < T_HIGH) {
        bgMask[px] = 1;
        queue[tail++] = px;
      }
    };

    for (let x = 0; x < W; x++) {
      pushIfBg(x);
      pushIfBg((H - 1) * W + x);
    }
    for (let y = 0; y < H; y++) {
      pushIfBg(y * W);
      pushIfBg(y * W + (W - 1));
    }

    while (head < tail) {
      const px = queue[head++];
      const x = px % W;
      const y = (px / W) | 0;
      if (x > 0) pushIfBg(px - 1);
      if (x < W - 1) pushIfBg(px + 1);
      if (y > 0) pushIfBg(px - W);
      if (y < H - 1) pushIfBg(px + W);
    }

    // Apply soft alpha ramp to background pixels
    for (let px = 0; px < totalPixels; px++) {
      if (!bgMask[px]) continue;
      const dist = colorDist(px);
      if (dist <= T_LOW) {
        data[px * 4 + 3] = 0;
      } else {
        const t = (dist - T_LOW) / (T_HIGH - T_LOW);
        data[px * 4 + 3] = Math.round(t * t * 255);
      }
    }

    // Remove isolated foreground speckles (dots surrounded by transparent bg)
    for (let y = 1; y < H - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        const px = y * W + x;
        const idx = px * 4 + 3;
        if (data[idx] === 0) continue;
        let opaqueNeighbors = 0;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (dx === 0 && dy === 0) continue;
            if (data[((y + dy) * W + (x + dx)) * 4 + 3] > 60) opaqueNeighbors++;
          }
        }
        if (opaqueNeighbors <= 2) {
          data[idx] = 0;
        }
      }
    }

    // Soften perimeter alpha (1px feather on boundary)
    const alphaCopy = new Uint8Array(totalPixels);
    for (let px = 0; px < totalPixels; px++) alphaCopy[px] = data[px * 4 + 3];
    for (let y = 1; y < H - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        const px = y * W + x;
        const a = alphaCopy[px];
        if (a > 0 && a < 255) {
          const avg =
            (alphaCopy[px - 1] +
              alphaCopy[px + 1] +
              alphaCopy[px - W] +
              alphaCopy[px + W] +
              a * 2) /
            6;
          data[px * 4 + 3] = Math.round(avg);
        }
      }
    }

    ctx.putImageData(imgData, 0, 0);
  }

  // Detect tight bounding box of non-transparent pixels
  let minX = W;
  let minY = H;
  let maxX = 0;
  let maxY = 0;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (data[(y * W + x) * 4 + 3] > 35) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX <= minX || maxY <= minY) {
    return {
      canvas,
      bounds: { minX: 0, minY: 0, maxX: W, maxY: H, width: W, height: H },
    };
  }

  // Slight padding (2px) to protect feathered edges
  minX = Math.max(0, minX - 2);
  minY = Math.max(0, minY - 2);
  maxX = Math.min(W, maxX + 3);
  maxY = Math.min(H, maxY + 3);

  return {
    canvas,
    bounds: {
      minX,
      minY,
      maxX,
      maxY,
      width: maxX - minX,
      height: maxY - minY,
    },
  };
}
