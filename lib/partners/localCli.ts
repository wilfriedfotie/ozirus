import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { LocalCliHarness } from './types';

export function normalizeHarness(raw: unknown): LocalCliHarness {
  if (raw === 'codex' || raw === 'agy' || raw === 'claude') return raw;
  return 'claude';
}

export function isLocalhostRequest(req: Request): boolean {
  if (process.env.NODE_ENV === 'production') return false;
  const host = (req.headers.get('host') || '').toLowerCase();
  return (
    host.startsWith('localhost') ||
    host.startsWith('127.0.0.1') ||
    host.startsWith('[::1]')
  );
}

export function buildSearchPaths(): string[] {
  const home = os.homedir();
  const envPath = (process.env.PATH || '').split(path.delimiter).filter(Boolean);
  return Array.from(
    new Set([
      ...envPath,
      path.join(home, '.local', 'bin'),
      '/opt/homebrew/bin',
      '/usr/local/bin',
      path.dirname(process.execPath),
    ])
  );
}

export function resolveBinary(tool: LocalCliHarness): string | null {
  for (const dir of buildSearchPaths()) {
    const candidate = path.join(dir, tool);
    try {
      fs.accessSync(candidate, fs.constants.X_OK);
      return candidate;
    } catch {
      // continue
    }
  }
  return null;
}

export function getCliCommand(
  tool: LocalCliHarness,
  binary: string,
  prompt: string
): { cmd: string; args: string[]; streamJson: boolean } {
  if (tool === 'claude') {
    return {
      cmd: binary,
      args: [
        '-p',
        '--output-format',
        'stream-json',
        '--verbose',
        '--include-partial-messages',
        '--allowedTools',
        'WebSearch,WebFetch',
        '--',
        prompt,
      ],
      streamJson: true,
    };
  }
  if (tool === 'agy') {
    return {
      cmd: binary,
      args: ['-p', '--output-format', 'stream-json', '--mode', 'auto', prompt],
      streamJson: true,
    };
  }
  return {
    cmd: binary,
    args: ['exec', '--skip-git-repo-check', prompt],
    streamJson: false,
  };
}

export function extractAssistantTextFromStreamJson(line: string): {
  assistantText?: string;
  finalResult?: string;
} {
  let obj: Record<string, unknown>;
  try {
    obj = JSON.parse(line) as Record<string, unknown>;
  } catch {
    return {};
  }

  const type = String(obj.type || '');
  if (type === 'stream_event') {
    const ev = obj.event as Record<string, unknown> | undefined;
    if (ev?.type === 'content_block_delta') {
      const delta = ev.delta as Record<string, unknown> | undefined;
      if (delta?.type === 'text_delta' && typeof delta.text === 'string') {
        return { assistantText: delta.text };
      }
    }
    return {};
  }

  if (type === 'assistant') {
    const msg = obj.message as { content?: Array<Record<string, unknown>> } | undefined;
    const texts = (msg?.content || [])
      .filter((p) => p.type === 'text' && typeof p.text === 'string')
      .map((p) => String(p.text));
    if (texts.length > 0) return { assistantText: texts.join('') };
    return {};
  }

  if (type === 'result' && typeof obj.result === 'string') {
    return { finalResult: obj.result };
  }

  if (typeof obj.text === 'string' && obj.text) {
    return { assistantText: obj.text };
  }

  return {};
}
