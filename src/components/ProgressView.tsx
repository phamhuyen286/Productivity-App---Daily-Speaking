import { Check, Copy, Download, Trash2, Upload } from 'lucide-react';
import { ChangeEvent, useMemo, useRef, useState } from 'react';
import { CURRICULUM_DAYS, RUBRIC_CRITERIA } from '../data/curriculum';
import { UserProgressData } from '../types';
import { formatDuration } from '../utils/speechAnalysis';
import { validateImportedBackup } from '../utils/storage';
import { PWAInstallButton } from './PWAInstallBanner';

interface ProgressViewProps {
  progress: UserProgressData;
  onOpenDay: (dayNumber: number) => void;
  onDeleteSession: (sessionId: string) => void;
  onImportProgress: (data: UserProgressData) => void;
  onResetAllProgress: () => void;
}

const GITHUB_PAGES_WORKFLOW = `name: Deploy Cadence 30 to GitHub Pages
on:
  push:
    branches: ["main"]
  workflow_dispatch:
permissions:
  contents: read
  pages: write
  id-token: write
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: npm install
      - run: npm run build
      - uses: actions/upload-pages-artifact@v3
        with:
          path: ./dist
  deploy:
    environment:
      name: github-pages
      url: \${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    needs: build
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4`;

export function ProgressView({
  progress,
  onOpenDay,
  onDeleteSession,
  onImportProgress,
  onResetAllProgress,
}: ProgressViewProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importStatus, setImportStatus] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [copiedCmd, setCopiedCmd] = useState(false);
  const [expandedSessionId, setExpandedSessionId] = useState<string | null>(null);

  const completedSet = useMemo(() => new Set(progress.completedDays), [progress.completedDays]);

  const totalSpokenSec = useMemo(
    () => progress.sessions.reduce((acc, s) => acc + s.durationSec, 0),
    [progress.sessions]
  );

  const avgWpm = useMemo(() => {
    const valid = progress.sessions.filter((s) => s.wpm > 0);
    if (valid.length === 0) return null;
    return Math.round(valid.reduce((acc, s) => acc + s.wpm, 0) / valid.length);
  }, [progress.sessions]);

  const rubricAverages = useMemo(() => {
    if (progress.sessions.length === 0) return null;
    const totals = {
      clarity: 0,
      pacing: 0,
      fillerDiscipline: 0,
      structure: 0,
      authority: 0,
    };
    progress.sessions.forEach((s) => {
      totals.clarity += s.rubric.clarity;
      totals.pacing += s.rubric.pacing;
      totals.fillerDiscipline += s.rubric.fillerDiscipline;
      totals.structure += s.rubric.structure;
      totals.authority += s.rubric.authority;
    });
    const n = progress.sessions.length;
    return {
      clarity: totals.clarity / n,
      pacing: totals.pacing / n,
      fillerDiscipline: totals.fillerDiscipline / n,
      structure: totals.structure / n,
      authority: totals.authority / n,
      overall:
        (totals.clarity +
          totals.pacing +
          totals.fillerDiscipline +
          totals.structure +
          totals.authority) /
        (5 * n),
    };
  }, [progress.sessions]);

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(progress, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const dateStamp = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `cadence30-backup-${dateStamp}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const validated = validateImportedBackup(text);
      if (!validated) {
        setImportStatus({ kind: 'error', text: 'Invalid backup file. Please select a Cadence 30 JSON export.' });
      } else {
        onImportProgress(validated);
        setImportStatus({
          kind: 'ok',
          text: `Restored ${validated.completedDays.length} completed days and ${validated.sessions.length} sessions.`,
        });
      }
      if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.readAsText(file);
  };

  const handleCopyCommands = async () => {
    try {
      await navigator.clipboard.writeText(GITHUB_PAGES_WORKFLOW);
      setCopiedCmd(true);
      window.setTimeout(() => setCopiedCmd(false), 2000);
    } catch {
      // Clipboard may be unavailable
    }
  };

  return (
    <div className="space-y-10">
      <div className="space-y-1.5 pb-5 border-b border-[#E2E6EC]">
        <p className="text-xs font-medium text-[#64748B]">
          Personal Training Ledger · Portable Local Storage &amp; GitHub Pages Hosting
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-medium tracking-tight text-[#0F172A]">
          Progress, History &amp; Self-Hosting
        </h1>
      </div>

      {/* Top KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 bg-white border border-[#E2E6EC] rounded-xl p-6">
        <div className="space-y-1">
          <p className="text-xs text-[#64748B]">Days Completed</p>
          <p className="font-mono-tabular text-2xl font-medium text-[#0F172A]">
            {progress.completedDays.length} <span className="text-sm text-[#94A3B8]">/ 30</span>
          </p>
        </div>
        <div className="space-y-1">
          <p className="text-xs text-[#64748B]">Total Spoken Time</p>
          <p className="font-mono-tabular text-2xl font-medium text-[#0F172A]">
            {formatDuration(totalSpokenSec)}
          </p>
        </div>
        <div className="space-y-1">
          <p className="text-xs text-[#64748B]">Average Pace</p>
          <p className="font-mono-tabular text-2xl font-medium text-[#0F172A]">
            {avgWpm !== null ? `${avgWpm} WPM` : '—'}
          </p>
        </div>
        <div className="space-y-1">
          <p className="text-xs text-[#64748B]">Rubric Average</p>
          <p className="font-mono-tabular text-2xl font-medium text-[#0F172A]">
            {rubricAverages ? `${rubricAverages.overall.toFixed(1)} / 5.0` : '—'}
          </p>
        </div>
      </section>

      {/* 30-Day Completion Grid + 5-Axis Rubric Breakdown */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-white border border-[#E2E6EC] rounded-xl p-6 space-y-4">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="text-sm font-semibold text-[#0F172A]">30-Day Completion Map</h2>
            <span className="text-xs text-[#64748B]">Click any day to open its studio</span>
          </div>
          <div className="grid grid-cols-5 sm:grid-cols-6 gap-2">
            {CURRICULUM_DAYS.map((d) => {
              const done = completedSet.has(d.day);
              return (
                <button
                  key={d.day}
                  type="button"
                  onClick={() => onOpenDay(d.day)}
                  title={`Day ${d.day}: ${d.title}`}
                  className={`flex flex-col items-start justify-between p-2.5 h-16 rounded-lg border text-left transition-colors cursor-pointer ${
                    done
                      ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'
                      : 'bg-[#F7F8FA] border-[#E2E6EC] text-[#475569] hover:border-[#93C5FD] hover:text-[#0F172A]'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="font-mono-tabular text-xs font-semibold">
                      {String(d.day).padStart(2, '0')}
                    </span>
                    {done && <Check className="w-3 h-3 text-[#059669] stroke-[2.5]" />}
                  </div>
                  <span className="text-[10px] leading-tight line-clamp-1 opacity-80">
                    P{d.phase}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-[#E2E6EC] rounded-xl p-6 space-y-4">
          <h2 className="text-sm font-semibold text-[#0F172A]">Self-Assessment Profile</h2>
          {!rubricAverages ? (
            <div className="py-6 space-y-3">
              <p className="text-xs leading-relaxed text-[#64748B]">
                Your 5-axis profile builds automatically as you log practice takes in the Speaking Studio.
              </p>
              <button
                type="button"
                onClick={() => onOpenDay(1)}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors cursor-pointer"
              >
                Log First Session
              </button>
            </div>
          ) : (
            <div className="space-y-3.5">
              {RUBRIC_CRITERIA.map((item) => {
                const avg = rubricAverages[item.key];
                const pct = Math.round((avg / 5) * 100);
                return (
                  <div key={item.key} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#334155] font-medium">{item.label}</span>
                      <span className="font-mono-tabular text-[#0F172A]">{avg.toFixed(1)} / 5.0</span>
                    </div>
                    <div className="h-2 w-full bg-[#F1F5F9] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#1D4ED8] rounded-full"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Practice Session Ledger Table */}
      <section className="bg-white border border-[#E2E6EC] rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E2E6EC]">
          <h2 className="text-sm font-semibold text-[#0F172A]">Practice Session Log</h2>
          <span className="font-mono-tabular text-xs text-[#64748B]">
            {progress.sessions.length} {progress.sessions.length === 1 ? 'entry' : 'entries'}
          </span>
        </div>

        {progress.sessions.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <p className="text-sm text-[#475569]">No practice sessions logged yet.</p>
            <p className="text-xs text-[#64748B]">
              Record a take in Day 1 or Impromptu Roulette and save it to start tracking your pace and filler reduction.
            </p>
            <button
              type="button"
              onClick={() => onOpenDay(1)}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors cursor-pointer"
            >
              Open Day 1 Baseline
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E2E6EC] text-xs font-medium text-[#64748B] bg-[#F7F8FA]">
                  <th className="py-3 px-5">Session</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4 text-right">Duration</th>
                  <th className="py-3 px-4 text-right">Pace</th>
                  <th className="py-3 px-4 text-right">Fillers / Hedges</th>
                  <th className="py-3 px-4 text-right">Rubric</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E6EC] text-xs">
                {progress.sessions.map((session) => {
                  const avg = (
                    (session.rubric.clarity +
                      session.rubric.pacing +
                      session.rubric.fillerDiscipline +
                      session.rubric.structure +
                      session.rubric.authority) /
                    5
                  ).toFixed(1);
                  const isExpanded = expandedSessionId === session.id;
                  return (
                    <tr key={session.id} className="hover:bg-[#F7F8FA]/80 align-top">
                      <td className="py-3.5 px-5">
                        <button
                          type="button"
                          onClick={() => setExpandedSessionId(isExpanded ? null : session.id)}
                          className="text-left font-medium text-[#0F172A] hover:text-[#1D4ED8] cursor-pointer"
                        >
                          {session.title}
                        </button>
                        {isExpanded && (
                          <div className="mt-2.5 space-y-2 text-xs text-[#475569] max-w-xl">
                            {session.reflection && (
                              <p>
                                <strong className="text-[#0F172A]">Note:</strong> {session.reflection}
                              </p>
                            )}
                            {session.transcript && (
                              <p className="p-2.5 rounded bg-[#F7F8FA] border border-[#E2E6EC] leading-relaxed">
                                {session.transcript}
                              </p>
                            )}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-[#64748B] font-mono-tabular whitespace-nowrap">
                        {new Date(session.completedAt).toLocaleDateString()}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono-tabular text-[#0F172A] whitespace-nowrap">
                        {formatDuration(session.durationSec)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono-tabular text-[#0F172A] whitespace-nowrap">
                        {session.wpm > 0 ? `${session.wpm} WPM` : '—'}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono-tabular text-[#0F172A] whitespace-nowrap">
                        {session.fillerCount} / {session.hedgeCount}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono-tabular text-[#0F172A] whitespace-nowrap">
                        {avg}
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          aria-label={`Delete ${session.title}`}
                          onClick={() => onDeleteSession(session.id)}
                          className="p-1.5 text-[#94A3B8] hover:text-[#BE123C] rounded transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Portable Data Backup & GitHub Pages Deployment */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 bg-white border border-[#E2E6EC] rounded-xl p-6 space-y-5">
          <div className="space-y-1">
            <h2 className="text-sm font-semibold text-[#0F172A]">Local Data Backup</h2>
            <p className="text-xs leading-relaxed text-[#64748B]">
              Because Cadence 30 runs purely as a static site with zero backend, all progress lives privately in
              your browser. Export a JSON snapshot anytime to move devices or commit a backup.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0F172A] hover:bg-[#1E293B] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Export JSON
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-[#334155] bg-white border border-[#E2E6EC] hover:bg-[#F7F8FA] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              Import JSON
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>

          {importStatus && (
            <p
              className={`text-xs p-3 rounded-lg border ${
                importStatus.kind === 'ok'
                  ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'
                  : 'bg-[#FFF1F2] border-[#FECDD3] text-[#9F1239]'
              }`}
            >
              {importStatus.text}
            </p>
          )}

          <div className="pt-4 border-t border-[#E2E6EC] space-y-2">
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="text-xs font-medium text-[#BE123C] hover:underline cursor-pointer"
              >
                Reset all local progress
              </button>
            ) : (
              <div className="flex flex-wrap items-center gap-2.5 text-xs">
                <span className="text-[#9F1239] font-medium">Clear all 30-day progress?</span>
                <button
                  type="button"
                  onClick={() => {
                    onResetAllProgress();
                    setConfirmReset(false);
                  }}
                  className="px-3 py-1.5 font-semibold text-white bg-[#BE123C] hover:bg-[#9F1239] rounded-md cursor-pointer"
                >
                  Confirm Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-3 py-1.5 font-medium text-[#475569] bg-[#F1F5F9] rounded-md cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-[#E2E6EC] rounded-xl p-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-sm font-semibold text-[#0F172A]">Save in GitHub &amp; Install on iPhone (Huyen)</h2>
              <p className="text-xs leading-relaxed text-[#64748B]">
                Push this project to GitHub to keep your code saved and automatically published over HTTPS, then
                add that link to Huyen’s iPhone Home Screen in Safari for a full-screen offline iOS app.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <PWAInstallButton compact />
              <button
                type="button"
                onClick={() => void handleCopyCommands()}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#334155] bg-[#F7F8FA] border border-[#E2E6EC] hover:bg-[#EFF6FF] hover:text-[#1D4ED8] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copiedCmd ? <Check className="w-3.5 h-3.5 text-[#059669]" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedCmd ? 'Copied YAML' : 'Copy Workflow YAML'}
              </button>
            </div>
          </div>

          <pre className="p-4 rounded-lg bg-[#0F172A] text-[#E2E8F0] font-mono-tabular text-xs leading-relaxed overflow-x-auto max-h-56">
            <code>{GITHUB_PAGES_WORKFLOW}</code>
          </pre>

          <p className="text-xs text-[#475569] leading-relaxed">
            1. Push this project to your GitHub repo.
            2. On GitHub, open <strong className="text-[#0F172A]">Settings → Pages → Source: GitHub Actions</strong>, then create <code className="font-mono-tabular">.github/workflows/deploy.yml</code> in GitHub’s web editor using the YAML above.
            3. Open your live <code className="font-mono-tabular">github.io</code> URL in <strong className="text-[#0F172A]">iPhone Safari</strong> and tap <strong className="text-[#0F172A]">Share → Add to Home Screen</strong>.
          </p>
        </div>
      </section>
    </div>
  );
}
