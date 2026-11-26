import { useState, useRef, useEffect, useCallback } from 'react';
import { transcribeVoiceAudio } from '../services/api';

/**
 * Reliable Cross-Browser Voice Recorder Hook
 * Uses real Microphone Audio Capture (MediaRecorder + Web Audio AnalyserNode)
 * and transcribes via Groq Whisper (whisper-large-v3-turbo), bypassing broken
 * browser-specific SpeechRecognition network dependencies.
 */
export function useVoiceRecorder({ onTranscript, onError, autoSilenceStop = true, apiKey = null }) {
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0); // 0 - 100
  const [voiceError, setVoiceError] = useState('');

  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const audioCtxRef = useRef(null);
  const animFrameRef = useRef(null);
  const chunksRef = useRef([]);
  const onTranscriptRef = useRef(onTranscript);
  const onErrorRef = useRef(onError);

  useEffect(() => {
    onTranscriptRef.current = onTranscript;
    onErrorRef.current = onError;
  }, [onTranscript, onError]);

  const cleanupAudio = useCallback(() => {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setAudioLevel(0);
  }, []);

  useEffect(() => {
    return () => {
      try {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
          mediaRecorderRef.current.stop();
        }
      } catch {}
      cleanupAudio();
    };
  }, [cleanupAudio]);

  const stopRecording = useCallback(() => {
    try {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
    } catch {}
    setIsRecording(false);
  }, []);

  const startRecording = useCallback(async () => {
    setVoiceError('');
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      const msg = 'Microphone access requires HTTPS or localhost in a modern browser.';
      setVoiceError(msg);
      if (onErrorRef.current) onErrorRef.current(msg);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        }
      });
      streamRef.current = stream;

      // Setup Web Audio API Analyser for real-time audio meter & silence auto-stop
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const audioCtx = new AudioCtx();
      audioCtxRef.current = audioCtx;
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);

      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      let hasDetectedSpeech = false;
      let silenceStartedAt = null;
      const recordStartedAt = Date.now();

      const updateLevel = () => {
        analyser.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < bufferLength; i++) {
          sum += dataArray[i];
        }
        const avg = sum / bufferLength;
        const normalized = Math.min(100, Math.round((avg / 75) * 100));
        setAudioLevel(normalized);

        // Smart Voice Activity Detection (VAD) for hands-free auto-stop
        if (autoSilenceStop) {
          const elapsed = Date.now() - recordStartedAt;
          if (normalized > 10) {
            hasDetectedSpeech = true;
            silenceStartedAt = null;
          } else if (hasDetectedSpeech && elapsed > 1200) {
            if (!silenceStartedAt) {
              silenceStartedAt = Date.now();
            } else if (Date.now() - silenceStartedAt > 1700) {
              // Auto stop 1.7s after user finishes speaking
              stopRecording();
              return;
            }
          }
        }

        animFrameRef.current = requestAnimationFrame(updateLevel);
      };

      const mimeOptions = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus', 'audio/mp4'];
      const chosenMime = mimeOptions.find((m) => window.MediaRecorder?.isTypeSupported(m)) || '';
      const recorder = chosenMime ? new MediaRecorder(stream, { mimeType: chosenMime }) : new MediaRecorder(stream);

      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      recorder.onstop = async () => {
        cleanupAudio();
        const blob = new Blob(chunksRef.current, { type: chosenMime || 'audio/webm' });
        chunksRef.current = [];

        if (blob.size < 400) {
          setVoiceError('No audio captured. Please speak closer to your microphone.');
          return;
        }

        setIsTranscribing(true);
        try {
          const res = await transcribeVoiceAudio(blob, apiKey);
          if (res.text && res.text.trim()) {
            if (onTranscriptRef.current) onTranscriptRef.current(res.text.trim(), res);
          } else {
            const emptyMsg = 'Could not hear speech clearly. Please speak again or type below.';
            setVoiceError(emptyMsg);
            if (onErrorRef.current) onErrorRef.current(emptyMsg);
          }
        } catch (err) {
          const errMsg = err.message || 'Transcription failed';
          setVoiceError(errMsg);
          if (onErrorRef.current) onErrorRef.current(errMsg);
        } finally {
          setIsTranscribing(false);
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start(250);
      setIsRecording(true);
      animFrameRef.current = requestAnimationFrame(updateLevel);
    } catch (err) {
      cleanupAudio();
      let friendly = 'Microphone permission denied or no microphone detected.';
      if (err.name === 'NotAllowedError') {
        friendly = 'Microphone access blocked. Please allow mic permission in your browser address bar.';
      } else if (err.name === 'NotFoundError') {
        friendly = 'No microphone hardware detected on this device.';
      }
      setVoiceError(friendly);
      if (onErrorRef.current) onErrorRef.current(friendly);
      setIsRecording(false);
    }
  }, [apiKey, autoSilenceStop, cleanupAudio, stopRecording]);

  const toggleRecording = useCallback(() => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  }, [isRecording, startRecording, stopRecording]);

  return {
    isRecording,
    isTranscribing,
    audioLevel,
    voiceError,
    setVoiceError,
    startRecording,
    stopRecording,
    toggleRecording
  };
}
