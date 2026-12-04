import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Box, Volume2, AlertTriangle, Loader2 } from 'lucide-react';
import Layout from '../components/Layout';
import Button from '../components/Button';
import WebcamScanner, { type WebcamScannerHandle } from '../components/WebcamScanner';
import { useVoice } from '../contexts/VoiceContext';
import {
  recognitionService,
  type ObjectsResult,
  type DetectedObjectItem,
} from '../services/recognitionService';

function formatObjectSpeech(summary: string, objects: DetectedObjectItem[]): string {
  if (!objects.length || !summary.trim()) {
    return 'No objects found';
  }

  // Split summary into individual terms (e.g. "chair, 2 bottles and person")
  const commaParts = summary.split(', ');
  const lastSegment = commaParts.pop() || '';
  const tailParts = lastSegment.split(' and ').filter(Boolean);
  const allParts = [...commaParts, ...tailParts].map((p) => p.trim()).filter(Boolean);

  if (allParts.length === 0) {
    return 'No objects found';
  }

  const phrased = allParts.map((part) => {
    if (/^\d+\s/.test(part)) {
      return part;
    }
    const article = /^[aeiou]/i.test(part) ? 'an' : 'a';
    return `${article} ${part}`;
  });

  if (phrased.length === 1) {
    return `I can see ${phrased[0]}.`;
  }
  if (phrased.length === 2) {
    return `I can see ${phrased[0]} and ${phrased[1]}.`;
  }
  return `I can see ${phrased.slice(0, -1).join(', ')} and ${phrased[phrased.length - 1]}.`;
}

export default function ObjectDetection() {
  const navigate = useNavigate();
  const { speak, announceError, triggerHaptic, isAvailable } = useVoice();
  const scannerRef = useRef<WebcamScannerHandle | null>(null);
  const hasSpokenPageRef = useRef(false);

  const [isBusy, setIsBusy] = useState(false);
  const [objectsResult, setObjectsResult] = useState<ObjectsResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Speak page name when page opens
  useEffect(() => {
    if (!isAvailable || hasSpokenPageRef.current) return;
    hasSpokenPageRef.current = true;
    speak('Detect object');
  }, [isAvailable, speak]);

  // Escape returns to Home
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        navigate('/home');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [navigate]);

  const processImage = async (fileOrBlob: File | Blob) => {
    setIsBusy(true);
    setErrorMsg(null);
    try {
      const result = await recognitionService.detectObjects(fileOrBlob);
      setObjectsResult(result);

      const spoken = formatObjectSpeech(result.summary, result.objects);
      if (result.objects.length === 0) {
        triggerHaptic('warning');
      } else {
        triggerHaptic('success');
      }
      speak(spoken);
    } catch (err: any) {
      triggerHaptic('error');
      const msg = err?.message || 'Unable to detect objects. Please try again.';
      setErrorMsg(msg);
      announceError(msg);
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <Layout
      title="Detect Object"
      showBack
      onCaptureRequested={() => void scannerRef.current?.capture()}
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => navigate('/home')}
            iconLeft={<ArrowLeft className="w-4 h-4" aria-hidden="true" />}
            aria-label="Back to home screen"
            className="min-h-[48px] px-4"
          >
            Back to Home
          </Button>
          <span className="text-xs text-gray-300 font-semibold">Press Esc to go back</span>
        </div>

        <WebcamScanner
          ref={scannerRef}
          onCapture={(blob) => processImage(blob)}
          onUploadFile={(file) => processImage(file)}
          captureLabel="Capture"
          uploadLabel="Upload Image"
          guideText="POINT CAMERA AT OBJECTS"
          isBusy={isBusy}
        />

        {isBusy && (
          <div
            role="status"
            aria-live="polite"
            className="flex items-center justify-center gap-2.5 p-4 rounded-2xl bg-[#0f2347] border border-cyan-500/30 text-cyan-200 font-bold"
          >
            <Loader2 className="w-5 h-5 animate-spin text-cyan-400" aria-hidden="true" />
            <span>Detecting objects…</span>
          </div>
        )}

        {errorMsg && (
          <div
            role="alert"
            aria-live="assertive"
            className="flex items-center gap-2.5 p-4 rounded-2xl bg-amber-500/15 border border-amber-400/40 text-amber-200 text-sm"
          >
            <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0" aria-hidden="true" />
            <span>{errorMsg}</span>
          </div>
        )}

        {objectsResult && (
          <section
            aria-label="Detected Objects Result"
            aria-live="assertive"
            className="rounded-2xl bg-[#0f2347] border-2 border-cyan-400/40 p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-300">
                <Box className="w-4 h-4" aria-hidden="true" />
                Detected Objects
              </span>

              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  triggerHaptic('selection');
                  speak(formatObjectSpeech(objectsResult.summary, objectsResult.objects));
                }}
                iconLeft={<Volume2 className="w-4 h-4 text-cyan-300" aria-hidden="true" />}
                aria-label="Read detected objects aloud"
                className="min-h-[44px]"
              >
                Read Aloud
              </Button>
            </div>

            {objectsResult.objects.length > 0 ? (
              <div className="space-y-3">
                <p className="text-xl sm:text-2xl font-bold text-white leading-snug">
                  {formatObjectSpeech(objectsResult.summary, objectsResult.objects)}
                </p>

                <ul
                  className="space-y-2 border-t border-white/10 pt-3"
                  aria-label="Detected objects list"
                >
                  {objectsResult.objects.map((obj) => (
                    <li
                      key={obj.label}
                      className="flex items-center justify-between rounded-xl bg-black/25 border border-white/10 px-4 py-2.5"
                    >
                      <span className="text-base font-bold text-white capitalize">
                        {obj.label}
                      </span>
                      <span className="text-sm font-bold text-teal-300">
                        {Math.round(obj.confidence * 100)}%
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className="text-2xl font-bold text-amber-300">No objects found</p>
            )}
          </section>
        )}
      </div>
    </Layout>
  );
}
