import { Square, Volume2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { SampleReference } from '../types';

interface SampleReferencePanelProps {
  sample: SampleReference;
  title?: string;
}

export function SampleReferencePanel({
  sample,
  title = 'Model Sample Response',
}: SampleReferencePanelProps) {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [activeSentenceIdx, setActiveSentenceIdx] = useState<number | null>(null);
  const [rate, setRate] = useState<number>(0.95);

  const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;

  useEffect(() => {
    return () => {
      if (canSpeak) {
        window.speechSynthesis.cancel();
      }
    };
  }, [canSpeak, sample]);

  const stopSpeech = () => {
    if (canSpeak) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setActiveSentenceIdx(null);
  };

  const speakText = (text: string, sentenceIdx: number | null) => {
    if (!canSpeak) return;
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = rate;
    utterance.pitch = 1.0;

    utterance.onstart = () => {
      setIsSpeaking(true);
      setActiveSentenceIdx(sentenceIdx);
    };
    utterance.onend = () => {
      setIsSpeaking(false);
      setActiveSentenceIdx(null);
    };
    utterance.onerror = () => {
      setIsSpeaking(false);
      setActiveSentenceIdx(null);
    };

    window.speechSynthesis.speak(utterance);
  };

  const fullText = sample.modelSentences.map((s) => s.text).join(' ');

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E2E6EC]">
        <div className="space-y-0.5">
          <h3 className="text-sm font-semibold text-[#0F172A]">{title}</h3>
          <p className="text-xs text-[#64748B]">
            Read aloud to feel the rhythm, or adapt the starter phrases into your own words.
          </p>
        </div>

        {canSpeak && (
          <div className="flex items-center gap-2">
            <div className="inline-flex items-center p-0.5 bg-[#F1F5F9] rounded-lg text-[11px] font-mono-tabular">
              {[
                { val: 0.85, label: '0.85x' },
                { val: 0.95, label: '1.0x' },
                { val: 1.1, label: '1.1x' },
              ].map((opt) => (
                <button
                  key={opt.val}
                  type="button"
                  onClick={() => setRate(opt.val)}
                  className={`px-2 py-1 rounded-md transition-colors cursor-pointer ${
                    rate === opt.val
                      ? 'bg-white text-[#0F172A] font-medium shadow-xs'
                      : 'text-[#64748B] hover:text-[#0F172A]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {!isSpeaking ? (
              <button
                type="button"
                onClick={() => speakText(fullText, null)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" />
                Listen Full Sample
              </button>
            ) : (
              <button
                type="button"
                onClick={stopSpeech}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#0F172A] hover:bg-[#1E293B] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Square className="w-3 h-3 fill-current" />
                Stop Audio
              </button>
            )}
          </div>
        )}
      </div>

      {/* Model Sample Sentences Broken Down by Framework Cue */}
      <div className="space-y-3">
        {sample.modelSentences.map((item, idx) => {
          const playingThis = isSpeaking && activeSentenceIdx === idx;
          return (
            <div
              key={item.cue}
              className={`p-4 rounded-xl border transition-colors ${
                playingThis
                  ? 'bg-[#EFF6FF] border-[#93C5FD]'
                  : 'bg-[#F7F8FA] border-[#E2E6EC]'
              }`}
            >
              <div className="flex items-center justify-between gap-3 mb-2">
                <span className="text-xs font-semibold text-[#1D4ED8]">
                  {idx + 1}. {item.cue}
                </span>
                {canSpeak && (
                  <button
                    type="button"
                    onClick={() => (playingThis ? stopSpeech() : speakText(item.text, idx))}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#475569] hover:text-[#1D4ED8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {playingThis ? (
                      <>
                        <Square className="w-3 h-3 fill-current" />
                        Stop
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-3.5 h-3.5" />
                        Hear line
                      </>
                    )}
                  </button>
                )}
              </div>
              <p className="font-display text-lg sm:text-[1.2rem] leading-[1.55] text-[#0F172A]">
                “{item.text}”
              </p>
              <p className="text-xs text-[#64748B] mt-2">
                Delivery cue: <span className="text-[#475569]">{item.deliveryTip}</span>
              </p>
            </div>
          );
        })}
      </div>

      {/* Reusable Starter Phrases */}
      <div className="space-y-2 pt-2 border-t border-[#E2E6EC]">
        <p className="text-xs font-semibold text-[#334155]">Starter Phrases You Can Adapt</p>
        <ul className="space-y-1.5">
          {sample.leadPhrases.map((phrase) => (
            <li key={phrase} className="text-sm text-[#475569] leading-relaxed">
              · “{phrase}”
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
