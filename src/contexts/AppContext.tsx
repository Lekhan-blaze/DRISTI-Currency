import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef, type ReactNode } from 'react';
import { DENOMINATION_VALUES, type RecognitionResult, type SessionNote } from '../types';
import { recognitionService } from '../services/recognitionService';

const ONBOARDING_KEY = 'drishti_onboarding_completed';

type RecognitionMode = 'demo' | 'real';

export interface SessionScanAddition {
  scanId: string;
  added: number;
  total: number;
}

interface AppContextValue {
  recognitionMode: RecognitionMode;
  setRecognitionMode: (mode: RecognitionMode) => void;
  currentResult: RecognitionResult | null;
  setCurrentResult: (result: RecognitionResult | null) => void;
  isModelAvailable: boolean;
  refreshModelAvailability: (force?: boolean) => Promise<boolean>;
  capturedImage: string | null;
  setCapturedImage: (image: string | null) => void;
  isProcessing: boolean;
  setIsProcessing: (processing: boolean) => void;
  hasCompletedOnboarding: boolean;
  completeOnboarding: () => void;
  sessionTotal: number;
  sessionNotes: SessionNote[];
  lastSessionAddition: SessionScanAddition | null;
  addScanToSession: (result: RecognitionResult) => SessionScanAddition | null;
  clearLastSessionAddition: () => void;
  clearSessionTotal: () => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

interface AppProviderProps {
  children: ReactNode;
}

export const AppProvider: React.FC<AppProviderProps> = ({ children }) => {
  const [recognitionMode, setRecognitionModeState] = useState<RecognitionMode>('demo');
  const [userOverrodeMode, setUserOverrodeMode] = useState(false);
  const [currentResult, setCurrentResult] = useState<RecognitionResult | null>(null);
  const [isModelAvailable, setIsModelAvailable] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [sessionNotes, setSessionNotes] = useState<SessionNote[]>([]);
  const sessionNotesRef = useRef<SessionNote[]>([]);
  const [lastSessionAddition, setLastSessionAddition] = useState<SessionScanAddition | null>(null);
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(() => {
    try {
      return localStorage.getItem(ONBOARDING_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const sessionTotal = useMemo(
    () => sessionNotes.reduce((sum, note) => sum + note.value, 0),
    [sessionNotes],
  );

  const setRecognitionMode = useCallback((mode: RecognitionMode) => {
    setUserOverrodeMode(true);
    setRecognitionModeState(mode);
  }, []);

  const refreshModelAvailability = useCallback(
    async (force = false): Promise<boolean> => {
      try {
        const available = await recognitionService.isModelAvailable(force);
        setIsModelAvailable(available);
        if (available && !userOverrodeMode) {
          setRecognitionModeState('real');
        }
        return available;
      } catch {
        setIsModelAvailable(false);
        return false;
      }
    },
    [userOverrodeMode]
  );

  // Check model availability on mount; auto-enable Real AI mode when backend is ready
  useEffect(() => {
    void refreshModelAvailability();
  }, [refreshModelAvailability]);

  const completeOnboarding = useCallback(() => {
    setHasCompletedOnboarding(true);
    try {
      localStorage.setItem(ONBOARDING_KEY, 'true');
    } catch {
      // Storage unavailable – state still updated in memory
    }
  }, []);

  const addScanToSession = useCallback((result: RecognitionResult): SessionScanAddition | null => {
    if (!result) return null;
    if (result.status === 'uncertain') return null;
    if (String(result.denomination).toLowerCase() === 'uncertain') return null;
    if (!result.isDemo && result.confidence !== undefined && result.confidence < 0.5) {
      return null;
    }

    const value = DENOMINATION_VALUES[result.denomination];
    if (!value || value <= 0) return null;

    // Prevent duplicate addition for the same scan result ID (e.g. StrictMode double-invoke)
    if (sessionNotesRef.current.some((note) => note.id === result.id)) {
      const existingTotal = sessionNotesRef.current.reduce((sum, note) => sum + note.value, 0);
      return { scanId: result.id, added: value, total: existingTotal };
    }

    const newNote: SessionNote = {
      id: result.id,
      denomination: result.denomination,
      value,
      timestamp: result.timestamp,
      isDemo: result.isDemo,
    };

    const updatedNotes = [...sessionNotesRef.current, newNote];
    sessionNotesRef.current = updatedNotes;
    setSessionNotes(updatedNotes);

    const newTotal = updatedNotes.reduce((sum, note) => sum + note.value, 0);
    const addition: SessionScanAddition = {
      scanId: result.id,
      added: value,
      total: newTotal,
    };
    setLastSessionAddition(addition);
    return addition;
  }, []);

  const clearLastSessionAddition = useCallback(() => {
    setLastSessionAddition(null);
  }, []);

  const clearSessionTotal = useCallback(() => {
    sessionNotesRef.current = [];
    setSessionNotes([]);
    setLastSessionAddition(null);
  }, []);

  return (
    <AppContext.Provider
      value={{
        recognitionMode,
        setRecognitionMode,
        currentResult,
        setCurrentResult,
        isModelAvailable,
        refreshModelAvailability,
        capturedImage,
        setCapturedImage,
        isProcessing,
        setIsProcessing,
        hasCompletedOnboarding,
        completeOnboarding,
        sessionTotal,
        sessionNotes,
        lastSessionAddition,
        addScanToSession,
        clearLastSessionAddition,
        clearSessionTotal,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}

export { AppContext };
