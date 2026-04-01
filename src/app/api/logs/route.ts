import { readFileSync } from 'fs';
import { join } from 'path';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const LOG_DIR = join(process.env.HOME || '/root', '.openclaw/workspace/skills/discord-bot/logs');

const LOG_FILES: Record<string, string> = {
  out: 'discord-bot.out-0.log',
  err: 'discord-bot.err-0.log',
  monitor: 'monitor.log',
};

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type') || 'out';
    const lines = parseInt(searchParams.get('lines') || '50');
    const filter = searchParams.get('filter') || '';

    const filename = LOG_FILES[type] || LOG_FILES.out;
    const filepath = join(LOG_DIR, filename);
    const content = readFileSync(filepath, 'utf-8');

    let logLines = content.split('\n').filter(l => l.trim());

    if (filter) {
      logLines = logLines.filter(l => l.includes(filter));
    }

    const result = logLines.slice(-lines);

    return NextResponse.json({ type, lines: result, total: logLines.length });
  } catch (error) {
    return NextResponse.json({ type: 'error', lines: [], total: 0, error: String(error) }, { status: 500 });
  }
}
