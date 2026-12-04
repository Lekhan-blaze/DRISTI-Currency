import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Volume2 } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { useVoice } from '../contexts/VoiceContext';
import VoiceCommandBar from '../components/VoiceCommandBar';
import WebcamScanner, { type WebcamScannerHandle } from '../components/WebcamScanner';

export default function Scan() {
  const navigate = useNavigate();
  const { setCapturedImage } = useApp();
  const { speak, isAvailable, triggerHaptic } = useVoice();
  const scannerRef = useRef<WebcamScannerHandle | null>(null);
  const hasSpokenPageRef = useRef(false);

  // Speak page name when page opens
  useEffect(() => {
    if (!isAvailable || hasSpokenPageRef.current) return;
    hasSpokenPageRef.current = true;
    speak('Detect currency');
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

  const handleCapture = (_blob: Blob, dataUrl: string) => {
    setCapturedImage(dataUrl);
    speak('Captured banknote. Identifying currency.');
    navigate('/recognition');
  };

  const speakGuidance = () => {
    triggerHaptic('selection');
    speak(
      'Hold the currency note clearly in front of your camera, about 15 to 20 centimeters away, with good lighting. Tap Capture or say Capture.',
    );
  };

  return (
    <div className="min-h-screen bg-[#0a1633] text-white flex flex-col justify-between max-w-lg mx-auto p-4 select-none pb-28">
      {/* Top Header Bar */}
      <header className="flex items-center justify-between pb-3">
        <button
          type="button"
          onClick={() => navigate('/home')}
          className="px-3 py-2 rounded-2xl bg-white/10 hover:bg-white/20 active:scale-95 transition-all text-white min-w-[48px] min-h-[48px] flex items-center gap-1.5 font-bold text-sm focus:ring-2 focus:ring-cyan-400"
          aria-label="Back to home screen"
        >
          <ArrowLeft className="w-5 h-5" aria-hidden="true" />
          <span>Back</span>
        </button>

        <h1 className="font-extrabold text-lg text-cyan-300 tracking-wide uppercase">
          Detect Currency
        </h1>

        <button
          type="button"
          onClick={speakGuidance}
          aria-label="Hear positioning instructions"
          className="p-3 rounded-2xl bg-cyan-900/40 border border-cyan-500/40 hover:bg-cyan-800/50 active:scale-95 transition-all text-cyan-300 min-w-[48px] min-h-[48px] flex items-center justify-center focus:ring-2 focus:ring-cyan-400"
        >
          <Volume2 className="w-5 h-5" aria-hidden="true" />
        </button>
      </header>

      {/* Main Webcam Scanner */}
      <main className="flex-1 flex flex-col justify-center my-2">
        <WebcamScanner
          ref={scannerRef}
          onCapture={handleCapture}
          onUploadClick={() => navigate('/upload')}
          onDemoClick={() => navigate('/home')}
          captureLabel="Capture"
          uploadLabel="Upload Saved Photo"
          guideText="HOLD CURRENCY NOTE IN CAMERA VIEW"
        />
      </main>

      {/* Voice Command Bar */}
      <VoiceCommandBar onCaptureRequested={() => void scannerRef.current?.capture()} />
    </div>
  );
}
