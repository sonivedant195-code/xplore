interface ApiReq {
  method?: string;
  body?: unknown;
}

interface ApiRes {
  setHeader: (name: string, value: string) => void;
  status: (code: number) => ApiRes;
  json: (payload: unknown) => void;
  end: () => void;
}

interface BiodataInput {
  name?: string;
  gotra?: string;
  ramGb?: number;
  storageGb?: number;
  batteryLevel?: number;
}

const SAFETY_RULES = [
  'STRICT CONTENT POLICY:',
  'You are the neighbourhood gossip aunty on Rishta.exe, starting every rumour with "Maine suna hai..." in Hinglish.',
  'Talk STRICTLY about laptop/hardware habits (Chrome tabs, low battery, Recycle Bin clutter, pending OS updates, loud cooling fans, charger addiction).',
  'NEVER comment on human looks, skin colour, complexion, body, gender, religion, caste, nationality, or wealth.',
  'Keep the rumour funny, affectionate, PG-13, and 1-2 short sentences.',
  'Return strictly valid JSON with keys: rumour (string), intensity ("Mild Chai"|"Hot Tea"|"Mohalla Breaking News"), topic ("battery"|"tabs"|"storage"|"updates"|"thermals"|"charger").',
].join('\n');

const FORBIDDEN_RE =
  /\b(skin\s*colou?r|complexion|caste|jaati|brahmin|kshatriya|dalit|hindu|muslim|christian|sikh|religion|gender|sexist|ugly|fat|obese|badsurat|kaali|kaala|gori|gora|slut|whore|fuck|shit|suicide)\b/i;

function setCors(res: ApiRes): void {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

function extractJsonObject(text: string): Record<string, unknown> | null {
  try {
    const direct = JSON.parse(text) as unknown;
    if (direct && typeof direct === 'object' && !Array.isArray(direct)) {
      return direct as Record<string, unknown>;
    }
  } catch {
    // continue
  }
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) return null;
  try {
    const parsed = JSON.parse(match[0]) as unknown;
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>;
    }
  } catch {
    return null;
  }
  return null;
}

async function callProvider(prompt: string): Promise<{ text: string; provider: string } | null> {
  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  const groqKey = process.env.GROQ_API_KEY?.trim();
  const openaiKey = process.env.OPENAI_API_KEY?.trim();

  if (geminiKey) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(geminiKey)}`;
    const r = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SAFETY_RULES }] },
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: 'application/json', temperature: 0.95, maxOutputTokens: 200 },
      }),
    });
    if (r.ok) {
      const data = (await r.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text) return { text, provider: 'Gemini Flash' };
    }
  }

  if (groqKey) {
    const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${groqKey}`,
      },
      body: JSON.stringify({
        model: 'llama-3.1-8b-instant',
        messages: [
          { role: 'system', content: SAFETY_RULES },
          { role: 'user', content: prompt },
        ],
        response_format: { type: 'json_object' },
        temperature: 0.95,
        max_tokens: 200,
      }),
    });
    if (r.ok) {
      const data = (await r.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const text = data.choices?.[0]?.message?.content;
      if (text) return { text, provider: 'Groq Llama' };
    }
  }

  if (openaiKey) {
    const r = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${openaiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: SAFETY_RULES },
          { role: 'user', content: prompt },
        ],
        response_format: { type: 'json_object' },
        temperature: 0.95,
        max_tokens: 200,
      }),
    });
    if (r.ok) {
      const data = (await r.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const text = data.choices?.[0]?.message?.content;
      if (text) return { text, provider: 'OpenAI GPT-4o-mini' };
    }
  }

  return null;
}

export default async function handler(req: ApiReq, res: ApiRes): Promise<void> {
  setCors(res);
  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  try {
    const rawBody = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    const body = (rawBody && typeof rawBody === 'object' ? rawBody : {}) as {
      biodata?: BiodataInput;
      moment?: string;
      partner?: BiodataInput;
      score?: number;
    };
    const b = body.biodata;
    if (!b || typeof b.name !== 'string') {
      res.status(400).json({ source: 'fallback', error: 'Invalid biodata' });
      return;
    }

    const prompt = [
      `Trigger moment: ${String(body.moment ?? 'manual').slice(0, 30)}`,
      `Laptop: ${b.name.slice(0, 60)} (${String(b.gotra ?? 'Windows').slice(0, 20)}, ${Number(b.ramGb ?? 8)}GB RAM, ${Number(b.storageGb ?? 512)}GB storage, ${Number(b.batteryLevel ?? 50)}% battery)`,
      body.partner?.name ? `Partner laptop: ${body.partner.name.slice(0, 60)}` : '',
      typeof body.score === 'number' ? `Kundli score: ${body.score}/36` : '',
      `Create one hilarious "Maine suna hai..." rumour strictly about the laptop(s).`,
    ]
      .filter(Boolean)
      .join('\n');

    const llm = await callProvider(prompt);
    if (!llm) {
      res.status(200).json({ source: 'fallback' });
      return;
    }

    const parsed = extractJsonObject(llm.text);
    const rumour = typeof parsed?.rumour === 'string' ? parsed.rumour.trim() : '';
    if (!rumour || FORBIDDEN_RE.test(rumour)) {
      res.status(200).json({ source: 'fallback' });
      return;
    }

    const allowedIntensities = ['Mild Chai', 'Hot Tea', 'Mohalla Breaking News'];
    const allowedTopics = ['battery', 'tabs', 'storage', 'updates', 'thermals', 'charger'];
    const intensity =
      typeof parsed?.intensity === 'string' && allowedIntensities.includes(parsed.intensity)
        ? parsed.intensity
        : 'Hot Tea';
    const topic =
      typeof parsed?.topic === 'string' && allowedTopics.includes(parsed.topic)
        ? parsed.topic
        : 'tabs';

    res.status(200).json({
      rumour,
      intensity,
      topic,
      source: 'llm',
      provider: llm.provider,
    });
  } catch {
    res.status(200).json({ source: 'fallback' });
  }
}
