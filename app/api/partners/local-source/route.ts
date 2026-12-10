import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type CliTool = 'claude' | 'codex' | 'agy';

function isLocalhostRequest(req: Request): boolean {
  if (process.env.NODE_ENV === 'production') return false;
  const host = (req.headers.get('host') || '').toLowerCase();
  return (
    host.startsWith('localhost') ||
    host.startsWith('127.0.0.1') ||
    host.startsWith('[::1]')
  );
}

function buildSearchPaths(): string[] {
  const home = os.homedir();
  const envPath = (process.env.PATH || '').split(path.delimiter).filter(Boolean);
  const extra = [
    path.join(home, '.local', 'bin'),
    '/opt/homebrew/bin',
    '/usr/local/bin',
    path.dirname(process.execPath),
  ];
  return Array.from(new Set([...envPath, ...extra]));
}

function resolveBinary(tool: CliTool): string | null {
  for (const dir of buildSearchPaths()) {
    const candidate = path.join(dir, tool);
    try {
      fs.accessSync(candidate, fs.constants.X_OK);
      return candidate;
    } catch {
      // keep searching
    }
  }
  return null;
}

function buildSourcingPrompt(params: {
  sector: string;
  city: string;
  country: string;
  count: number;
  extraInstructions?: string;
  excludeCompanies?: string[];
}): string {
  const excludeList = (params.excludeCompanies || []).slice(0, 60);
  const excludeBlock =
    excludeList.length > 0
      ? `\nIMPORTANT — Ne PAS inclure ces entreprises déjà présentes dans notre base :\n- ${excludeList.join('\n- ')}\n`
      : '';

  const extraBlock = params.extraInstructions?.trim()
    ? `\nConsignes supplémentaires : ${params.extraInstructions.trim()}\n`
    : '';

  return `Tu es un expert en prospection B2B pour Ozirus Agency (agence IA & automatisations WhatsApp, prise de RDV, relances clients, devis).

Mission : trouve ${params.count} entreprises B2B RÉELLES et vérifiées dans le secteur "${params.sector}" situées à "${params.city}" (${params.country}).
Utilise directement WebSearch et WebFetch (sans lancer de sous-agent) pour relever uniquement des informations publiques réelles (site web officiel ou annuaire public, email publié, téléphone si disponible). N'invente AUCUNE entreprise ni aucun email.
${excludeBlock}${extraBlock}
Format de sortie STRICT :
Retourne un bloc de code \`\`\`csv contenant UNIQUEMENT un CSV UTF-8 séparé par des virgules (avec guillemets doubles autour des champs contenant une virgule) ayant EXACTEMENT ces 24 colonnes dans cet ordre :
N°,Pays,Entreprise,Site web,Secteur,Ville,Effectif estimé,Contact (rôle),Email trouvé,Téléphone (cold call),Fixe / Mobile,Source de l'email (URL de la page),Type (générique / nominatif),Cas d'usage IA probable,Statut email,Date d'envoi,Réponse,Opposition reçue (STOP),Statut appel,Notes d'appel,Objet email (personnalisé),Accroche (1re phrase email/appel),Offre sur mesure Ozirus,Niveau de personnalisation

Règles pour les colonnes :
- Statut email : toujours "À envoyer"
- Date d'envoi, Réponse, Opposition reçue (STOP), Notes d'appel : laisser vide
- Statut appel : "À appeler" si un téléphone a été trouvé, sinon "Tél. à trouver"
- Objet email (personnalisé), Accroche (1re phrase email/appel), Offre sur mesure Ozirus : personnalisés et concrets pour chaque entreprise (se terminant par "Tarif chiffré après diagnostic gratuit de 30 min.")
- Niveau de personnalisation : "Spécifique" ou "Sectoriel"

Termine par le bloc \`\`\`csv ... \`\`\` complet.`;
}

function extractCsvFromOutput(output: string): string | null {
  const fenced = Array.from(output.matchAll(/```(?:csv)?\s*\n([\s\S]*?)```/gi));
  for (let i = fenced.length - 1; i >= 0; i--) {
    const candidate = fenced[i][1].trim();
    if (candidate.includes('Entreprise') && (candidate.includes('Email') || candidate.includes('Secteur'))) {
      return candidate;
    }
  }
  const lines = output.split(/\r?\n/);
  const headerIdx = lines.findIndex(
    (l) => l.includes('Entreprise') && l.includes('Email') && l.includes(',')
  );
  if (headerIdx !== -1) {
    return lines.slice(headerIdx).join('\n').trim();
  }
  return null;
}

function getCliCommand(
  tool: CliTool,
  binary: string,
  prompt: string
): { cmd: string; args: string[]; streamJson: boolean; displayCmd: string } {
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
      displayCmd: 'claude -p --output-format stream-json --allowedTools WebSearch,WebFetch "<prompt>"',
    };
  }
  if (tool === 'agy') {
    return {
      cmd: binary,
      args: ['-p', '--output-format', 'stream-json', '--mode', 'auto', prompt],
      streamJson: true,
      displayCmd: 'agy -p --output-format stream-json --mode auto "<prompt>"',
    };
  }
  return {
    cmd: binary,
    args: ['exec', '--skip-git-repo-check', prompt],
    streamJson: false,
    displayCmd: 'codex exec --skip-git-repo-check "<prompt>"',
  };
}

/**
 * Transforme une ligne NDJSON de `claude`/`agy --output-format stream-json`
 * en texte lisible pour la console live + récupère le texte final de l'assistant.
 */
function parseStreamJsonLine(line: string): { display?: string; assistantText?: string; finalResult?: string } {
  let obj: Record<string, unknown>;
  try {
    obj = JSON.parse(line) as Record<string, unknown>;
  } catch {
    return { display: `${line}\n` };
  }

  const type = String(obj.type || '');

  // 1. Streaming deltas (claude --include-partial-messages)
  if (type === 'stream_event') {
    const ev = obj.event as Record<string, unknown> | undefined;
    if (ev?.type === 'content_block_delta') {
      const delta = ev.delta as Record<string, unknown> | undefined;
      if (delta?.type === 'text_delta' && typeof delta.text === 'string') {
        return { display: delta.text, assistantText: delta.text };
      }
    }
    if (ev?.type === 'content_block_start') {
      const cb = ev.content_block as Record<string, unknown> | undefined;
      if (cb?.type === 'tool_use' && typeof cb.name === 'string') {
        return { display: `\n🔧 Outil : ${cb.name}...\n` };
      }
    }
    return {};
  }

  // 2. Assistant message complet (avec tool_use ou text)
  if (type === 'assistant') {
    const msg = obj.message as { content?: Array<Record<string, unknown>> } | undefined;
    const parts = Array.isArray(msg?.content) ? msg.content : [];
    const logs: string[] = [];
    const texts: string[] = [];
    for (const p of parts) {
      if (p.type === 'tool_use') {
        const name = String(p.name || 'outil');
        const input = p.input as Record<string, unknown> | undefined;
        const detail = input?.query || input?.url || input?.command || '';
        logs.push(`\n🔍 [${name}] ${detail ? String(detail).slice(0, 140) : ''}\n`);
      } else if (p.type === 'text' && typeof p.text === 'string') {
        texts.push(p.text);
      }
    }
    if (logs.length > 0) {
      return { display: logs.join(''), assistantText: texts.join('') || undefined };
    }
    if (texts.length > 0) {
      return { assistantText: texts.join('') };
    }
    return {};
  }

  // 3. Résultat final (claude & agy)
  if (type === 'result') {
    const resText = typeof obj.result === 'string' ? obj.result : '';
    const cost = typeof obj.total_cost_usd === 'number' ? ` · $${obj.total_cost_usd.toFixed(4)}` : '';
    const dur = typeof obj.duration_ms === 'number' ? ` · ${(obj.duration_ms / 1000).toFixed(1)}s` : '';
    return {
      display: `\n\n✓ Réponse complète reçue${dur}${cost}\n`,
      finalResult: resText || undefined,
    };
  }

  // 4. Autres événements agy (ex: message / content)
  if (typeof obj.text === 'string' && obj.text) {
    return { display: obj.text, assistantText: obj.text };
  }

  return {};
}

export async function GET(req: Request) {
  if (!isLocalhostRequest(req)) {
    return NextResponse.json(
      { available: false, error: 'Disponible uniquement en localhost (mode développement).' },
      { status: 403 }
    );
  }

  const tools: Record<CliTool, { installed: boolean; path: string | null }> = {
    claude: { installed: false, path: null },
    codex: { installed: false, path: null },
    agy: { installed: false, path: null },
  };

  for (const t of ['claude', 'codex', 'agy'] as const) {
    const resolved = resolveBinary(t);
    tools[t] = { installed: Boolean(resolved), path: resolved };
  }

  return NextResponse.json({ available: true, tools });
}

interface SourceRequestBody {
  tool?: CliTool;
  sector?: string;
  city?: string;
  country?: string;
  count?: number;
  extraInstructions?: string;
  excludeCompanies?: string[];
}

export async function POST(req: Request) {
  if (!isLocalhostRequest(req)) {
    return NextResponse.json(
      { error: 'Le sourcing CLI est strictement réservé à localhost.' },
      { status: 403 }
    );
  }

  let body: SourceRequestBody;
  try {
    body = (await req.json()) as SourceRequestBody;
  } catch {
    return NextResponse.json({ error: 'Corps JSON invalide.' }, { status: 400 });
  }

  const tool: CliTool = body.tool && ['claude', 'codex', 'agy'].includes(body.tool) ? body.tool : 'claude';
  const sector = (body.sector || '').trim();
  const city = (body.city || '').trim();
  const country = (body.country || 'France').trim();
  const count = Math.max(1, Math.min(50, Number(body.count) || 10));

  if (!sector || !city) {
    return NextResponse.json({ error: 'Secteur et ville sont requis.' }, { status: 400 });
  }

  const binary = resolveBinary(tool);
  if (!binary) {
    return NextResponse.json(
      { error: `CLI "${tool}" introuvable sur cette machine.` },
      { status: 404 }
    );
  }

  const prompt = buildSourcingPrompt({
    sector,
    city,
    country,
    count,
    extraInstructions: body.extraInstructions,
    excludeCompanies: body.excludeCompanies,
  });

  const { cmd, args, streamJson, displayCmd } = getCliCommand(tool, binary, prompt);
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    start(controller) {
      let closed = false;
      let lastActivity = Date.now();
      const startedAt = Date.now();

      const sendEvent = (event: Record<string, unknown>) => {
        if (closed) return;
        lastActivity = Date.now();
        try {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
        } catch {
          closed = true;
        }
      };

      const extendedPath = buildSearchPaths().join(path.delimiter);
      sendEvent({
        type: 'start',
        tool,
        command: displayCmd,
      });

      const child = spawn(cmd, args, {
        cwd: process.cwd(),
        env: { ...process.env, PATH: extendedPath, NO_COLOR: '1' },
        stdio: ['ignore', 'pipe', 'pipe'],
      });

      let fullStdout = '';
      let fullStderr = '';
      let assistantCollected = '';
      let finalResultText = '';
      let ndjsonBuf = '';

      // Heartbeat toutes les 15s si l'agent réfléchit ou charge des pages web
      const heartbeat = setInterval(() => {
        if (closed) return;
        if (Date.now() - lastActivity >= 14000) {
          const elapsed = Math.round((Date.now() - startedAt) / 1000);
          sendEvent({ type: 'stdout', text: `\n⏳ Recherche en cours (${elapsed}s)...\n` });
        }
      }, 15000);

      const cleanup = () => {
        clearInterval(heartbeat);
        req.signal.removeEventListener('abort', onAbort);
      };

      const onAbort = () => {
        cleanup();
        try {
          child.kill('SIGTERM');
        } catch {
          // ignore
        }
      };
      req.signal.addEventListener('abort', onAbort);

      child.stdout.on('data', (chunk: Buffer) => {
        const text = chunk.toString('utf8');
        fullStdout += text;

        if (!streamJson) {
          sendEvent({ type: 'stdout', text });
          return;
        }

        ndjsonBuf += text;
        const lines = ndjsonBuf.split('\n');
        ndjsonBuf = lines.pop() || '';

        for (const rawLine of lines) {
          const trimmed = rawLine.trim();
          if (!trimmed) continue;
          const parsed = parseStreamJsonLine(trimmed);
          if (parsed.display) {
            sendEvent({ type: 'stdout', text: parsed.display });
          }
          if (parsed.assistantText) {
            assistantCollected += parsed.assistantText;
          }
          if (parsed.finalResult) {
            finalResultText = parsed.finalResult;
          }
        }
      });

      child.stderr.on('data', (chunk: Buffer) => {
        const text = chunk.toString('utf8');
        fullStderr += text;
        // Ignorer le warning de règle permission non bloquant de ~/.claude/settings.json
        if (text.includes('Permission allow rule') && text.includes('settings.json')) {
          return;
        }
        sendEvent({ type: 'stderr', text });
      });

      child.on('error', (err) => {
        cleanup();
        sendEvent({ type: 'error', message: err.message });
        if (!closed) {
          closed = true;
          controller.close();
        }
      });

      child.on('close', (code) => {
        cleanup();
        if (streamJson && ndjsonBuf.trim()) {
          const parsed = parseStreamJsonLine(ndjsonBuf.trim());
          if (parsed.display) sendEvent({ type: 'stdout', text: parsed.display });
          if (parsed.assistantText) assistantCollected += parsed.assistantText;
          if (parsed.finalResult) finalResultText = parsed.finalResult;
        }

        const csv =
          extractCsvFromOutput(finalResultText) ||
          extractCsvFromOutput(assistantCollected) ||
          extractCsvFromOutput(fullStdout) ||
          extractCsvFromOutput(fullStderr);

        sendEvent({
          type: 'done',
          exitCode: code ?? 0,
          csv,
        });
        if (!closed) {
          closed = true;
          controller.close();
        }
      });
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
    },
  });
}
