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

const SAFETY_RULES = [
  'STRICT CONTENT POLICY:',
  'You roleplay an Indian wedding family committee (mamaji, buaji, chachaji, fufaji) playfully negotiating TECH SHAGUN (RAM, SSD, chargers, thermal paste, warranty) for a LAPTOP marriage in Hinglish.',
  'NEVER comment on human looks, skin colour, complexion, body, gender, religion, caste, nationality, or real-world dowry harm.',
  'Every item and joke must strictly be hilarious laptop hardware or masala chai.',
  'Return strictly valid JSON with keys: relativeId ("mamaji"|"buaji"|"chachaji"|"fufaji"), text (string, 1-2 short punchy sentences), moodDelta (integer -30 to +20), dealDelta (integer -15 to +30), grantedItem (optional string hardware gift).',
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
        generationConfig: { responseMimeType: 'application/json', temperature: 0.9, maxOutputTokens: 240 },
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
        max_tokens: 240,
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
        max_tokens: 240,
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
      round?: number;
      choice?: { label?: string; tone?: string };
      customText?: string;
      partnerA?: { name?: string };
      partnerB?: { name?: string };
      fufaMood?: number;
      dealScore?: number;
    };

    const round = Number(body.round ?? 1);
    const defaultSpeaker = round === 1 ? 'mamaji' : round === 2 ? 'buaji' : round === 3 ? 'chachaji' : 'fufaji';
    const prompt = [
      `Round: ${round}/4 (expected speaker: ${defaultSpeaker})`,
      `Couple: ${String(body.partnerA?.name ?? 'Laptop A').slice(0, 50)} × ${String(body.partnerB?.name ?? 'Laptop B').slice(0, 50)}`,
      `Current Fufaji mood: ${Number(body.fufaMood ?? 70)}/100, Deal score: ${Number(body.dealScore ?? 20)}/100`,
      `User choice: "${String(body.choice?.label ?? 'Offer chai').slice(0, 120)}" (tone: ${String(body.choice?.tone ?? 'charming')})`,
      body.customText ? `User custom reply: "${String(body.customText).slice(0, 120)}"` : '',
      `Respond in character as ${defaultSpeaker} in JSON.`,
    ]
      .filter(Boolean)
      .join('\n');

    const llm = await callProvider(prompt);
    if (!llm) {
      res.status(200).json({ source: 'fallback' });
      return;
    }

    const parsed = extractJsonObject(llm.text);
    const text = typeof parsed?.text === 'string' ? parsed.text.trim() : '';
    if (!text || FORBIDDEN_RE.test(text)) {
      res.status(200).json({ source: 'fallback' });
      return;
    }

    const allowedRelatives = ['mamaji', 'buaji', 'chachaji', 'fufaji'];
    const relativeId =
      typeof parsed?.relativeId === 'string' && allowedRelatives.includes(parsed.relativeId)
        ? parsed.relativeId
        : defaultSpeaker;

    const moodDelta = Math.max(-35, Math.min(25, Math.round(Number(parsed?.moodDelta ?? 0)) || 0));
    const dealDelta = Math.max(-20, Math.min(35, Math.round(Number(parsed?.dealDelta ?? 0)) || 0));
    const grantedItem =
      typeof parsed?.grantedItem === 'string' && parsed.grantedItem.trim().length > 0 && !FORBIDDEN_RE.test(parsed.grantedItem)
        ? parsed.grantedItem.trim().slice(0, 80)
        : undefined;

    res.status(200).json({
      relativeId,
      text,
      moodDelta,
      dealDelta,
      grantedItem,
      source: 'llm',
      provider: llm.provider,
    });
  } catch {
    res.status(200).json({ source: 'fallback' });
  }
}
