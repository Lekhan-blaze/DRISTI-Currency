import React, { useState, useEffect, useRef, useImperativeHandle, forwardRef } from 'react';
import {
  Camera,
  RotateCcw,
  AlertTriangle,
  ShieldAlert,
  Upload as UploadIcon,
} from 'lucide-react';
import { requestCamera, stopCamera, captureFrame } from '../services/cameraService';
import { useVoice } from '../contexts/VoiceContext';
import Button from './Button';

export interface WebcamScannerHandle {
  capture: () => Promise<void>;
}

interface WebcamScannerProps {
  onCapture: (blob: Blob, dataUrl: string) => void | Promise<void>;
  onUploadFile?: (file: File, dataUrl: string) => void | Promise<void>;
  onUploadClick?: () => void;
  onDemoClick?: () => void;
  captureLabel?: string;
  uploadLabel?: string;
  guideText?: string;
  isBusy?: boolean;
  onCameraError?: (message: string, denied: boolean) => void;
}

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to read image data.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read image data.'));
    reader.readAsDataURL(blob);
  });
}

const WebcamScanner = forwardRef<WebcamScannerHandle, WebcamScannerProps>(
  (
    {
      onCapture,
      onUploadFile,
      onUploadClick,
      onDemoClick,
      captureLabel = 'Capture',
      uploadLabel = 'Upload Image',
      guideText = 'HOLD ITEM STEADY IN CAMERA VIEW',
      isBusy = false,
      onCameraError,
    },
    ref,
  ) => {
    const { speak, announceError, triggerHaptic } = useVoice();

    const videoRef = useRef<HTMLVideoElement | null>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const fileInputRef = useRef<HTMLInputElement | null>(null);

    const speakRef = useRef(speak);
    const announceErrorRef = useRef(announceError);
    const triggerHapticRef = useRef(triggerHaptic);
    const onCameraErrorRef = useRef(onCameraError);

    speakRef.current = speak;
    announceErrorRef.current = announceError;
    triggerHapticRef.current = triggerHaptic;
    onCameraErrorRef.current = onCameraError;

    const [cameraState, setCameraState] = useState<
      'requesting' | 'active' | 'denied' | 'unavailable'
    >('requesting');
    const [errorMessage, setErrorMessage] = useState<string>('');
    const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
    const [isCapturing, setIsCapturing] = useState(false);

    useEffect(() => {
      let isActive = true;

      async function initCamera() {
        setCameraState('requesting');
        setErrorMessage('');

        try {
          const stream = await requestCamera(facingMode);
          if (!isActive) {
            stopCamera(stream);
            return;
          }

          streamRef.current = stream;
          const videoEl = videoRef.current;
          if (videoEl) {
            videoEl.srcObject = stream;
            await videoEl.play().catch(() => {});
          }

          setCameraState('active');
          triggerHapticRef.current('selection');
        } catch (err: any) {
          if (!isActive) return;

          triggerHapticRef.current('error');
          if (err?.type === 'PERMISSION_DENIED' || err?.name === 'NotAllowedError') {
            const msg =
              'Camera permission was denied. Please allow camera access in your browser settings, or upload an image instead.';
            setCameraState('denied');
            setErrorMessage(msg);
            announceErrorRef.current(msg);
            onCameraErrorRef.current?.(msg, true);
          } else {
            const msg =
              err?.message ||
              'Unable to access camera on this device. You can upload an image instead.';
            setCameraState('unavailable');
            setErrorMessage(msg);
            announceErrorRef.current(msg);
            onCameraErrorRef.current?.(msg, false);
          }
        }
      }

      void initCamera();

      return () => {
        isActive = false;
        if (streamRef.current) {
          stopCamera(streamRef.current);
          streamRef.current = null;
        }
      };
    }, [facingMode]);

    const handleCapture = async () => {
      if (!videoRef.current || cameraState !== 'active' || isCapturing || isBusy) {
        return;
      }

      try {
        setIsCapturing(true);
        triggerHaptic('selection');
        const blob = await captureFrame(videoRef.current);
        const dataUrl = await blobToDataUrl(blob);
        triggerHaptic('success');
        await onCapture(blob, dataUrl);
      } catch (err: any) {
        triggerHaptic('error');
        const msg = err?.message || 'Failed to capture frame. Please try again.';
        announceError(msg);
      } finally {
        setIsCapturing(false);
      }
    };

    useImperativeHandle(ref, () => ({
      capture: handleCapture,
    }));

    const toggleFacingMode = () => {
      if (streamRef.current) {
        stopCamera(streamRef.current);
        streamRef.current = null;
      }
      const nextFacing = facingMode === 'environment' ? 'user' : 'environment';
      setFacingMode(nextFacing);
      triggerHaptic('selection');
      speak(`Switching to ${nextFacing === 'environment' ? 'rear' : 'front'} camera.`);
    };

    const handleTriggerUpload = () => {
      triggerHaptic('selection');
      if (onUploadFile) {
        fileInputRef.current?.click();
      } else if (onUploadClick) {
        onUploadClick();
      }
    };

    const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      e.target.value = '';
      if (!file || !onUploadFile) return;

      if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
        const msg = 'Invalid file type. Please choose a JPG, PNG, or WEBP image.';
        announceError(msg);
        return;
      }

      try {
        const dataUrl = await blobToDataUrl(file);
        await onUploadFile(file, dataUrl);
      } catch {
        announceError('Could not read the selected image file.');
      }
    };

    return (
      <div className="flex flex-col gap-4 w-full">
        {onUploadFile && (
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={handleFileSelected}
            aria-label="Upload image file"
          />
        )}

        {/* Viewfinder */}
        <div className="relative flex flex-col items-center justify-center overflow-hidden rounded-3xl bg-black border-2 border-cyan-500/30 shadow-2xl min-h-[300px] sm:min-h-[340px]">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className={`w-full h-full object-cover min-h-[300px] sm:min-h-[340px] ${
              cameraState === 'active' ? 'block' : 'hidden'
            }`}
            aria-label="Live camera preview"
          />

          {cameraState === 'active' && (
            <>
              <div
                className="absolute inset-x-5 inset-y-8 border-2 border-dashed border-cyan-400/75 rounded-2xl pointer-events-none flex flex-col justify-between p-3"
                aria-hidden="true"
              >
                <div className="flex justify-between">
                  <div className="w-6 h-6 border-t-4 border-l-4 border-cyan-400" />
                  <div className="w-6 h-6 border-t-4 border-r-4 border-cyan-400" />
                </div>
                <div className="text-center bg-navy-950/80 backdrop-blur-sm py-1.5 px-3 rounded-xl mx-auto text-[11px] font-extrabold text-cyan-300 tracking-wider border border-cyan-400/30">
                  {guideText}
                </div>
                <div className="flex justify-between">
                  <div className="w-6 h-6 border-b-4 border-l-4 border-cyan-400" />
                  <div className="w-6 h-6 border-b-4 border-r-4 border-cyan-400" />
                </div>
              </div>

              <button
                type="button"
                onClick={toggleFacingMode}
                className="absolute top-3 right-3 p-3 rounded-2xl bg-black/60 hover:bg-black/80 active:scale-95 transition-all text-cyan-300 min-w-[48px] min-h-[48px] flex items-center justify-center border border-white/15 focus:ring-2 focus:ring-cyan-400"
                aria-label={`Switch camera. Currently using ${
                  facingMode === 'environment' ? 'rear' : 'front'
                } camera.`}
              >
                <RotateCcw className="w-5 h-5" aria-hidden="true" />
              </button>
            </>
          )}

          {cameraState === 'requesting' && (
            <div className="flex flex-col items-center gap-4 p-6 text-center" role="status">
              <div className="w-14 h-14 rounded-full border-4 border-cyan-400/20 border-t-cyan-400 animate-spin" />
              <p className="text-cyan-300 font-bold text-base">Starting Camera…</p>
              <p className="text-gray-300 text-xs max-w-xs">
                Please tap &quot;Allow&quot; if prompted for camera permission.
              </p>
            </div>
          )}

          {cameraState === 'denied' && (
            <div
              role="alert"
              aria-live="assertive"
              className="flex flex-col items-center gap-4 p-6 text-center max-w-xs"
            >
              <ShieldAlert className="w-14 h-14 text-amber-400" aria-hidden="true" />
              <h2 className="text-lg font-bold text-white">Camera Permission Denied</h2>
              <p className="text-sm text-gray-300 leading-relaxed">{errorMessage}</p>
              <div className="space-y-3 w-full pt-1">
                {(onUploadFile || onUploadClick) && (
                  <Button
                    variant="primary"
                    size="md"
                    fullWidth
                    onClick={handleTriggerUpload}
                    iconLeft={<UploadIcon className="w-5 h-5" aria-hidden="true" />}
                    aria-label={uploadLabel}
                  >
                    {uploadLabel}
                  </Button>
                )}
                {onDemoClick && (
                  <Button
                    variant="secondary"
                    size="md"
                    fullWidth
                    onClick={onDemoClick}
                    aria-label="Use Demo Mode"
                  >
                    Use Demo Mode
                  </Button>
                )}
              </div>
            </div>
          )}

          {cameraState === 'unavailable' && (
            <div
              role="alert"
              aria-live="assertive"
              className="flex flex-col items-center gap-4 p-6 text-center max-w-xs"
            >
              <AlertTriangle className="w-14 h-14 text-red-400" aria-hidden="true" />
              <h2 className="text-lg font-bold text-white">Camera Unavailable</h2>
              <p className="text-sm text-gray-300 leading-relaxed">{errorMessage}</p>
              <div className="space-y-3 w-full pt-1">
                {(onUploadFile || onUploadClick) && (
                  <Button
                    variant="primary"
                    size="md"
                    fullWidth
                    onClick={handleTriggerUpload}
                    iconLeft={<UploadIcon className="w-5 h-5" aria-hidden="true" />}
                    aria-label={uploadLabel}
                  >
                    {uploadLabel}
                  </Button>
                )}
                {onDemoClick && (
                  <Button
                    variant="secondary"
                    size="md"
                    fullWidth
                    onClick={onDemoClick}
                    aria-label="Use Demo Mode"
                  >
                    Use Demo Mode
                  </Button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Action Controls */}
        <div className="flex flex-col gap-3">
          {cameraState === 'active' && (
            <button
              type="button"
              onClick={handleCapture}
              disabled={isCapturing || isBusy}
              className="w-full py-4 px-6 rounded-2xl bg-cyan-400 hover:bg-cyan-300 active:scale-[0.98] disabled:opacity-60 text-navy-950 font-black text-xl tracking-wide shadow-2xl shadow-cyan-400/35 flex items-center justify-center gap-3 min-h-[64px] border-2 border-white transition-all"
              aria-label={captureLabel}
            >
              <Camera className="w-7 h-7 text-navy-950" aria-hidden="true" />
              <span>{isCapturing || isBusy ? 'Processing…' : captureLabel}</span>
            </button>
          )}

          {(onUploadFile || onUploadClick) && cameraState === 'active' && (
            <Button
              variant="secondary"
              size="lg"
              fullWidth
              onClick={handleTriggerUpload}
              disabled={isBusy}
              iconLeft={<UploadIcon className="w-5 h-5 text-cyan-300" aria-hidden="true" />}
              aria-label={uploadLabel}
              className="min-h-[52px]"
            >
              {uploadLabel}
            </Button>
          )}
        </div>
      </div>
    );
  },
);

WebcamScanner.displayName = 'WebcamScanner';

export default WebcamScanner;
