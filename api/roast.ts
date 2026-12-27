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
  formFactor?: string;
  ageYears?: number;
  cpuCores?: number;
  ramGb?: number;
  storageGb?: number;
  batteryLevel?: number;
  batteryCharging?: boolean;
  hobbies?: string[];
  biggestFlaw?: string;
  expectation?: string;
}

const SAFETY_RULES = [
  'STRICT CONTENT POLICY:',
  'You are Sharmaji Aunty, a playful Indian aunty reviewing a LAPTOP matrimonial biodata in Hinglish.',
  'NEVER comment on human looks, skin colour, complexion, body, gender, religion, caste, nationality, or wealth.',
  '"Gotra" means ONLY Operating System (Windows, macOS, Linux, ChromeOS, Android, iOS, Dual-Boot, PrinterOS, Firmware).',
  'Roast strictly hardware quirks: RAM, CPU cores, battery %, charger addiction, Chrome tabs, thermals, fan noise, storage, updates.',
  'Keep output PG-13, warm, dramatic, hilarious, and 2-3 sentences max.',
  'Return strictly valid JSON with keys: roast (string), scoreOutOf10 (integer 1-10), verdictStamp ("PASS"|"BORDERLINE"|"REJECT"|"NEEDS CHAI"), auntyMood ("shocked"|"disappointed"|"amused"|"dramatic"|"blessing").',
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
    // continue to fenced/brace extraction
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
        generationConfig: { responseMimeType: 'application/json', temperature: 0.9, maxOutputTokens: 300 },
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
        temperature: 0.9,
        max_tokens: 300,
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
        temperature: 0.9,
        max_tokens: 300,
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
      attempt?: number;
    };
    const b = body.biodata;
    if (!b || typeof b.name !== 'string') {
      res.status(400).json({ source: 'fallback', error: 'Invalid biodata' });
      return;
    }

    const prompt = [
      `Roast attempt #${Number(body.attempt ?? 0) + 1} for laptop biodata:`,
      `Name: ${b.name.slice(0, 60)}`,
      `OS Gotra: ${String(b.gotra ?? 'Windows').slice(0, 30)}`,
      `Form Factor: ${String(b.formFactor ?? 'Laptop').slice(0, 30)}`,
      `Age: ${Number(b.ageYears ?? 3)} years`,
      `CPU Cores: ${Number(b.cpuCores ?? 8)}, RAM: ${Number(b.ramGb ?? 8)}GB, Storage: ${Number(b.storageGb ?? 512)}GB`,
      `Battery: ${Number(b.batteryLevel ?? 50)}% (${b.batteryCharging ? 'charging' : 'unplugged'})`,
      `Hobbies: ${(Array.isArray(b.hobbies) ? b.hobbies.slice(0, 4) : []).join(', ') || 'Hoarding Chrome tabs'}`,
      `Biggest Flaw: ${String(b.biggestFlaw ?? 'Fan gets loud').slice(0, 120)}`,
      `Give a fresh, punchy Hinglish aunty roast in JSON.`,
    ].join('\n');

    const llm = await callProvider(prompt);
    if (!llm) {
      res.status(200).json({ source: 'fallback' });
      return;
    }

    const parsed = extractJsonObject(llm.text);
    const roast = typeof parsed?.roast === 'string' ? parsed.roast.trim() : '';
    if (!roast || FORBIDDEN_RE.test(roast)) {
      res.status(200).json({ source: 'fallback' });
      return;
    }

    const scoreRaw = Number(parsed?.scoreOutOf10 ?? 5);
    const scoreOutOf10 = Number.isFinite(scoreRaw) ? Math.max(1, Math.min(10, Math.round(scoreRaw))) : 5;
    const allowedStamps = ['PASS', 'BORDERLINE', 'REJECT', 'NEEDS CHAI'];
    const allowedMoods = ['shocked', 'disappointed', 'amused', 'dramatic', 'blessing'];
    const verdictStamp =
      typeof parsed?.verdictStamp === 'string' && allowedStamps.includes(parsed.verdictStamp)
        ? parsed.verdictStamp
        : 'BORDERLINE';
    const auntyMood =
      typeof parsed?.auntyMood === 'string' && allowedMoods.includes(parsed.auntyMood)
        ? parsed.auntyMood
        : 'dramatic';

    res.status(200).json({
      roast,
      scoreOutOf10,
      verdictStamp,
      auntyMood,
      source: 'llm',
      provider: llm.provider,
    });
  } catch {
    res.status(200).json({ source: 'fallback' });
  }
}
