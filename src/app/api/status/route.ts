import { readFileSync } from 'fs';
import { join } from 'path';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const statusPath = join(
      process.env.HOME || '/root',
      '.openclaw/workspace/skills/discord-bot/logs/status-snapshot.json'
    );

    const data = readFileSync(statusPath, 'utf-8');
    const raw = JSON.parse(data);

    const total = raw.response_quality?.total_messages || 1;
    const successRate = total > 0 ? (raw.response_quality?.successes / total) * 100 : 0;
    const timeoutRate = total > 0 ? (raw.response_quality?.timeouts / total) * 100 : 0;
    const skipRate = total > 0 ? (raw.response_quality?.skips / total) * 100 : 0;

    const mapped = {
      timestamp: raw.timestamp,
      botStatus: raw.pm2?.status === 'online' ? 'online' : raw.pm2?.status === 'missing' ? 'offline' : 'error',
      uptime: raw.pm2?.pid ? 1 : 0, // Will be enriched
      memory: raw.pm2?.memory_mb || 0,
      cpu: raw.pm2?.cpu_pct || 0,
      restartCount: raw.pm2?.restarts || 0,
      discordConnected: raw.discord?.connected || false,
      gatewayStatus: raw.gateway?.includes('reachable') ? 'connected' : 'disconnected',
      checksPasssd: raw.checks_passed || 0,
      checksFailed: raw.checks_failed || 0,
      responseMetrics: { successRate, timeoutRate, skipRate },
      responseQuality: raw.response_quality || {},
      errors: raw.errors || {},
      raw,
    };

    return NextResponse.json(mapped);
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to read status', details: String(error) },
      { status: 500 }
    );
  }
}
