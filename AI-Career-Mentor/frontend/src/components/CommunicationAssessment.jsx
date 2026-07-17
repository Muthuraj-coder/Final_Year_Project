import { useEffect, useMemo, useRef, useState } from 'react';
import axios from '../api';

const DEFAULT_PASSAGE = `Communication is the ability to convey information clearly and effectively. In a professional setting, strong communication helps teams collaborate, reduces misunderstandings, and improves decision-making. The best communicators listen actively, speak with confidence, and adapt their message for the audience.`;
const MAX_DURATION = 60;
const AUDIO_MIME_TYPE = 'audio/webm';

function CommunicationAssessment({ onResult }) {
  const [passage] = useState(DEFAULT_PASSAGE);
  const [status, setStatus] = useState('ready');
  const [secondsLeft, setSecondsLeft] = useState(MAX_DURATION);
  const [error, setError] = useState('');
  const [processing, setProcessing] = useState(false);
  const [waveformBars, setWaveformBars] = useState(Array.from({ length: 8 }, () => 20));
  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const audioChunksRef = useRef([]);
  const timerRef = useRef(null);
  const animationFrameRef = useRef(null);

  const timerLabel = useMemo(() => {
    const minutes = Math.floor(secondsLeft / 60);
    const seconds = secondsLeft % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  }, [secondsLeft]);

  useEffect(() => {
    if (status !== 'recording') {
      return undefined;
    }

    timerRef.current = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          stopRecording();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    const animateWaveform = () => {
      setWaveformBars(Array.from({ length: 8 }, () => 20 + Math.random() * 70));
      animationFrameRef.current = window.setTimeout(animateWaveform, 220);
    };

    animateWaveform();

    return () => {
      clearInterval(timerRef.current);
      window.clearTimeout(animationFrameRef.current);
    };
  }, [status]);

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      clearInterval(timerRef.current);
      window.clearTimeout(animationFrameRef.current);
    };
  }, []);

  async function handleStart() {
    setError('');

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setError('Microphone access is not supported by this browser.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      audioChunksRef.current = [];

      const recorder = new MediaRecorder(stream, { mimeType: AUDIO_MIME_TYPE });
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = async () => {
        const blob = new Blob(audioChunksRef.current, { type: AUDIO_MIME_TYPE });
        await uploadRecording(blob);
        stream.getTracks().forEach((track) => track.stop());
      };

      recorder.start();
      setStatus('recording');
      setProcessing(false);
      setSecondsLeft(MAX_DURATION);
    } catch (err) {
      console.error(err);
      setError('Microphone permission was denied or unavailable.');
    }
  }

  async function stopRecording() {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setStatus('processing');
    setProcessing(true);
    clearInterval(timerRef.current);
  }

  async function uploadRecording(recording) {
    try {
      const elapsed = Math.max(1, MAX_DURATION - secondsLeft);
      const formData = new FormData();
      formData.append('audio', recording, 'assessment.webm');
      formData.append('passage', passage);
      formData.append('durationSeconds', String(elapsed));

      const response = await axios.post('/api/communication/assess', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (response.data.success) {
        onResult(response.data.result);
        setStatus('finished');
      } else {
        setError(response.data.message || 'Unable to process recording.');
        setStatus('ready');
      }
    } catch (err) {
      console.error(err);
      setError(err?.response?.data?.message || 'Server request failed.');
      setStatus('ready');
    } finally {
      setProcessing(false);
    }
  }

  function handleStopClick() {
    if (status === 'recording') {
      stopRecording();
    }
  }

  return (
    <section className="rounded-3xl border border-slate-700 bg-slate-900/80 p-8 shadow-xl shadow-slate-950/40">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-cyan-300">Communication Assessment</h2>
          <p className="mt-3 max-w-2xl text-slate-300">
            Record yourself reading the passage aloud. The assessment evaluates accuracy, pronunciation, fluency,
            confidence, speaking speed, filler words, and pause quality.
          </p>
        </div>
        <div className="rounded-3xl border border-slate-700 bg-slate-950/90 px-5 py-4 text-center text-slate-100 shadow-inner shadow-slate-950/20">
          <div className="text-xs uppercase tracking-[0.3em] text-slate-500">Remaining</div>
          <div className="mt-2 text-4xl font-semibold text-cyan-300">{timerLabel}</div>
        </div>
      </div>

      <div className="mt-6 rounded-3xl border border-slate-700 bg-slate-950/90 p-6 text-slate-200">
        <h3 className="text-lg font-semibold text-slate-100">Passage</h3>
        <p className="mt-4 leading-8 text-slate-300">{passage}</p>
      </div>

      <div className="mt-8 grid gap-6 sm:grid-cols-[1.3fr_0.7fr]">
        <div className="rounded-3xl border border-slate-700 bg-slate-950/90 p-6 text-slate-200 shadow-inner shadow-slate-950/20">
          <div className="flex items-center gap-4">
            <div
              className={`flex h-20 w-20 items-center justify-center rounded-full border-4 ${
                status === 'recording' ? 'border-rose-400 bg-rose-500/20 animate-pulse' : 'border-cyan-400 bg-cyan-500/10'
              }`}
            >
              <button
                type="button"
                onClick={status === 'recording' ? handleStopClick : handleStart}
                disabled={processing}
                className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-950 text-cyan-300 transition hover:bg-slate-900 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span className="text-4xl">{status === 'recording' ? '■' : '🎤'}</span>
              </button>
            </div>
            <div>
              <div className="text-sm uppercase tracking-[0.24em] text-slate-500">Status</div>
              <div className="mt-2 text-2xl font-semibold text-slate-100 capitalize">{status}</div>
              <div className="mt-1 text-sm text-slate-400">{status === 'recording' ? 'Recording live audio' : status === 'processing' ? 'Analyzing your speech' : 'Ready to record'}</div>
            </div>
          </div>

          {error && <p className="mt-6 text-sm text-rose-400">{error}</p>}

          <div className="mt-6 rounded-3xl bg-slate-900/70 p-4 text-sm text-slate-300">
            <div className="font-semibold text-slate-100">Voice assessment flow</div>
            <ul className="mt-3 space-y-2 list-disc pl-5">
              <li>Grant microphone access</li>
              <li>Read the passage aloud for up to 60 seconds</li>
              <li>Stop automatically or manually</li>
              <li>Receive a professional communication report</li>
            </ul>
          </div>

          {processing && (
            <div className="mt-6 rounded-3xl bg-cyan-500/10 p-4 text-sm text-cyan-200">
              <div className="font-semibold text-cyan-100">Processing recording</div>
              <p className="mt-2">Please wait while we transcribe and analyze your voice sample.</p>
            </div>
          )}

          {status === 'finished' && (
            <button
              type="button"
              onClick={() => {
                setStatus('ready');
                setSecondsLeft(MAX_DURATION);
                setError('');
              }}
              className="mt-6 inline-flex items-center justify-center rounded-3xl bg-slate-800 px-5 py-3 text-sm font-semibold text-slate-100 transition hover:bg-slate-700"
            >
              Record Again
            </button>
          )}
        </div>

        <div className="rounded-3xl border border-slate-700 bg-slate-950/90 p-6 text-slate-200 shadow-inner shadow-slate-950/20">
          <div className="space-y-4">
            <div className="rounded-3xl bg-slate-800/80 p-4">
              <div className="text-sm uppercase tracking-[0.24em] text-slate-500">Recording signal</div>
              <div className="mt-4 flex h-24 items-center justify-center gap-2 overflow-hidden rounded-3xl bg-slate-950/90">
                {waveformBars.map((height, index) => (
                  <div
                    key={index}
                    className={`w-3 rounded-full bg-cyan-400 transition-all duration-200 ${status === 'recording' ? 'opacity-100' : 'opacity-40'}`}
                    style={{ height: `${Math.max(18, height)}%` }}
                  />
                ))}
              </div>
            </div>

            <div className="rounded-3xl bg-slate-800/80 p-4 text-sm text-slate-300">
              <div className="font-semibold text-slate-100">Tip</div>
              <p className="mt-2 leading-6">
                Keep your voice steady, pronounce each word clearly, and avoid filler words while reading.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default CommunicationAssessment;
