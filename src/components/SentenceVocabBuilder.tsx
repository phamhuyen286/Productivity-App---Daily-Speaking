import { ArrowRight, Check, PenLine, Square, Volume2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { DayPracticeScaffold } from '../data/practiceScaffolds';

interface SentenceVocabBuilderProps {
  mode: 'read-vocab' | 'builder';
  dayNumber: number;
  frameworkName: string;
  scaffold: DayPracticeScaffold;
  draftLines: string[];
  onDraftLinesChange: (lines: string[]) => void;
  onReadyToSpeak: () => void;
  onGoToBuilder: () => void;
}

export function SentenceVocabBuilder({
  mode,
  dayNumber,
  frameworkName,
  scaffold,
  draftLines,
  onDraftLinesChange,
  onReadyToSpeak,
  onGoToBuilder,
}: SentenceVocabBuilderProps) {
  const [selectedConnectors, setSelectedConnectors] = useState<string[]>(() =>
    scaffold.sentenceSlots.map((slot) => slot.connectorOptions[0] ?? '')
  );
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [insertedVocab, setInsertedVocab] = useState<string | null>(null);

  const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;

  useEffect(() => {
    setSelectedConnectors(scaffold.sentenceSlots.map((slot) => slot.connectorOptions[0] ?? ''));
    return () => {
      if (canSpeak) window.speechSynthesis.cancel();
    };
  }, [dayNumber, scaffold, canSpeak]);

  const speakText = (text: string) => {
    if (!canSpeak || !text.trim()) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US';
    u.rate = 0.94;
    u.onstart = () => setIsSpeaking(true);
    u.onend = () => setIsSpeaking(false);
    u.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(u);
  };

  const stopSpeech = () => {
    if (canSpeak) window.speechSynthesis.cancel();
    setIsSpeaking(false);
  };

  const handleLineChange = (idx: number, val: string) => {
    const next = [...draftLines];
    while (next.length < scaffold.sentenceSlots.length) next.push('');
    next[idx] = val;
    onDraftLinesChange(next);
  };

  const handleFillSample = () => {
    const filled = scaffold.sentenceSlots.map((slot, idx) => {
      const conn = selectedConnectors[idx] || slot.connectorOptions[0] || '';
      return `${conn} ${slot.sampleFill}`.replace(/\s+/g, ' ').trim();
    });
    onDraftLinesChange(filled);
  };

  const handleSelectConnector = (idx: number, connector: string) => {
    setSelectedConnectors((prev) => prev.map((c, i) => (i === idx ? connector : c)));
    const existing = (draftLines[idx] ?? '').trim();
    const slot = scaffold.sentenceSlots[idx];
    // Swap old connector prefix cleanly if present, or seed the field
    let remainder = existing;
    for (const opt of slot.connectorOptions) {
      if (existing.toLowerCase().startsWith(opt.toLowerCase())) {
        remainder = existing.slice(opt.length).trim();
        break;
      }
    }
    handleLineChange(idx, remainder ? `${connector} ${remainder}` : `${connector} `);
  };

  const handleInsertVocab = (phrase: string) => {
    const cleanWord = phrase.split('/')[0].trim();
    const targetIdx = draftLines.findIndex((l) => !l.trim());
    const idx = targetIdx === -1 ? Math.max(0, scaffold.sentenceSlots.length - 1) : targetIdx;
    const current = (draftLines[idx] ?? '').trim();
    const updated = current ? `${current} ${cleanWord}` : `${selectedConnectors[idx] ?? ''} ${cleanWord} `.trim();
    handleLineChange(idx, updated);
    setInsertedVocab(cleanWord);
    window.setTimeout(() => setInsertedVocab(null), 1600);
  };

  const assembledScript = useMemo(() => {
    return draftLines
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => (/[.!?]$/.test(line) ? line : `${line}.`))
      .join(' ');
  }, [draftLines]);

  if (mode === 'read-vocab') {
    return (
      <div className="space-y-6">
        {/* Step A: Problem Reading Scenario */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-[#0F172A]">{scaffold.readingTitle}</h3>
            {canSpeak && (
              <button
                type="button"
                onClick={() => (isSpeaking ? stopSpeech() : speakText(scaffold.readingScenario))}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#334155] bg-[#F7F8FA] border border-[#E2E6EC] hover:bg-[#EFF6FF] hover:text-[#1D4ED8] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isSpeaking ? <Square className="w-3 h-3 fill-current" /> : <Volume2 className="w-3.5 h-3.5" />}
                {isSpeaking ? 'Stop Reading' : 'Listen to Reading'}
              </button>
            )}
          </div>

          <div className="p-5 rounded-xl bg-[#F7F8FA] border border-[#E2E6EC] space-y-3">
            <p className="font-display text-lg leading-[1.6] text-[#0F172A]">
              {scaffold.readingScenario}
            </p>
            <p className="text-xs text-[#475569] pt-2 border-t border-[#E2E6EC]">
              <strong className="text-[#0F172A]">Problem to solve aloud:</strong> {scaffold.problemQuestion}
            </p>
          </div>
        </div>

        {/* Step B: Problem-Solving Framework Map */}
        <div className="space-y-2.5 pt-2 border-t border-[#E2E6EC]">
          <p className="text-xs font-semibold text-[#334155]">
            Step-by-Step Framework · {frameworkName}
          </p>
          <ol className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {scaffold.frameworkStepsSummary.map((step, idx) => (
              <li
                key={step}
                className="p-3.5 rounded-lg bg-[#F7F8FA] border border-[#E2E6EC] text-xs leading-relaxed text-[#334155]"
              >
                <span className="font-mono-tabular font-semibold text-[#1D4ED8] mr-1.5">
                  0{idx + 1}.
                </span>
                {step.replace(/^\d+\.\s*/, '')}
              </li>
            ))}
          </ol>
        </div>

        {/* Step C: Basic -> Articulate Vocabulary Upgrades */}
        <div className="space-y-3 pt-2 border-t border-[#E2E6EC]">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-[#0F172A]">Articulate Vocabulary Upgrades</h3>
              <p className="text-xs text-[#64748B]">
                Tap Listen to hear pronunciation, or add any expression straight into your Sentence Builder.
              </p>
            </div>
            {insertedVocab && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[#059669]">
                <Check className="w-3.5 h-3.5" />
                Added “{insertedVocab}” to Builder
              </span>
            )}
          </div>

          <div className="divide-y divide-[#E2E6EC] border border-[#E2E6EC] rounded-xl overflow-hidden bg-white">
            {scaffold.vocabUpgrades.map((item) => (
              <div key={item.articulate} className="p-4 space-y-2 hover:bg-[#F7F8FA]/60 transition-colors">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="text-[#64748B] line-through">{item.basic}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#94A3B8]" />
                    <span className="font-semibold text-[#1D4ED8] text-sm">{item.articulate}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {canSpeak && (
                      <button
                        type="button"
                        onClick={() => speakText(`${item.articulate.split('/')[0]}. ${item.example}`)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#475569] bg-[#F7F8FA] border border-[#E2E6EC] hover:text-[#1D4ED8] rounded-md cursor-pointer"
                      >
                        <Volume2 className="w-3 h-3" />
                        Hear
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleInsertVocab(item.articulate)}
                      className="px-2.5 py-1 text-xs font-medium text-[#1D4ED8] bg-[#EFF6FF] hover:bg-[#DBEAFE] rounded-md transition-colors cursor-pointer"
                    >
                      + Use in Builder
                    </button>
                  </div>
                </div>
                <p className="text-xs text-[#334155] leading-relaxed">
                  Example: “{item.example}” <span className="text-[#64748B]">— {item.meaning}</span>
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={onGoToBuilder}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Next: Build Your Sentences
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    );
  }

  // MODE: Interactive Sentence Builder
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E2E6EC]">
        <div className="space-y-0.5">
          <h3 className="text-sm font-semibold text-[#0F172A]">
            Guided Sentence Builder · {frameworkName}
          </h3>
          <p className="text-xs text-[#64748B]">
            Tap a crisp starter phrase, finish each line in your own words, then practice speaking it aloud.
          </p>
        </div>
        <button
          type="button"
          onClick={handleFillSample}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#1D4ED8] bg-[#EFF6FF] hover:bg-[#DBEAFE] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <PenLine className="w-3.5 h-3.5" />
          Fill Example Draft
        </button>
      </div>

      {/* Framework Slots */}
      <div className="space-y-4">
        {scaffold.sentenceSlots.map((slot, idx) => (
          <div key={slot.stepLabel} className="p-4 rounded-xl bg-[#F7F8FA] border border-[#E2E6EC] space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor={`builder-slot-${idx}`}
                className="text-xs font-semibold text-[#0F172A]"
              >
                {slot.stepLabel}
              </label>
              <span className="text-[11px] text-[#64748B]">Tap a starter to begin</span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {slot.connectorOptions.map((opt) => {
                const active = selectedConnectors[idx] === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleSelectConnector(idx, opt)}
                    className={`px-2.5 py-1.5 text-xs rounded-md border transition-colors text-left cursor-pointer ${
                      active
                        ? 'bg-[#EFF6FF] border-[#93C5FD] text-[#1D4ED8] font-medium'
                        : 'bg-white border-[#E2E6EC] text-[#475569] hover:border-[#CBD5E1]'
                    }`}
                  >
                    {opt}…
                  </button>
                );
              })}
            </div>

            <textarea
              id={`builder-slot-${idx}`}
              rows={2}
              value={draftLines[idx] ?? ''}
              onChange={(e) => handleLineChange(idx, e.target.value)}
              placeholder={`${selectedConnectors[idx] ?? ''} ${slot.placeholder}`}
              className="w-full rounded-lg border border-[#E2E6EC] bg-white px-3 py-2 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
            />
          </div>
        ))}
      </div>

      {/* Quick Vocabulary Reminder Bar */}
      <div className="space-y-2 pt-1">
        <p className="text-xs font-medium text-[#64748B]">Quick Vocab Boosters (tap to insert):</p>
        <div className="flex flex-wrap gap-1.5">
          {scaffold.vocabUpgrades.map((v) => (
            <button
              key={v.articulate}
              type="button"
              onClick={() => handleInsertVocab(v.articulate)}
              className="px-2.5 py-1.5 text-xs font-medium text-[#334155] bg-white border border-[#E2E6EC] hover:border-[#93C5FD] hover:text-[#1D4ED8] rounded-md transition-colors cursor-pointer"
            >
              + {v.articulate.split('/')[0].trim()}
            </button>
          ))}
        </div>
      </div>

      {/* Live Assembled Speaking Outline */}
      <div className="p-5 rounded-xl bg-white border border-[#BFDBFE] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[#1D4ED8]">Your Assembled Speaking Script</span>
          <div className="flex items-center gap-2">
            {canSpeak && assembledScript && (
              <button
                type="button"
                onClick={() => (isSpeaking ? stopSpeech() : speakText(assembledScript))}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#334155] bg-[#F7F8FA] border border-[#E2E6EC] hover:text-[#1D4ED8] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isSpeaking ? <Square className="w-3 h-3 fill-current" /> : <Volume2 className="w-3.5 h-3.5" />}
                {isSpeaking ? 'Stop' : 'Hear My Script'}
              </button>
            )}
            <button
              type="button"
              onClick={onReadyToSpeak}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
            >
              Use as Cue Card &amp; Speak
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
        {assembledScript ? (
          <p className="font-display text-lg leading-[1.6] text-[#0F172A]">{assembledScript}</p>
        ) : (
          <p className="text-xs text-[#64748B]">
            Type a line above—or tap <strong>Fill Example Draft</strong>—to assemble your own articulate speaking script.
          </p>
        )}
      </div>
    </div>
  );
}
