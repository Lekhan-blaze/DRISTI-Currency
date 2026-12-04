import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Calculator, Trash2, Volume2, AlertTriangle } from 'lucide-react';
import Layout from '../components/Layout';
import Button from '../components/Button';
import WebcamScanner, { type WebcamScannerHandle } from '../components/WebcamScanner';
import { useApp } from '../contexts/AppContext';
import { useVoice } from '../contexts/VoiceContext';
import { recognitionService, RecognitionError } from '../services/recognitionService';
import { historyService } from '../services/historyService';
import type { RecognitionResult } from '../types';

export default function CountCurrency() {
  const navigate = useNavigate();
  const {
    recognitionMode,
    sessionTotal,
    sessionNotes,
    addScanToSession,
    clearSessionTotal,
    setCurrentResult,
  } = useApp();
  const { speak, announceError, triggerHaptic, isAvailable } = useVoice();

  const scannerRef = useRef<WebcamScannerHandle | null>(null);
  const hasSpokenPageRef = useRef(false);

  const [isBusy, setIsBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Speak page name on open
  useEffect(() => {
    if (!isAvailable || hasSpokenPageRef.current) return;
    hasSpokenPageRef.current = true;
    speak('Count currency');
  }, [isAvailable, speak]);

  // Escape key returns to Home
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

  const processNoteBlob = async (blob: Blob, dataUrl: string) => {
    setIsBusy(true);
    setErrorMsg(null);
    try {
      let result: RecognitionResult;
      if (recognitionMode === 'demo') {
        result = await recognitionService.recognizeDemo(undefined, dataUrl);
      } else {
        result = await recognitionService.recognizeImage(blob);
      }
      result.imageUrl = dataUrl;

      historyService.addRecord(result);
      const addition = addScanToSession(result);
      setCurrentResult(result);

      if (addition) {
        triggerHaptic('success');
        speak(`Added ${addition.added} rupees. Total is ${addition.total} rupees.`);
      }
    } catch (err: any) {
      triggerHaptic('warning');
      const msg =
        err instanceof RecognitionError
          ? err.message
          : err?.message || 'Unable to identify the currency clearly. Please try again.';
      setErrorMsg(msg);
      announceError(msg);
    } finally {
      setIsBusy(false);
    }
  };

  const handleRepeatTotal = () => {
    triggerHaptic('selection');
    speak(`Total is ${sessionTotal} rupees.`);
  };

  const handleClearTotal = () => {
    triggerHaptic('selection');
    clearSessionTotal();
    setErrorMsg(null);
    speak('Session total cleared. Total is 0 rupees.');
  };

  return (
    <Layout
      title="Count Currency"
      showBack
      onCaptureRequested={() => void scannerRef.current?.capture()}
    >
      <div className="space-y-4">
        {/* Visible Back button to return home */}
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

        {/* Running Session Total Summary */}
        <section
          aria-label={`Session Total: ${sessionTotal} rupees across ${sessionNotes.length} notes`}
          className="rounded-2xl bg-[#0f2347] border border-purple-400/40 p-4 space-y-3"
        >
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-purple-200">
              <Calculator className="w-4 h-4 text-purple-300" aria-hidden="true" />
              Running Session Total
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-500/20 text-purple-200 border border-purple-400/30">
              {sessionNotes.length} {sessionNotes.length === 1 ? 'Note' : 'Notes'}
            </span>
          </div>

          <div className="flex items-baseline justify-between bg-black/25 rounded-xl px-4 py-3 border border-white/10">
            <span className="text-sm font-semibold text-gray-300">Total</span>
            <span className="text-4xl font-black text-teal-300" aria-live="polite">
              ₹{sessionTotal}
            </span>
          </div>

          {sessionNotes.length > 0 && (
            <ul
              className="space-y-1.5 max-h-36 overflow-y-auto pr-1"
              aria-label="Notes added in this session"
            >
              {sessionNotes.map((note, idx) => (
                <li
                  key={note.id}
                  className="flex items-center justify-between rounded-xl bg-black/20 border border-white/10 px-3 py-1.5 text-sm"
                >
                  <span className="text-gray-300 font-semibold">
                    #{idx + 1} {note.denomination}
                  </span>
                  <span className="font-bold text-teal-300">+₹{note.value}</span>
                </li>
              ))}
            </ul>
          )}

          <div className="grid grid-cols-2 gap-2">
            <Button
              variant="secondary"
              size="md"
              onClick={handleRepeatTotal}
              iconLeft={<Volume2 className="w-4 h-4 text-cyan-300" aria-hidden="true" />}
              aria-label="Repeat Total"
              className="min-h-[48px]"
            >
              Repeat Total
            </Button>
            <Button
              variant="secondary"
              size="md"
              onClick={handleClearTotal}
              disabled={sessionNotes.length === 0}
              iconLeft={<Trash2 className="w-4 h-4 text-amber-300" aria-hidden="true" />}
              aria-label="Clear Total"
              className="min-h-[48px]"
            >
              Clear Total
            </Button>
          </div>
        </section>

        {errorMsg && (
          <div
            role="alert"
            aria-live="assertive"
            className="flex items-center gap-2.5 p-3.5 rounded-2xl bg-amber-500/15 border border-amber-400/40 text-amber-200 text-sm"
          >
            <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0" aria-hidden="true" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Reusable Webcam Capture + Upload */}
        <WebcamScanner
          ref={scannerRef}
          onCapture={(blob, dataUrl) => processNoteBlob(blob, dataUrl)}
          onUploadFile={(file, dataUrl) => processNoteBlob(file, dataUrl)}
          captureLabel="Capture"
          uploadLabel="Upload Note Photo"
          guideText="SCAN NOTE TO ADD TO TOTAL"
          isBusy={isBusy}
        />
      </div>
    </Layout>
  );
}
