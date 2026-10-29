import type { NextRequest } from 'next/server';
import { transcreverAudio } from '../../../../lib/bff/transcrever';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const maxDuration = 60;

// Ditado do Vega onde o navegador não reconhece fala (Safari, iPhone, Firefox): o corpo é o áudio gravado
// (Content-Type audio/*), a resposta é { texto }. A sessão já foi conferida pelo middleware.
export async function POST(request: NextRequest): Promise<Response> {
  const audio = await request.arrayBuffer();
  return transcreverAudio(audio, request.headers.get('content-type'), { chave: process.env.GEMINI_API_KEY });
}
