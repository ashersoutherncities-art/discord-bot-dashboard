'use client';

import { useEffect, useState } from 'react';
import { Activity, AlertCircle, CheckCircle2, BarChart3, Zap } from 'lucide-react';
import StatusCard from '@/components/StatusCard';
import LogViewer from '@/components/LogViewer';
import QuickActions from '@/components/QuickActions';
import HistoryChart from '@/components/HistoryChart';

interface BotStatus {
  timestamp: string;
  botStatus: 'online' | 'offline' | 'error';
  uptime: number;
  memory: number;
  cpu: number;
  restartCount: number;
  discordConnected: boolean;
  gatewayStatus: 'connected' | 'disconnected' | 'reconnecting';
  lastMonitorCheck: {
    timestamp: string;
    status: 'success' | 'error';
  };
  responseMetrics: {
    successRate: number;
    timeoutRate: number;
    skipRate: number;
  };
}

export default function Dashboard() {
  const [status, setStatus] = useState<BotStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const res = await fetch('/api/status');
        if (!res.ok) throw new Error('Failed to fetch status');
        const data = await res.json();
        setStatus(data);
        setError(null);
      } catch (err) {
        setError(String(err));
      } finally {
        setLoading(false);
      }
    };

    fetchStatus();
    const interval = setInterval(fetchStatus, 10000); // Refresh every 10s

    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <Activity className="w-12 h-12 text-orange-500 animate-spin mx-auto mb-4" />
          <p className="text-slate-300">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-slate-100">
      {/* Header */}
      <header className="border-b border-slate-700 bg-slate-900/50 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Zap className="w-8 h-8 text-orange-500" />
              <h1 className="text-3xl font-bold">Asher AI Dashboard</h1>
            </div>
            <div className="text-sm text-slate-400">
              {new Date(status?.timestamp || Date.now()).toLocaleString()}
            </div>
          </div>
        </div>
      </header>

      {error && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="bg-red-900/20 border border-red-700 rounded-lg p-4 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-red-200">Error Loading Status</h3>
              <p className="text-red-300 text-sm">{error}</p>
            </div>
          </div>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Status Overview */}
        <section>
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
            <Activity className="w-6 h-6 text-orange-500" />
            Status Overview
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatusCard
              title="Bot Status"
              value={status?.botStatus || 'unknown'}
              icon={
                status?.botStatus === 'online' ? (
                  <CheckCircle2 className="w-8 h-8 text-green-500" />
                ) : status?.botStatus === 'error' ? (
                  <AlertCircle className="w-8 h-8 text-red-500" />
                ) : (
                  <AlertCircle className="w-8 h-8 text-yellow-500" />
                )
              }
              valueColor={
                status?.botStatus === 'online'
                  ? 'text-green-400'
                  : status?.botStatus === 'error'
                    ? 'text-red-400'
                    : 'text-yellow-400'
              }
            />
            <StatusCard
              title="Gateway Status"
              value={status?.gatewayStatus || 'disconnected'}
              icon={<Zap className="w-8 h-8 text-blue-500" />}
              valueColor={status?.gatewayStatus === 'connected' ? 'text-blue-400' : 'text-yellow-400'}
            />
            <StatusCard
              title="Discord Connected"
              value={status?.discordConnected ? 'Yes' : 'No'}
              icon={<CheckCircle2 className="w-8 h-8 text-purple-500" />}
              valueColor={status?.discordConnected ? 'text-green-400' : 'text-red-400'}
            />
            <StatusCard
              title="Uptime"
              value={`${(status?.uptime || 0).toFixed(1)}h`}
              icon={<Activity className="w-8 h-8 text-cyan-500" />}
            />
          </div>
        </section>

        {/* Metrics Grid */}
        <section>
          <h2 className="text-2xl font-bold mb-6">System Metrics</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <StatusCard
              title="Memory Usage"
              value={`${(status?.memory || 0).toFixed(1)}MB`}
              icon={<BarChart3 className="w-8 h-8 text-indigo-500" />}
            />
            <StatusCard
              title="CPU Usage"
              value={`${(status?.cpu || 0).toFixed(1)}%`}
              icon={<Zap className="w-8 h-8 text-pink-500" />}
            />
            <StatusCard
              title="Restart Count"
              value={`${status?.restartCount || 0}`}
              icon={<Activity className="w-8 h-8 text-orange-500" />}
            />
          </div>
        </section>

        {/* Response Quality Metrics */}
        <section>
          <h2 className="text-2xl font-bold mb-6">Response Quality</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <StatusCard
              title="Success Rate"
              value={`${(status?.responseMetrics?.successRate || 0).toFixed(1)}%`}
              icon={<CheckCircle2 className="w-8 h-8 text-green-500" />}
              valueColor="text-green-400"
            />
            <StatusCard
              title="Timeout Rate"
              value={`${(status?.responseMetrics?.timeoutRate || 0).toFixed(1)}%`}
              icon={<AlertCircle className="w-8 h-8 text-yellow-500" />}
              valueColor="text-yellow-400"
            />
            <StatusCard
              title="Skip Rate"
              value={`${(status?.responseMetrics?.skipRate || 0).toFixed(1)}%`}
              icon={<AlertCircle className="w-8 h-8 text-red-500" />}
              valueColor="text-red-400"
            />
          </div>
        </section>

        {/* Charts */}
        <section>
          <h2 className="text-2xl font-bold mb-6">History & Trends</h2>
          <HistoryChart />
        </section>

        {/* Logs */}
        <section>
          <h2 className="text-2xl font-bold mb-6">Recent Logs</h2>
          <LogViewer />
        </section>

        {/* Quick Actions */}
        <section>
          <h2 className="text-2xl font-bold mb-6">Quick Actions</h2>
          <QuickActions />
        </section>
      </main>
    </div>
  );
}
