import type { Request, Response } from 'express';

function normalizePlate(text: string): string {
  return text
    .toUpperCase()
    .replace(/[^A-Z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const INDONESIAN_PLATE_REGEX = /^[A-Z]{1,2}\s?\d{1,4}\s?[A-Z]{1,3}$/;

export async function ocrPlate(req: Request, res: Response) {
  const start = Date.now();

  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return res.status(503).json({ error: 'OCR service not configured. Set GROQ_API_KEY in .env' });
  }

  try {
    const base64 = req.file.buffer.toString('base64');
    const mimeType = req.file.mimetype;

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      signal: AbortSignal.timeout(15000),
      body: JSON.stringify({
        model: 'meta-llama/llama-4-scout-17b-16e-instruct',
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: 'Extract the license plate number from this image. Respond with ONLY the plate text, nothing else. If you cannot determine the plate, respond with "UNKNOWN".',
              },
              {
                type: 'image_url',
                image_url: { url: `data:${mimeType};base64,${base64}` },
              },
            ],
          },
        ],
        max_tokens: 50,
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      console.error('Groq error:', err);
      return res.status(502).json({ error: 'OCR provider error' });
    }

    const data = (await response.json()) as {
      choices: { message: { content: string } }[];
    };

    const raw = data.choices[0]?.message?.content?.trim() ?? '';

    if (!raw || raw.toUpperCase() === 'UNKNOWN') {
      return res.status(422).json({ error: 'Plate could not be determined', plate_text: null });
    }

    const plate_text = normalizePlate(raw);
    const isValid = INDONESIAN_PLATE_REGEX.test(plate_text);
    const processing_ms = Date.now() - start;

    res.json({
      plate_text,
      confidence: isValid ? 0.9 : 0.5,
      provider: 'groq-vision',
      processing_ms,
    });
  } catch (err: unknown) {
    if (err instanceof Error && err.name === 'TimeoutError') {
      return res.status(504).json({ error: 'OCR provider timeout' });
    }
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
}
