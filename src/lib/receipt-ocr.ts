import { GoogleGenAI } from '@google/genai';

export interface OcrResult {
  merchant: string;
  amount: number;
  date: string;
  items: string[];
  error?: string;
}

const FALLBACK: OcrResult = {
  merchant: '스캔한 영수증',
  amount: 0,
  date: new Date().toISOString().split('T')[0],
  items: ['스캔 항목'],
};

function resizeImage(dataUrl: string, maxWidth = 1600): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      if (img.width <= maxWidth) {
        resolve(dataUrl);
        return;
      }
      const scale = maxWidth / img.width;
      const canvas = document.createElement('canvas');
      canvas.width = maxWidth;
      canvas.height = img.height * scale;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/jpeg', 0.92));
    };
    img.src = dataUrl;
  });
}

export async function recognizeReceipt(imageDataUrl: string): Promise<OcrResult> {
  const apiKey = getApiKey();
  if (!apiKey) return { ...FALLBACK, error: 'API 키가 설정되지 않았습니다' };

  try {
    const resized = await resizeImage(imageDataUrl);
    const ai = new GoogleGenAI({ apiKey });
    const base64 = resized.split(',')[1];
    const mimeType = resized.split(';')[0].split(':')[1] || 'image/jpeg';
    const today = new Date().toISOString().split('T')[0];

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [
        {
          role: 'user',
          parts: [
            {
              inlineData: { mimeType, data: base64 },
            },
            {
              text: `You are a receipt OCR system. Carefully read ALL text in this receipt image.

Step 1: Read every line of text visible in the image.
Step 2: Identify the store/merchant name (usually at the top, in large text).
Step 3: Find the total payment amount (look for keywords: 합계, 총액, 결제금액, 총합계, Total, 받을금액, 청구금액, 카드승인금액 — pick the final/largest total).
Step 4: Find the date (look for keywords: 날짜, 일시, date, or date-like patterns like 2024-01-15 or 2024.01.15 or 24/01/15).
Step 5: List purchased items (product names, menu items).

Respond with ONLY this JSON, no other text:
{"merchant":"store name","amount":number,"date":"YYYY-MM-DD","items":["item1","item2"]}

Rules:
- merchant: The store/business name exactly as printed. Korean name preferred if available.
- amount: Final total as a plain number. No commas, no currency symbol. If multiple totals exist, use the final payment amount.
- date: Format as YYYY-MM-DD. If only partial date, fill in reasonable values. If no date found, use "${today}".
- items: Array of purchased item names. Exclude quantities and prices from item names.
- If the image is not a receipt or is unreadable, return: {"merchant":"인식 불가","amount":0,"date":"${today}","items":[]}`,
            },
          ],
        },
      ],
    });

    let text = '';
    try {
      text = response.text ?? '';
    } catch {
      const candidate = response.candidates?.[0];
      if (candidate?.content?.parts) {
        text = candidate.content.parts.map((p: { text?: string }) => p.text ?? '').join('');
      }
    }

    if (!text) {
      return { ...FALLBACK, error: 'API 응답이 비어있습니다. 응답: ' + JSON.stringify(response).slice(0, 200) };
    }

    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return { ...FALLBACK, error: 'JSON 파싱 실패. 원본: ' + text.slice(0, 200) };
    }

    const parsed = JSON.parse(jsonMatch[0]);
    return {
      merchant: parsed.merchant || FALLBACK.merchant,
      amount: typeof parsed.amount === 'number' ? parsed.amount : parseInt(String(parsed.amount).replace(/[^0-9]/g, '')) || 0,
      date: parsed.date || FALLBACK.date,
      items: Array.isArray(parsed.items) && parsed.items.length > 0 ? parsed.items : FALLBACK.items,
    };
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    console.error('Receipt OCR error:', e);
    return { ...FALLBACK, error: msg };
  }
}

const STORAGE_KEY = 'rec_log_gemini_key';

export function getApiKey(): string | null {
  return localStorage.getItem(STORAGE_KEY);
}

export function setApiKey(key: string) {
  localStorage.setItem(STORAGE_KEY, key);
}

export function hasApiKey(): boolean {
  return !!localStorage.getItem(STORAGE_KEY);
}
