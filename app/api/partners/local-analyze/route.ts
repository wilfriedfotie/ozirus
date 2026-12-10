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
import type { CompanyAiBrief } from '@/lib/partners/types';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function buildAnalyzePrompt(input: {
  company: string;
  sector: string;
  city: string;
  country: string;
  website: string;
  headcount: string;
  aiUseCase: string;
}): string {
  return `Tu es un stratège commercial B2B senior pour Ozirus Agency (agence IA : agents WhatsApp, automatisation devis/relances, qualification de leads, prise de RDV, intégration CRM sans refonte des outils existants).

Analyse cette entreprise cible avant que notre setter l'appelle ou lui écrive :
- Entreprise : ${input.company}
- Secteur : ${input.sector || 'Non précisé'}
- Ville / Pays : ${[input.city, input.country].filter(Boolean).join(', ') || 'France'}
- Site web : ${input.website || 'Non renseigné'}
- Effectif estimé : ${input.headcount || 'n.c.'}
- Piste IA initiale : ${input.aiUseCase || 'Aucune'}

Si un site web est indiqué ou trouvable, fais 1 ou 2 recherches rapides (WebSearch / WebFetch, sans lancer de sous-agent) pour connaître leur positionnement réel (services, spécialités, avis, organisation).

Retourne TA RÉPONSE sous forme d'un bloc \`\`\`json STRICT respectant exactement cette structure (en français, concret, direct, zéro blabla générique) :
\`\`\`json
{
  "sectorProblems": [
    "Problème métier concret #1 que ce secteur et cette entreprise rencontrent au quotidien",
    "Problème #2",
    "Problème #3",
    "Problème #4"
  ],
  "whatToKnow": [
    "Point clé #1 à connaître sur cette entreprise / ce métier avant d'appeler (vocabulaire, rythme, organisation, spécificité trouvée)",
    "Point clé #2",
    "Point clé #3"
  ],
  "howAiHelps": [
    "Cas d'usage IA concret #1 (ce que l'IA fait + gain tangible en temps/CA)",
    "Cas d'usage IA concret #2",
    "Cas d'usage IA concret #3"
  ],
  "approachAngles": [
    "Angle d'approche #1 (comment aborder le dirigeant sans sonner vendeur de tech)",
    "Angle d'approche #2",
    "Angle d'approche #3"
  ],
  "callOpener": "Une phrase d'accroche naturelle et personnalisée prête à dire au téléphone pour ${input.company}",
  "objections": [
    "Objection probable #1 → Réponse courte et efficace",
    "Objection probable #2 → Réponse courte et efficace"
  ],
  "emailIdeas": [
    {
      "angle": "Nom court de l'angle #1 (ex: Appels manqués atelier)",
      "subject": "Objet court et personnalisé pour ${input.company}",
      "body": "Corps d'email prêt à envoyer (max 90 mots, ton humain B2B, personnalisé pour ${input.company}, sans mention RGPD car elle est ajoutée séparément)"
    },
    {
      "angle": "Nom court de l'angle #2 (ex: Question directe ultra-courte)",
      "subject": "Objet court #2 pour ${input.company}",
      "body": "Corps d'email alternatif (max 70 mots, approche directe)"
    },
    {
      "angle": "Nom court de l'angle #3 (ex: Relances & CA récupéré)",
      "subject": "Objet court #3 pour ${input.company}",
      "body": "Corps d'email alternatif (max 90 mots, orienté résultat chiffré)"
    }
  ]
}
\`\`\`
Assure-toi que le JSON est valide.`;
}

function normalizeEmailIdeas(raw: unknown): CompanyAiBrief['emailIdeas'] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => {
      if (!item || typeof item !== 'object') return null;
      const obj = item as Record<string, unknown>;
      const subject = typeof obj.subject === 'string' ? obj.subject.trim() : '';
      const body = typeof obj.body === 'string' ? obj.body.trim() : '';
      const angle = typeof obj.angle === 'string' ? obj.angle.trim() : 'Idée email';
      if (!subject || !body) return null;
      return { angle, subject, body };
    })
    .filter((x): x is { angle: string; subject: string; body: string } => Boolean(x));
}

function extractBriefFromOutput(output: string): CompanyAiBrief | null {
  const blocks = Array.from(output.matchAll(/```(?:json)?\s*\n([\s\S]*?)```/gi));
  for (let i = blocks.length - 1; i >= 0; i--) {
    try {
      const parsed = JSON.parse(blocks[i][1].trim()) as Partial<CompanyAiBrief>;
      if (
        Array.isArray(parsed.sectorProblems) ||
        Array.isArray(parsed.howAiHelps) ||
        Array.isArray(parsed.approachAngles)
      ) {
        return {
          sectorProblems: Array.isArray(parsed.sectorProblems) ? parsed.sectorProblems.map(String) : [],
          whatToKnow: Array.isArray(parsed.whatToKnow) ? parsed.whatToKnow.map(String) : [],
          howAiHelps: Array.isArray(parsed.howAiHelps) ? parsed.howAiHelps.map(String) : [],
          approachAngles: Array.isArray(parsed.approachAngles) ? parsed.approachAngles.map(String) : [],
          callOpener: typeof parsed.callOpener === 'string' ? parsed.callOpener : undefined,
          objections: Array.isArray(parsed.objections) ? parsed.objections.map(String) : [],
          emailIdeas: normalizeEmailIdeas(parsed.emailIdeas),
        };
      }
    } catch {
      // try previous block
    }
  }
  const start = output.indexOf('{');
  const end = output.lastIndexOf('}');
  if (start !== -1 && end > start) {
    try {
      const parsed = JSON.parse(output.slice(start, end + 1)) as Partial<CompanyAiBrief>;
      if (Array.isArray(parsed.sectorProblems)) {
        return {
          sectorProblems: parsed.sectorProblems.map(String),
          whatToKnow: Array.isArray(parsed.whatToKnow) ? parsed.whatToKnow.map(String) : [],
          howAiHelps: Array.isArray(parsed.howAiHelps) ? parsed.howAiHelps.map(String) : [],
          approachAngles: Array.isArray(parsed.approachAngles) ? parsed.approachAngles.map(String) : [],
          callOpener: typeof parsed.callOpener === 'string' ? parsed.callOpener : undefined,
          objections: Array.isArray(parsed.objections) ? parsed.objections.map(String) : [],
          emailIdeas: normalizeEmailIdeas(parsed.emailIdeas),
        };
      }
    } catch {
      // ignore
    }
  }
  return null;
}

export async function POST(req: Request) {
  if (!isLocalhostRequest(req)) {
    return NextResponse.json(
      { error: "L'analyse locale est réservée à localhost." },
      { status: 403 }
    );
  }

  let body: Record<string, string>;
  try {
    body = (await req.json()) as Record<string, string>;
  } catch {
    return NextResponse.json({ error: 'Payload JSON invalide.' }, { status: 400 });
  }

  const tool = normalizeHarness(body.tool);
  const binary = resolveBinary(tool);
  if (!binary) {
    return NextResponse.json({ error: `Harness CLI "${tool}" introuvable sur cette machine.` }, { status: 404 });
  }

  const company = (body.company || '').trim();
  if (!company) {
    return NextResponse.json({ error: "Nom de l'entreprise requis." }, { status: 400 });
  }

  const prompt = buildAnalyzePrompt({
    company,
    sector: body.sector || '',
    city: body.city || '',
    country: body.country || 'France',
    website: body.website || '',
    headcount: body.headcount || '',
    aiUseCase: body.aiUseCase || '',
  });

  const { cmd, args, streamJson } = getCliCommand(tool, binary, prompt);
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    start(controller) {
      let closed = false;
      const sendEvent = (event: Record<string, unknown>) => {
        if (closed) return;
        try {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
        } catch {
          closed = true;
        }
      };

      sendEvent({ type: 'start', company, tool });

      const child = spawn(cmd, args, {
        cwd: process.cwd(),
        env: { ...process.env, PATH: buildSearchPaths().join(path.delimiter), NO_COLOR: '1' },
        stdio: ['ignore', 'pipe', 'pipe'],
      });

      let fullStdout = '';
      let assistantCollected = '';
      let finalResultText = '';
      let ndjsonBuf = '';

      const onAbort = () => {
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
        if (!streamJson) return;

        ndjsonBuf += text;
        const lines = ndjsonBuf.split('\n');
        ndjsonBuf = lines.pop() || '';
        for (const rawLine of lines) {
          const trimmed = rawLine.trim();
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
        req.signal.removeEventListener('abort', onAbort);
        sendEvent({ type: 'error', message: err.message });
        if (!closed) {
          closed = true;
          controller.close();
        }
      });

      child.on('close', (code) => {
        req.signal.removeEventListener('abort', onAbort);
        if (streamJson && ndjsonBuf.trim()) {
          const parsed = extractAssistantTextFromStreamJson(ndjsonBuf.trim());
          if (parsed.assistantText) assistantCollected += parsed.assistantText;
          if (parsed.finalResult) finalResultText = parsed.finalResult;
        }

        const rawOutput = finalResultText || assistantCollected || fullStdout;
        const brief = extractBriefFromOutput(rawOutput);

        sendEvent({
          type: 'done',
          exitCode: code ?? 0,
          tool,
          brief,
          rawMarkdown: !brief ? rawOutput : undefined,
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
