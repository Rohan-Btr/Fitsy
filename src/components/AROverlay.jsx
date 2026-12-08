import { useEffect, useRef, useState } from 'react';
import { FaceLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';
import { AlertCircle, FlipHorizontal2, RefreshCw, Share2, X } from 'lucide-react';
import aviatorOverlay from '../assets/vto/aviator-overlay.svg';
import catEyeOverlay from '../assets/vto/cat-eye-overlay.svg';
import clearOverlay from '../assets/vto/clear-overlay.svg';
import ovalOverlay from '../assets/vto/oval-overlay.svg';
import roundOverlay from '../assets/vto/round-overlay.svg';
import shieldOverlay from '../assets/vto/shield-overlay.svg';
import squareOverlay from '../assets/vto/square-overlay.svg';
import wayfarerOverlay from '../assets/vto/wayfarer-overlay.svg';
import ProductImage from './ProductImage';

const LOCAL_WASM_URL = '/mediapipe-wasm';
const VISION_WASM_URL = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision/wasm';
const FACE_LANDMARKER_MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';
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
const DEFAULT_GLASSES_FIT = {
  overlayKey: 'wayfarer',
  widthMultiplier: 1.1,
  bridgeOffsetY: 0,
};

export default function AROverlay({ onClose, product }) {
  const videoRef = useRef(null);
  const stageRef = useRef(null);
  const streamRef = useRef(null);
  const landmarkerRef = useRef(null);
  const animationFrameRef = useRef(null);
  const lastVideoTimeRef = useRef(-1);
  const previousStyleRef = useRef(null);
  const [status, setStatus] = useState('loading');
  const [message, setMessage] = useState('Initializing optical camera feed...');
  const [isMirrored, setIsMirrored] = useState(true);
  const [trackedStyle, setTrackedStyle] = useState(null);
  const [sessionSeed, setSessionSeed] = useState(0);

  const isFaceTrackingProduct = product.category === 'Glasses';
  const glassesFit = product.tryOn || DEFAULT_GLASSES_FIT;
  const overlaySrc = isFaceTrackingProduct
    ? GLASSES_OVERLAY_MAP[glassesFit.overlayKey] || wayfarerOverlay
    : product.image;

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  useEffect(() => {
    let isMounted = true;
    setStatus('loading');
    setMessage('Initializing optical camera feed...');

    async function startCamera() {
      if (!navigator.mediaDevices?.getUserMedia) {
        if (isMounted) {
          setStatus('fallback');
          setMessage('Camera access is unavailable in this browser. Showing guided frame inspection mode.');
        }
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: 'user',
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        });

        streamRef.current = stream;

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }

        if (isFaceTrackingProduct) {
          await startFaceTracking();
        }

        if (isMounted) {
          setStatus('ready');
          setMessage(
            isFaceTrackingProduct
              ? 'Optical landmark tracking active. Turn gently to inspect temple width and bridge alignment.'
              : 'Live camera active. Step back slightly for full garment alignment.',
          );
        }
      } catch (error) {
        if (isMounted) {
          setStatus('fallback');
          setMessage(
            error?.name === 'NotAllowedError'
              ? 'Camera permission was declined. Showing guided inspection frame.'
              : 'Camera stream unavailable right now. Showing guided inspection frame.',
          );
        }
      }
    }

    async function startFaceTracking() {
      try {
        const vision = await FilesetResolver.forVisionTasks(LOCAL_WASM_URL).catch(() =>
          FilesetResolver.forVisionTasks(VISION_WASM_URL)
        );
        landmarkerRef.current = await FaceLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: FACE_LANDMARKER_MODEL_URL,
          },
          outputFaceBlendshapes: false,
          runningMode: 'VIDEO',
          numFaces: 1,
        });

        startDetectionLoop();
      } catch {
        setMessage('Camera live. Face landmark model unavailable, using guided frame overlay.');
      }
    }

    function startDetectionLoop() {
      const detect = () => {
        const videoElement = videoRef.current;
        const stageElement = stageRef.current;
        const faceLandmarker = landmarkerRef.current;

        if (!videoElement || !stageElement || !faceLandmarker) {
          animationFrameRef.current = requestAnimationFrame(detect);
          return;
        }

        if (videoElement.readyState >= 2 && lastVideoTimeRef.current !== videoElement.currentTime) {
          const result = faceLandmarker.detectForVideo(videoElement, performance.now());
          updateTrackedOverlay(result.faceLandmarks?.[0], videoElement, stageElement);
          lastVideoTimeRef.current = videoElement.currentTime;
        }

        animationFrameRef.current = requestAnimationFrame(detect);
      };

      animationFrameRef.current = requestAnimationFrame(detect);
    }

    function updateTrackedOverlay(landmarks, videoElement, stageElement) {
      if (!landmarks) {
        previousStyleRef.current = null;
        setTrackedStyle(null);
        return;
      }

      const leftTemple = landmarks[127];
      const rightTemple = landmarks[356];
      const leftEye = landmarks[33];
      const rightEye = landmarks[263];
      const noseBridge = landmarks[168];
      const forehead = landmarks[10];
      const chin = landmarks[152];

      if (!leftTemple || !rightTemple || !leftEye || !rightEye || !noseBridge || !forehead || !chin) {
        previousStyleRef.current = null;
        setTrackedStyle(null);
        return;
      }

      const videoWidth = videoElement.videoWidth || 1280;
      const videoHeight = videoElement.videoHeight || 720;
      const stageWidth = stageElement.clientWidth;
      const stageHeight = stageElement.clientHeight;

      const scale = Math.max(stageWidth / videoWidth, stageHeight / videoHeight);
      const renderedWidth = videoWidth * scale;
      const renderedHeight = videoHeight * scale;
      const offsetX = (stageWidth - renderedWidth) / 2;
      const offsetY = (stageHeight - renderedHeight) / 2;

      function toStagePoint(landmark) {
        const rawX = landmark.x * renderedWidth + offsetX;
        return {
          x: isMirrored ? stageWidth - rawX : rawX,
          y: landmark.y * renderedHeight + offsetY,
        };
      }

      const leftTemplePoint = toStagePoint(leftTemple);
      const rightTemplePoint = toStagePoint(rightTemple);
      const leftEyePoint = toStagePoint(leftEye);
      const rightEyePoint = toStagePoint(rightEye);
      const nosePoint = toStagePoint(noseBridge);
      const foreheadPoint = toStagePoint(forehead);
      const chinPoint = toStagePoint(chin);

      const faceWidth = Math.hypot(
        rightTemplePoint.x - leftTemplePoint.x,
        rightTemplePoint.y - leftTemplePoint.y,
      );
      const eyeDistance = Math.hypot(
        rightEyePoint.x - leftEyePoint.x,
        rightEyePoint.y - leftEyePoint.y,
      );
      const faceHeight = Math.abs(chinPoint.y - foreheadPoint.y);
      const centerX = (leftEyePoint.x + rightEyePoint.x) / 2;
      const centerY =
        (leftEyePoint.y + rightEyePoint.y) / 2 + faceHeight * (0.016 + (glassesFit.bridgeOffsetY || 0));
      const baseAngle =
        Math.atan2(rightEyePoint.y - leftEyePoint.y, rightEyePoint.x - leftEyePoint.x) * (180 / Math.PI);
      const angle = isMirrored ? -baseAngle : baseAngle;

      const hasValidFaceSize = faceWidth > stageWidth * 0.16 && faceHeight > stageHeight * 0.18;
      const hasReasonableGeometry =
        faceWidth / Math.max(faceHeight, 1) > 0.65 && faceWidth / Math.max(faceHeight, 1) < 1.9;
      const eyesCloseToNose = Math.abs(centerY - nosePoint.y) < faceHeight * 0.18;
      const insideStage =
        centerX > stageWidth * 0.08 &&
        centerX < stageWidth * 0.92 &&
        centerY > stageHeight * 0.12 &&
        centerY < stageHeight * 0.72;

      if (!hasValidFaceSize || !hasReasonableGeometry || !eyesCloseToNose || !insideStage || eyeDistance < 40) {
        previousStyleRef.current = null;
        setTrackedStyle(null);
        return;
      }

      const nextStyle = {
        x: centerX,
        y: centerY,
        width: Math.max(faceWidth * (glassesFit.widthMultiplier || 1.1), 170),
        angle,
      };

      const previousStyle = previousStyleRef.current;
      const smoothedStyle = previousStyle
        ? {
            x: previousStyle.x * 0.72 + nextStyle.x * 0.28,
            y: previousStyle.y * 0.72 + nextStyle.y * 0.28,
            width: previousStyle.width * 0.72 + nextStyle.width * 0.28,
            angle: previousStyle.angle * 0.72 + nextStyle.angle * 0.28,
          }
        : nextStyle;

      previousStyleRef.current = smoothedStyle;
      setTrackedStyle({
        left: `${smoothedStyle.x}px`,
        top: `${smoothedStyle.y}px`,
        width: `${smoothedStyle.width}px`,
        transform: `translate(-50%, -50%) rotate(${smoothedStyle.angle}deg)`,
      });
    }

    startCamera();

    return () => {
      isMounted = false;
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
      if (landmarkerRef.current) {
        landmarkerRef.current.close();
        landmarkerRef.current = null;
      }
    };
  }, [
    glassesFit.bridgeOffsetY,
    glassesFit.overlayKey,
    glassesFit.widthMultiplier,
    isFaceTrackingProduct,
    isMirrored,
    product.image,
    sessionSeed,
  ]);

  async function handleShare() {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Trying on ${product.name}`,
          text: `Previewing ${product.name} in the Fitsy fitting studio.`,
          url: window.location.href,
        });
      } catch {
        // User canceled share sheet
      }
      return;
    }

    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(window.location.href);
      setMessage('Product link copied to clipboard.');
      return;
    }

    setMessage('Sharing is unavailable in this browser.');
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0e0f12] text-[#f3f3f1] flex flex-col"
      role="dialog"
      aria-modal="true"
      aria-label={`Live fitting view for ${product.name}`}
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between px-4 sm:px-8 py-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          <span
            className={`font-mono text-[11px] uppercase tracking-[0.18em] px-2.5 py-1 border ${
              status === 'ready'
                ? 'border-emerald-400/40 text-emerald-300 bg-emerald-500/10'
                : 'border-white/20 text-[#a6a9b3]'
            }`}
          >
            {status === 'ready' ? 'Live Optical Feed' : 'Guided Frame Mode'}
          </span>
          <span className="hidden sm:inline text-xs text-[#a6a9b3] font-mono uppercase tracking-[0.14em]">
            {product.category}
          </span>
        </div>

        <button
          onClick={onClose}
          type="button"
          aria-label="Close live fitting view"
          className="w-11 h-11 flex items-center justify-center border border-white/15 hover:border-white/40 text-[#f3f3f1] transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Camera / Preview Stage */}
      <div ref={stageRef} className="relative flex-1 overflow-hidden bg-[#14161b] flex items-center justify-center">
        {status === 'loading' ? (
          <div className="flex flex-col items-center gap-4 text-center px-6">
            <div className="w-8 h-8 rounded-full border-2 border-white/20 border-t-[#7da6f5] animate-spin" />
            <p className="text-xs font-mono uppercase tracking-[0.14em] text-[#a6a9b3]">{message}</p>
          </div>
        ) : (
          <>
            {status === 'ready' ? (
              <video
                ref={videoRef}
                className={`w-full h-full object-cover ${isMirrored ? '-scale-x-100' : ''}`}
                playsInline
                muted
                autoPlay
              />
            ) : (
              <div className="max-w-md mx-auto px-6 py-8 border border-white/15 bg-[#16181d] text-center space-y-4">
                <AlertCircle className="w-7 h-7 text-[#7da6f5] mx-auto" />
                <div className="space-y-1">
                  <p className="font-editorial text-2xl text-white">Guided Frame Preview</p>
                  <p className="text-xs text-[#a6a9b3] leading-relaxed">{message}</p>
                </div>
                <div className="pt-2 flex justify-center">
                  <img
                    src={overlaySrc}
                    alt={`${product.name} frame overlay`}
                    className="max-h-36 w-auto object-contain"
                  />
                </div>
              </div>
            )}

            {isFaceTrackingProduct && status === 'ready' && trackedStyle && (
              <div
                className="pointer-events-none absolute z-20 transition-opacity duration-150"
                style={trackedStyle}
              >
                <img src={overlaySrc} alt={`${product.name} overlay`} className="w-full h-auto" />
              </div>
            )}

            {!isFaceTrackingProduct && status === 'ready' && (
              <div className="pointer-events-none absolute inset-x-0 top-1/4 flex justify-center z-20">
                <img
                  src={overlaySrc}
                  alt={`${product.name} silhouette overlay`}
                  className="w-56 sm:w-72 opacity-85 object-contain"
                />
              </div>
            )}

            {status === 'ready' && (
              <div className="pointer-events-none absolute inset-8 sm:inset-12 border border-white/15" />
            )}
          </>
        )}
      </div>

      {/* Bottom Controls Bar */}
      <div className="px-4 sm:px-8 py-4 border-t border-white/10 bg-[#0e0f12] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-12 h-14 bg-[#16181d] border border-white/15 overflow-hidden shrink-0">
            <ProductImage
              product={product}
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-white truncate">{product.name}</p>
            <p className="text-xs text-[#a6a9b3] truncate">{message}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto">
          <button
            type="button"
            onClick={() => setIsMirrored((v) => !v)}
            className="min-h-[44px] px-4 border border-white/20 hover:border-white/50 text-xs font-medium uppercase tracking-[0.12em] flex items-center gap-2 transition-colors cursor-pointer"
          >
            <FlipHorizontal2 className="w-4 h-4" />
            <span>{isMirrored ? 'Mirrored' : 'Standard'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              previousStyleRef.current = null;
              setTrackedStyle(null);
              setSessionSeed((n) => n + 1);
            }}
            aria-label="Reset camera feed"
            className="w-11 h-11 border border-white/20 hover:border-white/50 flex items-center justify-center transition-colors cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleShare}
            aria-label="Share try-on look"
            className="w-11 h-11 border border-white/20 hover:border-white/50 flex items-center justify-center transition-colors cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
