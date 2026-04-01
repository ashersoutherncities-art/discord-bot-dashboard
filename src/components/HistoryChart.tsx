'use client';

import { useEffect, useState } from 'react';

interface HistoryEntry {
  ts: string;
  status: string;
  mem_mb: number;
  cpu: number;
  successes: number;
  timeouts: number;
  errors: number;
  checks_passed: number;
  checks_failed: number;
}

export default function HistoryChart() {
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/history')
      .then(r => r.json())
      .then(data => {
        setHistory(Array.isArray(data) ? data.slice(-50) : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-slate-400">Loading history...</div>;
  if (history.length === 0) return <div className="text-slate-400">No history data yet.</div>;

  const maxMem = Math.max(...history.map(h => h.mem_mb), 1);
  const maxErrors = Math.max(...history.map(h => h.errors), 1);

  return (
    <div className="space-y-6">
      {/* Memory Usage Over Time */}
      <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
        <h3 className="text-lg font-semibold mb-4 text-slate-200">Memory Usage (MB)</h3>
        <div className="flex items-end gap-1 h-32">
          {history.map((entry, i) => (
            <div
              key={i}
              className="flex-1 bg-indigo-500/70 hover:bg-indigo-400 rounded-t transition-all cursor-pointer relative group"
              style={{ height: `${(entry.mem_mb / maxMem) * 100}%`, minHeight: '2px' }}
            >
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block bg-slate-900 border border-slate-600 rounded px-2 py-1 text-xs whitespace-nowrap z-10">
                {entry.mem_mb}MB — {entry.ts}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Success vs Errors */}
      <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
        <h3 className="text-lg font-semibold mb-4 text-slate-200">Successes vs Timeouts</h3>
        <div className="flex items-end gap-1 h-32">
          {history.map((entry, i) => {
            const total = entry.successes + entry.timeouts || 1;
            return (
              <div key={i} className="flex-1 flex flex-col justify-end h-full relative group cursor-pointer">
                <div
                  className="bg-red-500/60 rounded-t"
                  style={{ height: `${(entry.timeouts / total) * 100}%`, minHeight: entry.timeouts > 0 ? '2px' : '0' }}
                />
                <div
                  className="bg-green-500/60"
                  style={{ height: `${(entry.successes / total) * 100}%`, minHeight: entry.successes > 0 ? '2px' : '0' }}
                />
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block bg-slate-900 border border-slate-600 rounded px-2 py-1 text-xs whitespace-nowrap z-10">
                  ✅ {entry.successes} | ⏱ {entry.timeouts} — {entry.ts}
                </div>
              </div>
            );
          })}
        </div>
        <div className="flex gap-4 mt-2 text-xs text-slate-400">
          <span className="flex items-center gap-1"><span className="w-3 h-3 bg-green-500/60 rounded" /> Successes</span>
          <span className="flex items-center gap-1"><span className="w-3 h-3 bg-red-500/60 rounded" /> Timeouts</span>
        </div>
      </div>

      {/* Health Check Results */}
      <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
        <h3 className="text-lg font-semibold mb-4 text-slate-200">Health Check History</h3>
        <div className="flex items-center gap-1 flex-wrap">
          {history.map((entry, i) => (
            <div
              key={i}
              className={`w-6 h-6 rounded cursor-pointer relative group ${
                entry.checks_failed === 0
                  ? 'bg-green-500/60'
                  : entry.checks_failed <= 1
                    ? 'bg-yellow-500/60'
                    : 'bg-red-500/60'
              }`}
            >
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block bg-slate-900 border border-slate-600 rounded px-2 py-1 text-xs whitespace-nowrap z-10">
                ✅ {entry.checks_passed} | ❌ {entry.checks_failed} — {entry.ts}
              </div>
            </div>
          ))}
        </div>
        <div className="flex gap-4 mt-3 text-xs text-slate-400">
          <span className="flex items-center gap-1"><span className="w-3 h-3 bg-green-500/60 rounded" /> All Passed</span>
          <span className="flex items-center gap-1"><span className="w-3 h-3 bg-yellow-500/60 rounded" /> 1 Failed</span>
          <span className="flex items-center gap-1"><span className="w-3 h-3 bg-red-500/60 rounded" /> 2+ Failed</span>
        </div>
      </div>
    </div>
  );
}
