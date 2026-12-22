import React, { useEffect, useRef, useState } from 'react';
import {
  Mic,
  MicOff,
  Send,
  Volume2,
  Square,
  Globe,
  ExternalLink,
  Loader2,
  Play,
} from 'lucide-react';
import { ANAMOL_PROFILE, PromptItem, VaultLink } from '../data/anamolData';
import { soundEngine, speakTextWithGemini } from '../lib/audioEngine';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  sources?: Array<{ url: string; title?: string }>;
}

interface VoiceStudioProps {
  vaultLinks: VaultLink[];
  prompts: PromptItem[];
  voice: string;
  onVoiceChange: (v: string) => void;
  language: string;
  onLanguageChange: (l: string) => void;
  onReplayWelcome: () => void;
  onNotify: (msg: string) => void;
  externalPrompt?: string | null;
  onClearExternalPrompt?: () => void;
}

const VOICE_OPTIONS = ['Kore', 'Aoede', 'Puck', 'Charon', 'Fenrir', 'Zephyr'];

const QUICK_QUESTIONS = [
  'अनमोल कुमार यादव कौन हैं?',
  'अनमोल के प्रोजेक्ट्स और उनके स्टेटस बताओ',
  'Tell me Anmol’s tech stack and security focus',
  'अनमोल से कैसे संपर्क करें?',
];

export const VoiceStudio: React.FC<VoiceStudioProps> = ({
  vaultLinks,
  prompts,
  voice,
  onVoiceChange,
  language,
  onLanguageChange,
  onReplayWelcome,
  onNotify,
  externalPrompt,
  onClearExternalPrompt,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: ANAMOL_PROFILE.hindiWelcome,
    },
  ]);
  const [input, setInput] = useState('');
  const [useSearch, setUseSearch] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [bars, setBars] = useState<number[]>(Array.from({ length: 18 }, () => 0.14));
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const unsub = soundEngine.subscribe((s) => setIsSpeaking(s.isSpeaking));
    const timer = window.setInterval(() => {
      setBars(soundEngine.getFrequencyBars(18));
    }, 90);
    return () => {
      unsub();
      window.clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages, isLoading]);

  useEffect(() => {
    if (externalPrompt && externalPrompt.trim()) {
      void askQuestion(externalPrompt);
      onClearExternalPrompt?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalPrompt]);

  const askQuestion = async (rawText: string) => {
    const q = rawText.trim();
    if (!q || isLoading) return;
    setErrorMsg(null);
    setInput('');

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: q,
    };
    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    try {
      const extraContext = [
        `Saved Links (${vaultLinks.length}): ${vaultLinks.slice(0, 12).map((l) => `${l.title}: ${l.url}`).join(', ')}`,
        `Saved Prompts (${prompts.length}): ${prompts.slice(0, 5).map((p) => p.title).join(', ')}`,
      ].join('\n');

      const res = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: q,
          history: messages.slice(-6).map((m) => ({ role: m.role, text: m.text })),
          useSearch,
          extraContext,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not reach the voice assistant.');
      }

      const replyMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: data.answer,
        sources: data.sources,
      };
      setMessages((prev) => [...prev, replyMsg]);

      if (autoSpeak && data.answer) {
        const isDevanagari = /[\u0900-\u097F]/.test(data.answer);
        await speakTextWithGemini(data.answer, {
          voice,
          language: isDevanagari ? 'hi-IN' : language,
        });
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Something went wrong.';
      setErrorMsg(message);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleRecording = async () => {
    if (isRecording) {
      mediaRecorderRef.current?.stop();
      setIsRecording(false);
      return;
    }
    setErrorMsg(null);

    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      // Fallback to Web Speech API
      const SpeechRec =
        (window as unknown as { SpeechRecognition?: new () => unknown; webkitSpeechRecognition?: new () => unknown })
          .SpeechRecognition ||
        (window as unknown as { webkitSpeechRecognition?: new () => unknown }).webkitSpeechRecognition;

      if (!SpeechRec) {
        setErrorMsg('Microphone recording is not supported in this browser.');
        return;
      }
      const recognition = new SpeechRec() as {
        lang: string;
        interimResults: boolean;
        onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
      };
      recognition.lang = language;
      recognition.interimResults = false;
      setIsRecording(true);
      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript || '';
        setIsRecording(false);
        if (transcript) {
          void askQuestion(transcript);
        }
      };
      recognition.onerror = () => {
        setIsRecording(false);
        setErrorMsg('Could not capture voice input. Please try typing your question.');
      };
      recognition.onend = () => setIsRecording(false);
      recognition.start();
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        if (blob.size < 300) return;
        setIsTranscribing(true);
        try {
          const reader = new FileReader();
          const base64 = await new Promise<string>((resolve, reject) => {
            reader.onloadend = () => {
              const res = String(reader.result || '');
              resolve(res.split(',')[1] || '');
            };
            reader.onerror = () => reject(new Error('Failed to read recorded audio.'));
            reader.readAsDataURL(blob);
          });
          const res = await fetch('/api/transcribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ audioBase64: base64, mimeType: blob.type || 'audio/webm' }),
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || 'Voice transcription failed.');
          if (data.transcript) {
            onNotify('Voice captured');
            await askQuestion(data.transcript);
          } else {
            setErrorMsg('No clear speech detected. Please speak again.');
          }
        } catch (err: unknown) {
          setErrorMsg(err instanceof Error ? err.message : 'Transcription error.');
        } finally {
          setIsTranscribing(false);
        }
      };

      recorder.start();
      setIsRecording(true);
    } catch {
      setErrorMsg('Microphone permission denied. Enable mic access or type your question.');
    }
  };

  return (
    <div className="rounded-2xl border border-white/12 bg-[#0E0F12]/90 p-5 sm:p-7">
      {/* Voice Studio Top Row */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div className="flex items-center gap-4">
          <div className="flex h-10 items-end gap-0.5 rounded-lg border border-white/10 bg-[#16181C] px-2.5 py-2" aria-hidden="true">
            {bars.map((val, idx) => (
              <span
                key={idx}
                className="w-1 rounded-full transition-all duration-100"
                style={{
                  height: `${Math.max(4, Math.round(val * 24))}px`,
                  background: isSpeaking
                    ? 'linear-gradient(to top, #9CA3AF, #FFFFFF)'
                    : 'rgba(166, 174, 186, 0.42)',
                }}
              />
            ))}
          </div>
          <div>
            <h3 className="font-display text-lg font-semibold text-[#F5F7FA]">
              Hindi &amp; English Voice Assistant
            </h3>
            <p className="text-xs text-[#9EA7B3]">
              Listen to answers aloud — microphone is optional and opens only when you press the mic button.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-skip-auto-welcome
            onClick={onReplayWelcome}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-white/18 bg-[#16181C] px-3 py-1.5 text-xs font-medium text-[#F5F7FA] transition-colors hover:border-white/45 whitespace-nowrap shrink-0"
          >
            <Play className="h-3.5 w-3.5 text-[#D4DAE3]" />
            Welcome
          </button>

          {isSpeaking && (
            <button
              type="button"
              onClick={() => soundEngine.stopSpeech()}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-white/45 bg-white/10 px-3 py-1.5 text-xs font-medium text-[#F5F7FA] whitespace-nowrap shrink-0"
            >
              <Square className="h-3 w-3 fill-current" />
              Stop Voice
            </button>
          )}
        </div>
      </div>

      {/* Voice Settings Strip */}
      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#9EA7B3]">
        <label className="inline-flex items-center gap-2">
          <span>Voice</span>
          <select
            value={voice}
            onChange={(e) => onVoiceChange(e.target.value)}
            className="rounded-md border border-white/12 bg-[#16181C] px-2.5 py-1 text-xs text-[#F5F7FA]"
          >
            {VOICE_OPTIONS.map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>
        </label>

        <label className="inline-flex items-center gap-2">
          <span>Language</span>
          <select
            value={language}
            onChange={(e) => onLanguageChange(e.target.value)}
            className="rounded-md border border-white/12 bg-[#16181C] px-2.5 py-1 text-xs text-[#F5F7FA]"
          >
            <option value="hi-IN">Hindi (hi-IN)</option>
            <option value="en-US">English (en-US)</option>
          </select>
        </label>

        <button
          type="button"
          onClick={() => setAutoSpeak((prev) => !prev)}
          aria-pressed={autoSpeak}
          className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 transition-colors whitespace-nowrap shrink-0 ${
            autoSpeak
              ? 'border-white/35 bg-white/12 text-[#F5F7FA]'
              : 'border-white/12 text-[#9EA7B3] hover:text-[#F5F7FA]'
          }`}
        >
          <Volume2 className="h-3.5 w-3.5" />
          Auto-Speak: {autoSpeak ? 'On' : 'Off'}
        </button>

        <button
          type="button"
          onClick={() => setUseSearch((prev) => !prev)}
          aria-pressed={useSearch}
          className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 transition-colors whitespace-nowrap shrink-0 ${
            useSearch
              ? 'border-white/35 bg-white/12 text-[#F5F7FA]'
              : 'border-white/12 text-[#9EA7B3] hover:text-[#F5F7FA]'
          }`}
        >
          <Globe className="h-3.5 w-3.5" />
          Web Search: {useSearch ? 'On' : 'Off'}
        </button>
      </div>

      {/* Transcript Stream */}
      <div
        className="mt-4 max-h-[300px] space-y-3 overflow-y-auto rounded-xl border border-white/10 bg-[#060607]/85 p-4"
        aria-live="polite"
      >
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[88%] rounded-xl px-4 py-2.5 text-sm leading-relaxed ${
                m.role === 'user'
                  ? 'bg-[#F5F7FA] text-[#060607] font-medium'
                  : 'border border-white/12 bg-[#121418] text-[#E8ECF2]'
              }`}
            >
              <p className="whitespace-pre-wrap">{m.text}</p>
              {m.sources && m.sources.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-3 border-t border-white/12 pt-2 text-xs">
                  {m.sources.map((s) => (
                    <a
                      key={s.url}
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#D4DAE3] hover:text-white hover:underline"
                    >
                      {s.title || new URL(s.url).hostname}
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  ))}
                </div>
              )}
              {m.role === 'assistant' && (
                <button
                  type="button"
                  onClick={() => {
                    const isDevanagari = /[\u0900-\u097F]/.test(m.text);
                    void speakTextWithGemini(m.text, {
                      voice,
                      language: isDevanagari ? 'hi-IN' : language,
                    });
                  }}
                  className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-[#9EA7B3] transition-colors hover:text-[#F5F7FA]"
                >
                  <Volume2 className="h-3 w-3" />
                  Listen aloud
                </button>
              )}
            </div>
          </div>
        ))}

        {(isLoading || isTranscribing) && (
          <div className="flex items-center gap-2 text-xs text-[#A6AEBA]">
            <Loader2 className="h-4 w-4 animate-spin text-[#F5F7FA]" />
            <span>{isTranscribing ? 'Transcribing your voice...' : 'Preparing spoken reply...'}</span>
          </div>
        )}
        <div ref={scrollEndRef} />
      </div>

      {errorMsg && (
        <p className="mt-3 rounded-lg border border-white/25 bg-white/8 px-3 py-2 text-xs text-[#F5F7FA]" role="alert">
          {errorMsg}
        </p>
      )}

      {/* Quick Prompts */}
      <div className="mt-4 flex flex-wrap gap-2">
        {QUICK_QUESTIONS.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => void askQuestion(q)}
            disabled={isLoading}
            className="rounded-lg border border-white/10 bg-[#16181C]/75 px-3 py-1.5 text-xs text-[#A6AEBA] transition-colors hover:border-white/35 hover:text-[#F5F7FA]"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Input Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void askQuestion(input);
        }}
        className="mt-4 flex items-center gap-2"
      >
        <button
          type="button"
          onClick={() => void toggleRecording()}
          aria-label={isRecording ? 'Stop recording voice question' : 'Speak a voice question'}
          className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition-colors ${
            isRecording
              ? 'border-white bg-white text-[#060607]'
              : 'border-white/14 bg-[#16181C] text-[#F5F7FA] hover:border-white/40'
          }`}
        >
          {isRecording ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
        </button>

        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="बोलकर या लिखकर कुछ भी पूछें — Ask anything in Hindi or English..."
          className="h-11 flex-1 rounded-xl border border-white/12 bg-[#060607] px-4 text-sm text-[#F5F7FA] placeholder:text-[#767F8D]"
          aria-label="Ask the voice assistant a question"
        />

        <button
          type="submit"
          disabled={isLoading || !input.trim()}
          aria-label="Send question"
          className="inline-flex h-11 shrink-0 items-center gap-2 rounded-xl bg-[#F5F7FA] px-5 text-sm font-semibold text-[#060607] transition-colors hover:bg-white disabled:opacity-40"
        >
          <Send className="h-4 w-4" />
          <span className="hidden sm:inline">Ask</span>
        </button>
      </form>
    </div>
  );
};
