import { readFileSync } from 'fs';
import { join } from 'path';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const historyPath = join(
      process.env.HOME || '/root',
      '.openclaw/workspace/skills/discord-bot/logs/monitor-history.jsonl'
    );

    const data = readFileSync(historyPath, 'utf-8');
    const lines = data
      .split('\n')
      .filter(l => l.trim())
      .map(line => {
        try {
          return JSON.parse(line);
        } catch {
          return null;
        }
      })
      .filter(item => item !== null);

    return NextResponse.json(lines);
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to read history', details: String(error) },
      { status: 500 }
    );
  }
}
