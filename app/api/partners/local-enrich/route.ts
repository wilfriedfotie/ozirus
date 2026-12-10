import { spawn } from 'node:child_process';
import path from 'node:path';
import { NextResponse } from 'next/server';
import {
  buildSearchPaths,
  extractAssistantTextFromStreamJson,
  getCliCommand,
  isLocalhostRequest,
  normalizeHarness,
  resolveBinary,
} from '@/lib/partners/localCli';
import type { LocalCliHarness } from '@/lib/partners/types';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export interface EnrichLeadInput {
  id: string;
  company: string;
  city: string;
  country: string;
  website: string;
  sector: string;
  phone: string;
  contactRole: string;
  email: string;
}

export interface EnrichedLeadResult {
  id: string;
  company: string;
  phone?: string;
  phoneType?: string;
  ceoName?: string;
  ceoRole?: string;
  nominativeEmail?: string;
  sourceUrl?: string;
}

function buildEnrichPrompt(chunk: EnrichLeadInput[]): string {
  const list = chunk
    .map(
      (l, i) =>
        `${i + 1}. id="${l.id}" | Entreprise="${l.company}" | Ville="${l.city || ''}" (${l.country || 'France'}) | Site="${l.website || ''}" | Tél actuel="${l.phone || 'MANQUANT'}" | Contact actuel="${l.contactRole || 'Inconnu'}"`
    )
    .join('\n');

  return `Tu es un assistant d'enrichissement B2B pour Ozirus Agency.
Pour chacune des ${chunk.length} entreprises ci-dessous, utilise directement WebSearch et WebFetch (sans lancer de sous-agent) pour chercher sur des sources publiques (site officiel, mentions légales, Pappers, Societe.com, PagesJaunes, annuaires publics) :
1. Le numéro de téléphone professionnel (si MANQUANT) et s'il s'agit d'un "Fixe" ou "Mobile".
2. Le Prénom + Nom du dirigeant / CEO / gérant / président (et son titre exact : Gérant, Président, Dirigeant, Associé...).
3. Optionnellement, un email nominatif publié officiellement s'il existe.

RÈGLE ABSOLUE : N'invente JAMAIS un numéro ni un nom de dirigeant. Si tu ne trouves pas avec certitude, laisse le champ vide ("").

Entreprises à enrichir :
${list}

Retourne STRICTEMENT un bloc \`\`\`json contenant un tableau JSON (un objet par entreprise, en gardant exactement le champ "id") :
\`\`\`json
[
  {
    "id": "exact_id",
    "company": "Nom de l'entreprise",
    "phone": "05 61 00 00 00",
    "phoneType": "Fixe",
    "ceoName": "Prénom Nom",
    "ceoRole": "Gérant",
    "nominativeEmail": "",
    "sourceUrl": "https://..."
  }
]
\`\`\`
Assure-toi que le JSON est valide.`;
}

function extractEnrichedResults(output: string): EnrichedLeadResult[] {
  const mapItem = (x: Record<string, unknown>): EnrichedLeadResult => ({
    id: String(x.id),
    company: String(x.company || ''),
    phone: typeof x.phone === 'string' ? x.phone.trim() : '',
    phoneType: typeof x.phoneType === 'string' ? x.phoneType.trim() : '',
    ceoName: typeof x.ceoName === 'string' ? x.ceoName.trim() : '',
    ceoRole: typeof x.ceoRole === 'string' ? x.ceoRole.trim() : '',
    nominativeEmail: typeof x.nominativeEmail === 'string' ? x.nominativeEmail.trim() : '',
    sourceUrl: typeof x.sourceUrl === 'string' ? x.sourceUrl.trim() : '',
  });

  const blocks = Array.from(output.matchAll(/```(?:json)?\s*\n([\s\S]*?)```/gi));
  for (let i = blocks.length - 1; i >= 0; i--) {
    try {
      const parsed = JSON.parse(blocks[i][1].trim());
      if (Array.isArray(parsed)) {
        return parsed
          .filter((x): x is Record<string, unknown> => Boolean(x && typeof x === 'object' && x.id))
          .map(mapItem);
      }
    } catch {
      // try next
    }
  }

  const start = output.indexOf('[');
  const end = output.lastIndexOf(']');
  if (start !== -1 && end > start) {
    try {
      const parsed = JSON.parse(output.slice(start, end + 1));
      if (Array.isArray(parsed)) {
        return parsed
          .filter((x): x is Record<string, unknown> => Boolean(x && typeof x === 'object' && x.id))
          .map(mapItem);
      }
    } catch {
      // ignore
    }
  }

  return [];
}

function runHarnessChunk(
  tool: LocalCliHarness,
  binary: string,
  chunk: EnrichLeadInput[],
  signal: AbortSignal
): Promise<EnrichedLeadResult[]> {
  return new Promise((resolve, reject) => {
    const prompt = buildEnrichPrompt(chunk);
    const { cmd, args, streamJson } = getCliCommand(tool, binary, prompt);
    const child = spawn(cmd, args, {
      cwd: process.cwd(),
      env: { ...process.env, PATH: buildSearchPaths().join(path.delimiter), NO_COLOR: '1' },
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    let fullStdout = '';
    let ndjsonBuf = '';
    let assistantCollected = '';
    let finalResultText = '';

    const onAbort = () => {
      try {
        child.kill('SIGTERM');
      } catch {
        // ignore
      }
    };
    signal.addEventListener('abort', onAbort);

    child.stdout.on('data', (buf: Buffer) => {
      const txt = buf.toString('utf8');
      fullStdout += txt;
      if (!streamJson) return;

      ndjsonBuf += txt;
      const lines = ndjsonBuf.split('\n');
      ndjsonBuf = lines.pop() || '';
      for (const l of lines) {
        const trimmed = l.trim();
        if (!trimmed) continue;
        const parsed = extractAssistantTextFromStreamJson(trimmed);
        if (parsed.assistantText) assistantCollected += parsed.assistantText;
        if (parsed.finalResult) finalResultText = parsed.finalResult;
      }
    });

    child.stderr.on('data', () => {
      // Logs CLI masqués
    });

    child.on('error', (err) => {
      signal.removeEventListener('abort', onAbort);
      reject(err);
    });

    child.on('close', () => {
      signal.removeEventListener('abort', onAbort);
      if (streamJson && ndjsonBuf.trim()) {
        const parsed = extractAssistantTextFromStreamJson(ndjsonBuf.trim());
        if (parsed.assistantText) assistantCollected += parsed.assistantText;
        if (parsed.finalResult) finalResultText = parsed.finalResult;
      }
      const results = extractEnrichedResults(finalResultText || assistantCollected || fullStdout);
      resolve(results);
    });
  });
}

export async function POST(req: Request) {
  if (!isLocalhostRequest(req)) {
    return NextResponse.json(
      { error: "L'enrichissement global est réservé à localhost." },
      { status: 403 }
    );
  }

  let body: { tool?: string; leads?: EnrichLeadInput[] };
  try {
    body = (await req.json()) as { tool?: string; leads?: EnrichLeadInput[] };
  } catch {
    return NextResponse.json({ error: 'Payload JSON invalide.' }, { status: 400 });
  }

  const tool = normalizeHarness(body.tool);
  const binary = resolveBinary(tool);
  if (!binary) {
    return NextResponse.json({ error: `Harness CLI "${tool}" introuvable sur cette machine.` }, { status: 404 });
  }

  const leads = Array.isArray(body.leads) ? body.leads.slice(0, 30) : [];
  if (leads.length === 0) {
    return NextResponse.json({ error: 'Aucune entreprise à enrichir.' }, { status: 400 });
  }

  const encoder = new TextEncoder();
  const CHUNK_SIZE = 5;

  const stream = new ReadableStream({
    async start(controller) {
      let closed = false;
      const sendEvent = (event: Record<string, unknown>) => {
        if (closed) return;
        try {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
        } catch {
          closed = true;
        }
      };

      const totalChunks = Math.ceil(leads.length / CHUNK_SIZE);
      sendEvent({
        type: 'start',
        tool,
        totalLeads: leads.length,
        totalChunks,
      });

      let processed = 0;
      let phonesFound = 0;
      let ceosFound = 0;

      try {
        for (let i = 0; i < leads.length; i += CHUNK_SIZE) {
          if (req.signal.aborted) break;
          const chunk = leads.slice(i, i + CHUNK_SIZE);
          const wave = Math.floor(i / CHUNK_SIZE) + 1;

          const items = await runHarnessChunk(tool, binary, chunk, req.signal);

          for (const item of items) {
            if (item.phone) phonesFound++;
            if (item.ceoName) ceosFound++;
          }
          processed += chunk.length;

          sendEvent({
            type: 'enriched',
            wave,
            totalChunks,
            processed,
            totalLeads: leads.length,
            items,
          });
        }

        sendEvent({
          type: 'done',
          tool,
          processed,
          phonesFound,
          ceosFound,
        });
      } catch (err) {
        if (!req.signal.aborted) {
          sendEvent({
            type: 'error',
            message: err instanceof Error ? err.message : "Erreur pendant l'enrichissement.",
          });
        }
      } finally {
        if (!closed) {
          closed = true;
          controller.close();
        }
      }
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
