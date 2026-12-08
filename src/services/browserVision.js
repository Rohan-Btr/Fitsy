import { FaceLandmarker, FilesetResolver, PoseLandmarker } from '@mediapipe/tasks-vision';

const LOCAL_WASM_URL = '/mediapipe-wasm';
const CDN_WASM_URL = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision/wasm';
const POSE_MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task';
const FACE_MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';

let visionFilesetPromise = null;
let poseLandmarkerPromise = null;
let faceLandmarkerPromise = null;

async function getVisionFileset() {
  if (!visionFilesetPromise) {
    visionFilesetPromise = FilesetResolver.forVisionTasks(LOCAL_WASM_URL).catch(() =>
      FilesetResolver.forVisionTasks(CDN_WASM_URL)
    );
  }
  return visionFilesetPromise;
}

async function getPoseLandmarker() {
  if (!poseLandmarkerPromise) {
    poseLandmarkerPromise = (async () => {
      const vision = await getVisionFileset();
      return PoseLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: POSE_MODEL_URL,
          delegate: 'CPU',
        },
        runningMode: 'IMAGE',
        numPoses: 1,
        outputSegmentationMasks: true,
      });
    })().catch((err) => {
      poseLandmarkerPromise = null;
      throw err;
    });
  }
  return poseLandmarkerPromise;
}

async function getFaceLandmarker() {
  if (!faceLandmarkerPromise) {
    faceLandmarkerPromise = (async () => {
      const vision = await getVisionFileset();
      return FaceLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: FACE_MODEL_URL,
          delegate: 'CPU',
        },
        runningMode: 'IMAGE',
        numFaces: 1,
      });
    })().catch((err) => {
      faceLandmarkerPromise = null;
      throw err;
    });
  }
  return faceLandmarkerPromise;
}

function buildMaskCanvas(segMask) {
  if (!segMask) return null;
  try {
    const w = segMask.width;
    const h = segMask.height;
    const floats = segMask.getAsFloat32Array();
    const maskCanvas = document.createElement('canvas');
    maskCanvas.width = w;
    maskCanvas.height = h;
    const mctx = maskCanvas.getContext('2d');
    const imgData = mctx.createImageData(w, h);
    const d = imgData.data;

    for (let i = 0; i < floats.length; i++) {
      const v = floats[i];
      // Soft feather ramp around segmentation boundary [0.35 .. 0.72]
      const alpha = v <= 0.35 ? 0 : v >= 0.72 ? 255 : Math.round(((v - 0.35) / 0.37) * 255);
      const p = i * 4;
      d[p] = 255;
      d[p + 1] = 255;
      d[p + 2] = 255;
      d[p + 3] = alpha;
    }

    mctx.putImageData(imgData, 0, 0);
    return maskCanvas;
  } catch {
    return null;
  }
}

export async function analyzeSubjectInBrowser(imgElement, { detectFace = false } = {}) {
  const width = imgElement.naturalWidth || imgElement.width || 600;
  const height = imgElement.naturalHeight || imgElement.height || 800;

  let poseLandmarks = null;
  let maskCanvas = null;
  let faceLandmarks = null;
  let engine = 'Studio Proportion Fit';

  try {
    const poseLandmarker = await getPoseLandmarker();
    const result = poseLandmarker.detect(imgElement);
    if (result?.landmarks?.[0]?.length >= 29) {
      poseLandmarks = result.landmarks[0];
      engine = 'MediaPipe Pose Landmarker';
      if (result.segmentationMasks?.[0]) {
        maskCanvas = buildMaskCanvas(result.segmentationMasks[0]);
      }
    }
  } catch {
    poseLandmarks = null;
  }

  if (detectFace) {
    try {
      const faceLandmarker = await getFaceLandmarker();
      const faceRes = faceLandmarker.detect(imgElement);
      if (faceRes?.faceLandmarks?.[0]?.length >= 360) {
        faceLandmarks = faceRes.faceLandmarks[0];
        engine = poseLandmarks
          ? 'MediaPipe Pose + Face Landmarks'
          : 'MediaPipe Face Landmarker';
      }
    } catch {
      faceLandmarks = null;
    }
  }

  if (!poseLandmarks) {
    return {
      detected: Boolean(faceLandmarks),
      landmarks: null,
      faceLandmarks,
      maskCanvas: null,
      engine,
      fitMetrics: null,
    };
  }

  const lSh = poseLandmarks[11];
  const rSh = poseLandmarks[12];
  const lHip = poseLandmarks[23];
  const rHip = poseLandmarks[24];

  const shoulderSpanPx = Math.round(
    Math.hypot((lSh.x - rSh.x) * width, (lSh.y - rSh.y) * height)
  );
  const avgVis =
    [lSh, rSh, lHip, rHip].reduce((sum, lm) => sum + (lm?.visibility ?? 0.9), 0) / 4;

  return {
    detected: true,
    landmarks: poseLandmarks,
    faceLandmarks,
    maskCanvas,
    engine,
    fitMetrics: {
      shoulderSpanPx,
      poseVisibility: Number(avgVis.toFixed(3)),
    },
  };
}
