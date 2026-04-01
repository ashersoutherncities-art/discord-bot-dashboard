'use client';

import { useState } from 'react';
import { Terminal, RotateCcw, Trash2, Stethoscope, FolderOpen } from 'lucide-react';

interface SessionInfo {
  name: string;
  size: string;
  sizeBytes: number;
}

export default function QuickActions() {
  const [sessions, setSessions] = useState<SessionInfo[]>([]);
  const [showSessions, setShowSessions] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);

  const commands = [
    {
      label: 'Restart Bot',
      icon: <RotateCcw className="w-5 h-5" />,
      cmd: '~/.openclaw/workspace/skills/discord-bot/scripts/startup.sh',
      desc: 'Kill old processes, clean restart via PM2',
      color: 'text-orange-400 border-orange-500/30 hover:border-orange-500/60 hover:bg-orange-500/10',
    },
    {
      label: 'Reset Sessions',
      icon: <Trash2 className="w-5 h-5" />,
      cmd: 'for f in ~/.openclaw/agents/main/sessions/discord-*.jsonl; do cp "$f" "$f.bak"; > "$f"; done',
      desc: 'Clear all bloated Discord session files',
      color: 'text-red-400 border-red-500/30 hover:border-red-500/60 hover:bg-red-500/10',
    },
    {
      label: 'Run Health Check',
      icon: <Stethoscope className="w-5 h-5" />,
      cmd: '~/.openclaw/workspace/skills/discord-bot/scripts/monitor-and-repair.sh',
      desc: 'Run all 7 checks + auto-repair now',
      color: 'text-green-400 border-green-500/30 hover:border-green-500/60 hover:bg-green-500/10',
    },
    {
      label: 'View Bot Logs',
      icon: <Terminal className="w-5 h-5" />,
      cmd: 'pm2 logs discord-bot --lines 50',
      desc: 'Show recent bot output + error logs',
      color: 'text-blue-400 border-blue-500/30 hover:border-blue-500/60 hover:bg-blue-500/10',
    },
  ];

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(null), 2000);
  };

  const fetchSessions = async () => {
    try {
      const res = await fetch('/api/sessions');
      const data = await res.json();
      setSessions(data);
      setShowSessions(true);
    } catch {
      setSessions([]);
      setShowSessions(true);
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {commands.map((cmd) => (
          <button
            key={cmd.label}
            onClick={() => copyToClipboard(cmd.cmd, cmd.label)}
            className={`bg-slate-800/50 border rounded-xl p-5 text-left transition-all ${cmd.color}`}
          >
            <div className="flex items-center gap-3 mb-2">
              {cmd.icon}
              <span className="font-semibold text-lg">{cmd.label}</span>
              {copied === cmd.label && (
                <span className="text-xs bg-green-500/20 text-green-400 px-2 py-0.5 rounded ml-auto">Copied!</span>
              )}
            </div>
            <p className="text-sm text-slate-400 mb-3">{cmd.desc}</p>
            <code className="text-xs bg-slate-900/80 text-slate-300 px-3 py-1.5 rounded block overflow-x-auto">
              {cmd.cmd}
            </code>
          </button>
        ))}
      </div>

      {/* Session Viewer */}
      <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-5">
        <button
          onClick={fetchSessions}
          className="flex items-center gap-2 text-cyan-400 hover:text-cyan-300 transition-colors"
        >
          <FolderOpen className="w-5 h-5" />
          <span className="font-semibold">View Discord Session Sizes</span>
        </button>

        {showSessions && (
          <div className="mt-4 space-y-2">
            {sessions.length === 0 ? (
              <p className="text-slate-400 text-sm">No Discord sessions found.</p>
            ) : (
              sessions.map((s) => (
                <div
                  key={s.name}
                  className={`flex items-center justify-between py-2 px-3 rounded ${
                    s.sizeBytes > 200 * 1024
                      ? 'bg-red-500/10 border border-red-500/30'
                      : s.sizeBytes > 100 * 1024
                        ? 'bg-yellow-500/10 border border-yellow-500/30'
                        : 'bg-slate-700/30'
                  }`}
                >
                  <span className="text-sm font-mono text-slate-300">{s.name}</span>
                  <span className={`text-sm font-semibold ${
                    s.sizeBytes > 200 * 1024 ? 'text-red-400' : s.sizeBytes > 100 * 1024 ? 'text-yellow-400' : 'text-green-400'
                  }`}>
                    {s.size}
                  </span>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
