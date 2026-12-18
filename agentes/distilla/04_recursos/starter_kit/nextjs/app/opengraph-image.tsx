import { ImageResponse } from 'next/og';
import { site } from '@/lib/site';

// Imagem OG 1200x630 gerada no build (sem arquivo binário no repo). Troque por public/og.jpg se preferir arte pronta:
// nesse caso apague este arquivo e adicione `openGraph.images` no metadata do layout.
export const alt = site.name;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: 80,
          // troque as cores pelas da marca
          background: 'linear-gradient(135deg, #0b0b0f 0%, #1c2a4d 100%)',
          color: '#ececf1',
        }}
      >
        <div style={{ fontSize: 40, color: '#8fb0ff' }}>{site.name}</div>
        <div style={{ fontSize: 72, fontWeight: 700, marginTop: 24, lineHeight: 1.1 }}>
          Promessa clara da sua página
        </div>
        <div style={{ fontSize: 32, marginTop: 28, color: '#a0a0b2' }}>Subtítulo curto com a ação principal</div>
      </div>
    ),
    size,
  );
}
