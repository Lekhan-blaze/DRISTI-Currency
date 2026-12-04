import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, FileText, Volume2, AlertTriangle, Loader2 } from 'lucide-react';
import Layout from '../components/Layout';
import Button from '../components/Button';
import WebcamScanner, { type WebcamScannerHandle } from '../components/WebcamScanner';
import { useVoice } from '../contexts/VoiceContext';
import { recognitionService, type OcrResult } from '../services/recognitionService';

export default function TextDetection() {
  const navigate = useNavigate();
  const { speak, announceError, triggerHaptic, isAvailable } = useVoice();
  const scannerRef = useRef<WebcamScannerHandle | null>(null);
  const hasSpokenPageRef = useRef(false);

  const [isBusy, setIsBusy] = useState(false);
  const [ocrResult, setOcrResult] = useState<OcrResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Speak page name when page opens
  useEffect(() => {
    if (!isAvailable || hasSpokenPageRef.current) return;
    hasSpokenPageRef.current = true;
    speak('Detect text');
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
      const result = await recognitionService.recognizeText(fileOrBlob);
      setOcrResult(result);

      if (!result.text.trim()) {
        triggerHaptic('warning');
        speak('No text found');
      } else {
        triggerHaptic('success');
        speak(result.text);
      }
    } catch (err: any) {
      triggerHaptic('error');
      const msg = err?.message || 'Unable to detect text. Please try again.';
      setErrorMsg(msg);
      announceError(msg);
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <Layout
      title="Detect Text"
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
          guideText="POINT CAMERA AT PRINTED TEXT"
          isBusy={isBusy}
        />

        {isBusy && (
          <div
            role="status"
            aria-live="polite"
            className="flex items-center justify-center gap-2.5 p-4 rounded-2xl bg-[#0f2347] border border-cyan-500/30 text-cyan-200 font-bold"
          >
            <Loader2 className="w-5 h-5 animate-spin text-cyan-400" aria-hidden="true" />
            <span>Reading text…</span>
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

        {ocrResult && (
          <section
            aria-label="Detected Text Result"
            aria-live="assertive"
            className="rounded-2xl bg-[#0f2347] border-2 border-cyan-400/40 p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-300">
                <FileText className="w-4 h-4" aria-hidden="true" />
                Detected Text
              </span>

              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  triggerHaptic('selection');
                  speak(ocrResult.text.trim() ? ocrResult.text : 'No text found');
                }}
                iconLeft={<Volume2 className="w-4 h-4 text-cyan-300" aria-hidden="true" />}
                aria-label="Read detected text aloud"
                className="min-h-[44px]"
              >
                Read Aloud
              </Button>
            </div>

            {ocrResult.text.trim() ? (
              <div className="space-y-3">
                <p className="text-2xl sm:text-3xl font-bold text-white leading-relaxed break-words">
                  {ocrResult.text}
                </p>
                {ocrResult.lines.length > 1 && (
                  <ul
                    className="space-y-1 border-t border-white/10 pt-3 text-base text-gray-200"
                    aria-label="Detected text lines"
                  >
                    {ocrResult.lines.map((line, i) => (
                      <li key={i} className="leading-snug">
                        {line}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ) : (
              <p className="text-2xl font-bold text-amber-300">No text found</p>
            )}
          </section>
        )}
      </div>
    </Layout>
  );
}
