import { readdirSync, statSync } from 'fs';
import { join } from 'path';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const sessionDir = join(process.env.HOME || '/root', '.openclaw/agents/main/sessions');
    const files = readdirSync(sessionDir).filter(f => f.startsWith('discord-') && f.endsWith('.jsonl') && !f.includes('.backup'));

    const sessions = files.map(f => {
      const stat = statSync(join(sessionDir, f));
      const sizeBytes = stat.size;
      const size = sizeBytes > 1024 * 1024
        ? `${(sizeBytes / 1024 / 1024).toFixed(1)}MB`
        : `${(sizeBytes / 1024).toFixed(1)}KB`;
      return { name: f, size, sizeBytes };
    }).sort((a, b) => b.sizeBytes - a.sizeBytes);

    return NextResponse.json(sessions);
  } catch (error) {
    return NextResponse.json([], { status: 500 });
  }
}
