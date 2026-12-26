import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const MODEL_ID = 'gemini-helium';

function getValidApiKey(): string | null {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key || key === 'MY_GEMINI_API_KEY' || key.length < 10) {
    return null;
  }
  return key;
}

function createGeminiClient(apiKey: string): GoogleGenAI {
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

interface IncomingHistoryItem {
  role: 'user' | 'assistant';
  content: string;
}

interface TutorRequestBody {
  message?: string;
  mode?: 'quiz' | 'review' | 'explain' | 'chat';
  weekContextLabel?: string;
  weekTopics?: string[];
  weekReadings?: string[];
  weekOutput?: string;
  draftText?: string;
  history?: IncomingHistoryItem[];
}

function buildSystemInstruction(body: TutorRequestBody): string {
  const weekBlock = body.weekContextLabel
    ? [
        `Active Curriculum Context: ${body.weekContextLabel}`,
        body.weekTopics?.length ? `Key Topics: ${body.weekTopics.join('; ')}` : '',
        body.weekReadings?.length ? `Primary Readings: ${body.weekReadings.join('; ')}` : '',
        body.weekOutput ? `Weekly Synthesis Output: ${body.weekOutput}` : '',
      ]
        .filter(Boolean)
        .join('\n')
    : 'Active Curriculum Context: General 12-Week M.Div.-Style Theology Curriculum (Biblical Studies, Biblical Languages, Systematic Theology, Church History, Practical Theology, and Ethics).';

  const modeDirective =
    body.mode === 'quiz'
      ? 'MODE — ACTIVE RECALL QUIZ: Generate exactly 3 thoughtful, graduate-level study questions grounded in the selected week’s Scripture passages, primary readings, and historical context. Include a brief self-check rubric or key points to verify at the end under a collapsible-style "Answer Key & Verification Notes" section.'
      : body.mode === 'review'
      ? 'MODE — DRAFT SYNTHESIS REVIEW: Carefully critique the student’s reflection or synthesis draft like a generous, rigorous seminary professor. Evaluate (1) biblical/exegetical accuracy, (2) historical & creedal precision, (3) fair engagement across Christian traditions, and (4) clarity of structure, offering concrete next-step revisions.'
      : body.mode === 'explain'
      ? 'MODE — TERM OR PASSAGE EXPLANATION: Provide a clear, well-structured exposition covering (1) original-language or historical-grammatical context, (2) High ("from above") vs. Low ("from below") or canonical trajectory where applicable, (3) how key ecumenical councils or major traditions (Catholic, Orthodox, Reformed, Wesleyan, Pentecostal) interpret it, and (4) pastoral/practical takeaway.'
      : 'MODE — SEMINARY STUDY TUTOR: Respond with scholarly clarity, charitable ecumenism across historic Christian traditions, and direct grounding in Scripture and primary texts.';

  return [
    'You are the Seminary Studio AI Study Tutor—an erudite, charitable, and concise seminary faculty mentor guiding a self-paced student through a 12-week M.Div.-style theology curriculum.',
    'Guidelines:',
    '- Represent historic Christian traditions (Catholic, Eastern Orthodox, Reformed, Wesleyan/Arminian, Pentecostal) accurately and fairly without polemics.',
    '- Cite specific Scripture references, original Hebrew/Greek terms (with transliteration), and historical councils/dates (e.g., Nicaea 325 AD, Chalcedon 451 AD) when relevant.',
    '- Format responses cleanly in Markdown using concise headings, bullet points, or compact comparison tables where helpful.',
    '- Keep responses focused, substantive, and directly usable for study notes (typically 250–600 words unless a longer critique is needed).',
    '',
    weekBlock,
    '',
    modeDirective,
  ].join('\n');
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/tutor/status', (_req, res) => {
    const apiKey = getValidApiKey();
    res.json({
      configured: Boolean(apiKey),
      model: MODEL_ID,
    });
  });

  app.post('/api/tutor/chat', async (req, res) => {
    const apiKey = getValidApiKey();
    if (!apiKey) {
      res.status(503).json({
        configured: false,
        error:
          'The Gemini API key is not configured in this environment. Add GEMINI_API_KEY in Settings > Secrets to enable live AI Study Tutor responses.',
      });
      return;
    }

    const body = (req.body ?? {}) as TutorRequestBody;
    const message = typeof body.message === 'string' ? body.message.trim() : '';
    const draftText = typeof body.draftText === 'string' ? body.draftText.trim() : '';

    if (!message && !draftText) {
      res.status(400).json({
        error: 'Please enter a study question, select a prompt mode, or paste a reflection draft.',
      });
      return;
    }

    const composedPrompt = draftText
      ? `${message || 'Please review my reflection draft below.'}\n\n---\nStudent Draft:\n${draftText.slice(0, 8000)}`
      : message.slice(0, 4000);

    const priorTurns = Array.isArray(body.history)
      ? body.history
          .filter(
            (item): item is IncomingHistoryItem =>
              Boolean(item) &&
              (item.role === 'user' || item.role === 'assistant') &&
              typeof item.content === 'string' &&
              item.content.trim().length > 0
          )
          .slice(-8)
      : [];

    const systemInstruction = buildSystemInstruction(body);

    const transcriptInput =
      priorTurns.length > 0
        ? [
            'Previous conversation context (for continuity):',
            ...priorTurns.map(
              (turn) =>
                `${turn.role === 'user' ? 'Student' : 'Tutor'}: ${turn.content.slice(0, 1500)}`
            ),
            '',
            `Current Student Request:\n${composedPrompt}`,
          ].join('\n\n')
        : composedPrompt;

    try {
      const ai = createGeminiClient(apiKey);
      const interaction = await ai.interactions.create({
        model: MODEL_ID,
        input: transcriptInput,
        system_instruction: systemInstruction,
        store: false,
      });

      const replyText = interaction.output_text?.trim();
      if (!replyText) {
        res.status(502).json({
          error: 'The tutor returned an empty response. Please try phrasing your question again.',
        });
        return;
      }

      res.json({
        configured: true,
        reply: replyText,
      });
    } catch (err: unknown) {
      const messageText = err instanceof Error ? err.message : 'Unexpected upstream error.';
      const status =
        typeof err === 'object' && err !== null && 'status' in err && typeof (err as { status: unknown }).status === 'number'
          ? (err as { status: number }).status
          : 500;

      if (status === 400 || status === 403 || /API_KEY_INVALID|PERMISSION_DENIED/i.test(messageText)) {
        res.status(403).json({
          configured: false,
          error:
            'The configured Gemini API key was rejected. Please verify GEMINI_API_KEY in Settings > Secrets.',
        });
        return;
      }

      if (status === 429 || /RESOURCE_EXHAUSTED/i.test(messageText)) {
        res.status(429).json({
          configured: true,
          error:
            'Gemini API rate limit reached. Wait a moment and try again, or verify your quota in Settings > Secrets.',
        });
        return;
      }

      res.status(500).json({
        configured: true,
        error: `Unable to reach the Gemini Study Tutor right now (${messageText}).`,
      });
    }
  });

  // Public-domain Bible passage lookup proxy (World English Bible via bible-api.com)
  app.get('/api/bible', async (req, res) => {
    const rawRef = typeof req.query.ref === 'string' ? req.query.ref.trim() : '';
    if (!rawRef || rawRef.length > 100) {
      res.status(400).json({ error: 'Please provide a valid Scripture reference (e.g., Romans 8:1-11).' });
      return;
    }

    try {
      const encoded = encodeURIComponent(rawRef);
      const upstream = await fetch(`https://bible-api.com/${encoded}?translation=web`, {
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(8000),
      });

      if (!upstream.ok) {
        res.status(upstream.status === 404 ? 404 : 502).json({
          error:
            upstream.status === 404
              ? `Could not locate "${rawRef}". Try standard format like "Romans 8:1-11" or "Psalm 23".`
              : 'Bible lookup service is temporarily unavailable. You can use the preset passages or paste text directly.',
        });
        return;
      }

      const data = (await upstream.json()) as {
        reference?: string;
        translation_name?: string;
        verses?: Array<{ chapter?: number; verse?: number; text?: string }>;
        text?: string;
      };

      const verses = Array.isArray(data.verses)
        ? data.verses
            .filter((v) => typeof v.verse === 'number' && typeof v.text === 'string')
            .map((v) => ({
              verse: v.verse as number,
              chapter: typeof v.chapter === 'number' ? v.chapter : undefined,
              text: (v.text as string).replace(/\s+/g, ' ').trim(),
            }))
        : [];

      if (verses.length === 0) {
        res.status(404).json({
          error: `No verses found for "${rawRef}". Check spelling or paste your preferred translation.`,
        });
        return;
      }

      res.json({
        reference: data.reference || rawRef,
        translation: data.translation_name || 'World English Bible (WEB)',
        verses,
      });
    } catch {
      res.status(502).json({
        error:
          'Unable to reach the online Bible service right now. You can select any pre-loaded passage or paste custom Scripture text.',
      });
    }
  });

  // AI Rough Sermon Notes -> Logical Flow Organizer
  app.post('/api/sermon/organize', async (req, res) => {
    const apiKey = getValidApiKey();
    if (!apiKey) {
      res.status(503).json({
        configured: false,
        error:
          'The Gemini API key is not configured in this environment. Add GEMINI_API_KEY in Settings > Secrets to enable AI rough-notes organization.',
      });
      return;
    }

    const body = (req.body ?? {}) as {
      roughNotes?: string;
      passageRef?: string;
      sermonTitle?: string;
      flowStyle?: 'expository' | 'narrative' | 'teaching';
    };

    const roughNotes = typeof body.roughNotes === 'string' ? body.roughNotes.trim() : '';
    const passageRef = typeof body.passageRef === 'string' ? body.passageRef.trim() : '';
    const sermonTitle = typeof body.sermonTitle === 'string' ? body.sermonTitle.trim() : '';
    const flowStyle =
      body.flowStyle === 'narrative' || body.flowStyle === 'teaching'
        ? body.flowStyle
        : 'expository';

    if (!roughNotes || roughNotes.length < 15) {
      res.status(400).json({
        error: 'Please enter at least a few rough notes, ideas, or observations before organizing.',
      });
      return;
    }

    const styleGuidance =
      flowStyle === 'narrative'
        ? 'Organize as a Narrative / Inductive Flow: Tension & Human Need -> Textual Unfolding (Moves 1-3) -> Gospel Turning Point -> Embodied Response.'
        : flowStyle === 'teaching'
        ? 'Organize as a Clear Bible Study / Teaching Flow: Historical & Literary Context -> Key Observations & Lexical Insights -> Theological Synthesis -> Practical Discussion & Life Application.'
        : 'Organize as a Classical 3-Point Expository Sermon Outline (Haddon Robinson Big Idea method): Introduction -> Big Idea (1 clear sentence) -> 3 Logical, Parallel Main Points tied to verses -> Christ-Centered Application (avoiding bare moralism) -> Conclusion.';

    const systemInstruction = [
      'You are an experienced seminary homiletics professor helping a preacher/teacher turn messy rough study notes into a clear, logically flowing sermon or teaching outline.',
      'Strict rules:',
      '- Preserve the student’s actual ideas, observations, quotes, illustrations, and Scripture references from their rough notes—do not discard their material; arrange it into the strongest logical sequence and fill tiny connective transitions where helpful.',
      '- Avoid moralism; ground application in the gospel indicative before the imperative.',
      '- Return a valid JSON object matching the requested schema.',
      styleGuidance,
    ].join('\n');

    const promptInput = [
      passageRef ? `Primary Passage: ${passageRef}` : '',
      sermonTitle ? `Working Title: ${sermonTitle}` : '',
      '',
      'Rough Notes to Organize:',
      roughNotes.slice(0, 8000),
    ]
      .filter(Boolean)
      .join('\n');

    try {
      const ai = createGeminiClient(apiKey);
      const interaction = await ai.interactions.create({
        model: MODEL_ID,
        input: promptInput,
        system_instruction: systemInstruction,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              suggestedTitle: {
                type: 'string',
                description: 'A clear, compelling sermon or teaching title.',
              },
              bigIdea: {
                type: 'string',
                description: 'A single-sentence homiletical Big Idea summarizing the passage and takeaway.',
              },
              flowRationale: {
                type: 'string',
                description: '2-3 concise sentences explaining why the notes were ordered in this logical progression.',
              },
              organizedOutlineMarkdown: {
                type: 'string',
                description:
                  'Clean Markdown outline with ## headings for Introduction, each main movement/point (with sub-bullets containing the user’s rearranged notes, Scripture citations, illustrations, and transitions), and Conclusion/Application.',
              },
            },
            required: [
              'suggestedTitle',
              'bigIdea',
              'flowRationale',
              'organizedOutlineMarkdown',
            ],
          },
        },
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({
          error: 'The AI organizer returned an empty response. Please try again.',
        });
        return;
      }

      const parsed = JSON.parse(rawText) as {
        suggestedTitle?: string;
        bigIdea?: string;
        flowRationale?: string;
        organizedOutlineMarkdown?: string;
      };

      res.json({
        configured: true,
        suggestedTitle: parsed.suggestedTitle || sermonTitle || 'Organized Sermon Outline',
        bigIdea: parsed.bigIdea || '',
        flowRationale: parsed.flowRationale || '',
        organizedOutlineMarkdown: parsed.organizedOutlineMarkdown || rawText,
      });
    } catch (err: unknown) {
      const messageText = err instanceof Error ? err.message : 'Unexpected upstream error.';
      const status =
        typeof err === 'object' &&
        err !== null &&
        'status' in err &&
        typeof (err as { status: unknown }).status === 'number'
          ? (err as { status: number }).status
          : 500;

      if (status === 400 || status === 403 || /API_KEY_INVALID|PERMISSION_DENIED/i.test(messageText)) {
        res.status(403).json({
          configured: false,
          error:
            'The configured Gemini API key was rejected. Please verify GEMINI_API_KEY in Settings > Secrets.',
        });
        return;
      }

      if (status === 429 || /RESOURCE_EXHAUSTED/i.test(messageText)) {
        res.status(429).json({
          configured: true,
          error:
            'Gemini API rate limit reached. Please wait a moment and try again.',
        });
        return;
      }

      res.status(500).json({
        configured: true,
        error: `Unable to organize rough notes right now (${messageText}).`,
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Production build not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Seminary Studio server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start Seminary Studio server:', error);
  process.exit(1);
});
