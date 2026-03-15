import { useState, useEffect, useCallback, useRef } from 'react';
import { SessionManager, type SessionEvent } from '@private-jarvis/assistant-core';
import type { VoiceSessionState, ActivationSource, ActionPlan } from '@private-jarvis/contracts';

interface UseVoiceSessionOptions {
  onTranscript?: (text: string) => void;
  onFinalTranscript?: (text: string) => void;
  onStateChange?: (state: VoiceSessionState) => void;
}

export const useVoiceSession = (options: UseVoiceSessionOptions = {}) => {
  const [state, setState] = useState<VoiceSessionState>('idle');
  const [transcript, setTranscript] = useState('');
  const [partialTranscript, setPartialTranscript] = useState('');
  const sessionManagerRef = useRef(new SessionManager());

  useEffect(() => {
    const unsub = sessionManagerRef.current.onStateChange((newState: VoiceSessionState, event?: SessionEvent) => {
      setState(newState);
      options.onStateChange?.(newState);

      if (event?.type === 'transcript_final') {
        setTranscript(event.data.text);
        options.onFinalTranscript?.(event.data.text);
      }
      if (event?.type === 'transcript_partial') {
        setPartialTranscript(event.data.text);
        options.onTranscript?.(event.data.text);
      }
    });

    return unsub;
  }, []);

  const startSession = useCallback(async (source: ActivationSource = 'push-to-talk') => {
    await sessionManagerRef.current.startSession(source);
  }, []);

  const endSession = useCallback(async () => {
    await sessionManagerRef.current.endSession();
    setTranscript('');
    setPartialTranscript('');
  }, []);

  const interrupt = useCallback(async () => {
    await sessionManagerRef.current.interrupt();
  }, []);

  const retry = useCallback(async () => {
    await sessionManagerRef.current.retry();
  }, []);

  const setPartialTranscriptText = useCallback((text: string) => {
    sessionManagerRef.current.setPartialTranscript(text);
    setPartialTranscript(text);
  }, []);

  const setFinalTranscriptText = useCallback((text: string) => {
    sessionManagerRef.current.setFinalTranscript(text);
    setTranscript(text);
    setPartialTranscript('');
  }, []);

  const startThinking = useCallback(async () => {
    await sessionManagerRef.current.startThinking();
  }, []);

  const startSpeaking = useCallback(async () => {
    await sessionManagerRef.current.startSpeaking();
  }, []);

  const requestConfirmation = useCallback(async (action: ActionPlan) => {
    await sessionManagerRef.current.requestConfirmation(action);
  }, []);

  const startExecuting = useCallback(async () => {
    await sessionManagerRef.current.startExecuting();
  }, []);

  const fail = useCallback(async (error: string) => {
    await sessionManagerRef.current.fail(error);
  }, []);

  return {
    state,
    transcript,
    partialTranscript,
    startSession,
    endSession,
    interrupt,
    retry,
    setPartialTranscriptText,
    setFinalTranscriptText,
    startThinking,
    startSpeaking,
    requestConfirmation,
    startExecuting,
    fail,
    canInterrupt: sessionManagerRef.current.canInterrupt(),
    canRetry: sessionManagerRef.current.canRetry(),
  };
};
