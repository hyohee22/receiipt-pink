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
      model: 'gemini-2.0-flash',
      contents: [
        {
          role: 'user',
          parts: [
            {
              inlineData: { mimeType, data: base64 },
            },
            {
              text: `이 영수증 이미지를 분석해서 아래 JSON 형식으로만 응답해주세요. 다른 텍스트 없이 JSON만 반환하세요.
{
  "merchant": "상호명",
  "amount": 총금액(숫자만),
  "date": "YYYY-MM-DD",
  "items": ["항목1", "항목2"]
}
- merchant: 가게/업체 이름
- amount: 총 결제 금액 (숫자만, 단위 제외)
- date: 결제 날짜 (읽을 수 없으면 오늘 날짜)
- items: 구매한 항목 목록
영수증이 아니거나 읽을 수 없으면 merchant를 "인식 불가"로 설정하세요.`,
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
      amount: typeof parsed.amount === 'number' ? parsed.amount : parseInt(parsed.amount) || 0,
      date: parsed.date || FALLBACK.date,
      items: Array.isArray(parsed.items) ? parsed.items : FALLBACK.items,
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
