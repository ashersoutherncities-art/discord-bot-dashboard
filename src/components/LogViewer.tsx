'use client';

import { useEffect, useState } from 'react';
import { RefreshCw, Copy, Check } from 'lucide-react';

type LogType = 'out' | 'err' | 'monitor';

export default function LogViewer() {
  const [logs, setLogs] = useState<string[]>([]);
  const [logType, setLogType] = useState<LogType>('out');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/logs?type=${logType}&lines=50`);
      const data = await res.json();
      setLogs(data.lines || []);
    } catch (error) {
      console.error('Error fetching logs:', error);
      setLogs(['Error loading logs']);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
    const interval = setInterval(fetchLogs, 10000); // Auto-refresh every 10s
    return () => clearInterval(interval);
  }, [logType]);

  const handleCopy = () => {
    navigator.clipboard.writeText(logs.join('\n'));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex gap-2">
          {(['out', 'err', 'monitor'] as const).map(type => (
            <button
              key={type}
              onClick={() => setLogType(type)}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                logType === type
                  ? 'bg-orange-600 text-white'
                  : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
              }`}
            >
              {type === 'out' ? 'Output' : type === 'err' ? 'Errors' : 'Monitor'}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleCopy}
            className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-lg transition"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied!' : 'Copy'}
          </button>
          <button
            onClick={fetchLogs}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-lg transition disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Log Display */}
      <div className="bg-slate-900 border border-slate-700 rounded-lg p-4 font-mono text-xs">
        <div className="max-h-96 overflow-y-auto space-y-1">
          {logs.length > 0 ? (
            logs.map((line, i) => (
              <div key={i} className="text-slate-400 hover:text-slate-300 transition">
                <span className="text-slate-600">{String(i + 1).padStart(4)}</span> {line}
              </div>
            ))
          ) : (
            <div className="text-slate-500 italic">No logs available</div>
          )}
        </div>
      </div>

      {/* Status */}
      <div className="text-xs text-slate-500 flex items-center gap-2">
        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
        Auto-refreshing every 10 seconds
      </div>
    </div>
  );
}
