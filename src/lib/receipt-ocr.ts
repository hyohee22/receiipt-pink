import { GoogleGenAI } from '@google/genai';

interface OcrResult {
  merchant: string;
  amount: number;
  date: string;
  items: string[];
}

const FALLBACK: OcrResult = {
  merchant: '스캔한 영수증',
  amount: 0,
  date: new Date().toISOString().split('T')[0],
  items: ['스캔 항목'],
};

export async function recognizeReceipt(imageDataUrl: string): Promise<OcrResult> {
  const apiKey = getApiKey();
  if (!apiKey) return FALLBACK;

  try {
    const ai = new GoogleGenAI({ apiKey });
    const base64 = imageDataUrl.split(',')[1];
    const mimeType = imageDataUrl.split(';')[0].split(':')[1] || 'image/jpeg';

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
- date: Format as YYYY-MM-DD. If only partial date, fill in reasonable values. If no date found, use "${new Date().toISOString().split('T')[0]}".
- items: Array of purchased item names. Exclude quantities and prices from item names.
- If the image is not a receipt or is unreadable, return: {"merchant":"인식 불가","amount":0,"date":"${new Date().toISOString().split('T')[0]}","items":[]}`,
            },
          ],
        },
      ],
    });

    const text = response.text?.() ?? '';
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return FALLBACK;

    const parsed = JSON.parse(jsonMatch[0]);
    return {
      merchant: parsed.merchant || FALLBACK.merchant,
      amount: typeof parsed.amount === 'number' ? parsed.amount : parseInt(String(parsed.amount).replace(/[^0-9]/g, '')) || 0,
      date: parsed.date || FALLBACK.date,
      items: Array.isArray(parsed.items) && parsed.items.length > 0 ? parsed.items : FALLBACK.items,
    };
  } catch {
    return FALLBACK;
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
