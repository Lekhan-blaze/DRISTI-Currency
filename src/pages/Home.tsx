import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUp, ArrowDown, Eye } from 'lucide-react';
import Layout from '../components/Layout';
import { useVoice } from '../contexts/VoiceContext';
import { useApp } from '../contexts/AppContext';

const SWIPE_THRESHOLD_PX = 50;

export default function Home() {
  const navigate = useNavigate();
  const { speak, isAvailable, triggerHaptic } = useVoice();
  const { sessionTotal } = useApp();

  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);
  const didSwipeRef = useRef(false);
  const hasAnnouncedRef = useRef(false);

  useEffect(() => {
    if (!isAvailable || hasAnnouncedRef.current) return;
    hasAnnouncedRef.current = true;
    speak(
      'Drishti ready. Swipe left to count currency notes, right to detect text, up to detect currency notes, or down to detect objects.',
    );
  }, [isAvailable, speak]);

  const goCountCurrency = () => {
    triggerHaptic('selection');
    navigate('/count');
  };

  const goDetectText = () => {
    triggerHaptic('selection');
    navigate('/text-detection');
  };

  const goDetectCurrency = () => {
    triggerHaptic('selection');
    navigate('/scan');
  };

  const goDetectObject = () => {
    triggerHaptic('selection');
    navigate('/object-detection');
  };

  // Keyboard arrow shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return;
      }

      switch (e.key) {
        case 'ArrowLeft':
          e.preventDefault();
          goCountCurrency();
          break;
        case 'ArrowRight':
          e.preventDefault();
          goDetectText();
          break;
        case 'ArrowUp':
          e.preventDefault();
          goDetectCurrency();
          break;
        case 'ArrowDown':
          e.preventDefault();
          goDetectObject();
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  // Unified swipe/drag recognition across the screen (touch + mouse)
  const startDrag = (x: number, y: number) => {
    swipeStartRef.current = { x, y };
    didSwipeRef.current = false;
  };

  const finishDrag = (endX: number, endY: number) => {
    const start = swipeStartRef.current;
    swipeStartRef.current = null;
    if (!start) return;

    const dx = endX - start.x;
    const dy = endY - start.y;

    if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE_THRESHOLD_PX) {
      return;
    }

    didSwipeRef.current = true;
    window.setTimeout(() => {
      didSwipeRef.current = false;
    }, 150);

    if (Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) {
        goCountCurrency();
      } else {
        goDetectText();
      }
    } else if (dy < 0) {
      goDetectCurrency();
    } else {
      goDetectObject();
    }
  };

  const handleCardClick = (action: () => void) => {
    if (didSwipeRef.current) return;
    action();
  };

  return (
    <Layout title="DRISHTI">
      <div
        className="flex flex-col justify-between gap-4 min-h-[calc(100vh-13rem)] select-none"
        onTouchStart={(e) => {
          if (e.touches.length === 1) {
            startDrag(e.touches[0].clientX, e.touches[0].clientY);
          }
        }}
        onTouchEnd={(e) => {
          if (e.changedTouches.length === 1) {
            finishDrag(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
          }
        }}
        onMouseDown={(e) => {
          if (e.button === 0) {
            startDrag(e.clientX, e.clientY);
          }
        }}
        onMouseUp={(e) => {
          if (e.button === 0) {
            finishDrag(e.clientX, e.clientY);
          }
        }}
        aria-label="DRISHTI home screen. Swipe or use arrow keys to choose a mode."
      >
        {/* Top Title Banner */}
        <section
          aria-label="DRISHTI Title"
          className="rounded-2xl bg-[#0f2347]/80 border border-purple-400/30 px-4 py-3 flex items-center justify-between"
        >
          <div className="flex items-center gap-2.5">
            <Eye className="w-6 h-6 text-purple-300" aria-hidden="true" />
            <div>
              <h2 className="text-xl font-black tracking-wider text-white">DRISHTI</h2>
              <p className="text-xs text-purple-200">
                Swipe, tap a card, or press Arrow keys
              </p>
            </div>
          </div>
          {sessionTotal > 0 && (
            <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-purple-600/40 text-purple-100 border border-purple-400/40">
              Total: ₹{sessionTotal}
            </span>
          )}
        </section>

        {/* 2x2 Large Purple Swipe Cards */}
        <div
          className="grid grid-cols-2 gap-3.5 sm:gap-4 flex-1"
          role="navigation"
          aria-label="Primary accessibility modes"
        >
          {/* Top-Left: Swipe left to count Currency notes */}
          <button
            type="button"
            onClick={() => handleCardClick(goCountCurrency)}
            aria-label="Swipe left to count Currency notes"
            className="flex flex-col items-center justify-center gap-3 p-4 sm:p-5 rounded-3xl bg-gradient-to-br from-purple-700 via-purple-800 to-indigo-900 hover:from-purple-600 hover:to-indigo-800 active:scale-[0.97] border-2 border-purple-400/60 shadow-xl shadow-purple-950/50 text-center min-h-[160px] sm:min-h-[190px] transition-all focus-visible:ring-4 focus-visible:ring-cyan-300"
          >
            <div className="w-12 h-12 rounded-2xl bg-purple-950/60 border border-purple-300/40 flex items-center justify-center text-purple-100">
              <ArrowLeft className="w-7 h-7" aria-hidden="true" />
            </div>
            <span className="text-base sm:text-lg font-extrabold text-white leading-snug">
              Swipe left to count Currency notes
            </span>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-purple-200">
              Arrow Left
            </span>
          </button>

          {/* Top-Right: Swipe right to detect text */}
          <button
            type="button"
            onClick={() => handleCardClick(goDetectText)}
            aria-label="Swipe right to detect text"
            className="flex flex-col items-center justify-center gap-3 p-4 sm:p-5 rounded-3xl bg-gradient-to-br from-purple-700 via-purple-800 to-indigo-900 hover:from-purple-600 hover:to-indigo-800 active:scale-[0.97] border-2 border-purple-400/60 shadow-xl shadow-purple-950/50 text-center min-h-[160px] sm:min-h-[190px] transition-all focus-visible:ring-4 focus-visible:ring-cyan-300"
          >
            <div className="w-12 h-12 rounded-2xl bg-purple-950/60 border border-purple-300/40 flex items-center justify-center text-purple-100">
              <ArrowRight className="w-7 h-7" aria-hidden="true" />
            </div>
            <span className="text-base sm:text-lg font-extrabold text-white leading-snug">
              Swipe right to detect text
            </span>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-purple-200">
              Arrow Right
            </span>
          </button>

          {/* Bottom-Left: Swipe up to detect Currency notes */}
          <button
            type="button"
            onClick={() => handleCardClick(goDetectCurrency)}
            aria-label="Swipe up to detect Currency notes"
            className="flex flex-col items-center justify-center gap-3 p-4 sm:p-5 rounded-3xl bg-gradient-to-br from-purple-700 via-purple-800 to-indigo-900 hover:from-purple-600 hover:to-indigo-800 active:scale-[0.97] border-2 border-purple-400/60 shadow-xl shadow-purple-950/50 text-center min-h-[160px] sm:min-h-[190px] transition-all focus-visible:ring-4 focus-visible:ring-cyan-300"
          >
            <div className="w-12 h-12 rounded-2xl bg-purple-950/60 border border-purple-300/40 flex items-center justify-center text-purple-100">
              <ArrowUp className="w-7 h-7" aria-hidden="true" />
            </div>
            <span className="text-base sm:text-lg font-extrabold text-white leading-snug">
              Swipe up to detect Currency notes
            </span>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-purple-200">
              Arrow Up
            </span>
          </button>

          {/* Bottom-Right: Swipe down to detect object */}
          <button
            type="button"
            onClick={() => handleCardClick(goDetectObject)}
            aria-label="Swipe down to detect object"
            className="flex flex-col items-center justify-center gap-3 p-4 sm:p-5 rounded-3xl bg-gradient-to-br from-purple-700 via-purple-800 to-indigo-900 hover:from-purple-600 hover:to-indigo-800 active:scale-[0.97] border-2 border-purple-400/60 shadow-xl shadow-purple-950/50 text-center min-h-[160px] sm:min-h-[190px] transition-all focus-visible:ring-4 focus-visible:ring-cyan-300"
          >
            <div className="w-12 h-12 rounded-2xl bg-purple-950/60 border border-purple-300/40 flex items-center justify-center text-purple-100">
              <ArrowDown className="w-7 h-7" aria-hidden="true" />
            </div>
            <span className="text-base sm:text-lg font-extrabold text-white leading-snug">
              Swipe down to detect object
            </span>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-purple-200">
              Arrow Down
            </span>
          </button>
        </div>
      </div>
    </Layout>
  );
}
