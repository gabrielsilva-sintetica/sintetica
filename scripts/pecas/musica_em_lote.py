"""Trilhas em lote para a plataforma (pedido do Gabriel, 2026-10-30: "nunca repita música em menos de 4 horas").

Gera no Gemini (Lyria RealTime, models/lyria-realtime-exp, GEMINI_API_KEY do plano gratuito) várias faixas ao mesmo
tempo, a partir de famílias de estilo com variações de clima, solista e andamento, no mesmo universo das trilhas de
scripts/pecas/musica_lyria.py (o futuro de um mundo de videogame no meio do espaço). Cada faixa sai em WAV, vira AAC
nivelado em -20 LUFS com fade (ffmpeg) e vai para o bucket público `trilhas` do Supabase Storage (cache de 1 ano no
navegador: cada aparelho baixa uma vez). No fim grava apps/painel/lib/trilhas-geradas.json, que o tocador lê.

Uso: python scripts/pecas/musica_em_lote.py [--segundos 300] [--juntas 4] [--so N] [--pasta <saida>]
Faixa já enviada (está no manifesto) não é gerada de novo: dá para rodar em partes.
"""
import argparse
import asyncio
import json
import pathlib
import subprocess
import sys
import urllib.request
import wave

from google import genai
from google.genai import types

RAIZ = pathlib.Path(__file__).resolve().parents[2]
MANIFESTO = RAIZ / 'apps' / 'painel' / 'lib' / 'trilhas-geradas.json'
BUCKET = 'trilhas'

# família: (nome, bpm base, prompt base)
FAMILIAS = [
    ('cantina', 'Cantina', 88, 'Chill lounge groove in a futuristic cantina aboard a huge starship in deep space, mellow jazz-funk, soft brushed drums, round bass'),
    ('hangar', 'Hangar', 80, 'Lo-fi chillhop beat in a starship hangar, dusty drums, warm sub bass, mellow jazz chords, soft chiptune touches'),
    ('hiperespaco', 'Hiperespaço', 96, 'Chill synthwave cruise through hyperspace, slow analog arpeggiator, wide lush pads, soft gated drums'),
    ('ponte', 'Ponte de comando', 72, 'Downtempo ambient electronica on a starship bridge on the night shift, soft FM bells, deep evolving pads'),
    ('fliperama', 'Fliperama orbital', 100, 'Playful chill chiptune funk in an arcade on an orbital station, square-wave leads, slap bass, light jazz chords'),
    ('bossa', 'Bossa estelar', 84, 'Space-age bossa nova lounge on a cruise starship, nylon guitar, soft shaker, warm electric piano, gentle and sunny'),
    ('nebulosa', 'Deriva na nebulosa', 64, 'Weightless ambient drift through a glowing nebula, slow evolving pads, distant chimes, deep calm'),
    ('estacao', 'Estação dub', 90, 'Mellow dub techno in a space station corridor, deep chords with echo, soft kick, hypnotic and smooth'),
    ('cidade', 'Cidade orbital', 98, 'Cosmic city-pop instrumental on an orbital city at dusk, groovy bass, bright clean guitar, warm synth brass'),
    ('viagem', 'Viagem longa', 76, 'Calm hybrid of orchestra and synthesizers for a long interstellar voyage, slow strings and analog pads, hopeful'),
    ('carga', 'Porão de carga', 86, 'Trip-hop groove in a starship cargo bay, heavy soft drums, dusty vinyl texture, moody bass, distant machinery'),
    ('vapor', 'Lounge de vapor', 82, 'Dreamy vaporwave lounge in a neon space mall, slowed smooth jazz chords, chorus synths, nostalgic and relaxed'),
]
# variações: (sufixo do id, nome, ajuste de bpm, solista, clima)
VARIACOES = [
    ('a', 'I', 0, 'warm Rhodes electric piano lead', 'laid-back and cozy'),
    ('b', 'II', -6, 'soft retro video game square-wave melody', 'nostalgic and gentle'),
    ('c', 'III', 6, 'mellow muted trumpet and vibraphone', 'smooth and late-night'),
    ('d', 'IV', -10, 'airy analog synth lead with slow glide', 'spacious and dreamy'),
]
AMBIENTE = ('Distant starship engine hum and soft cosmic ambience in the background', 0.35)


def env() -> dict:
    valores = {}
    for linha in (pathlib.Path.home() / '.sintetica' / 'painel-prod.env').read_text(encoding='utf-8').splitlines():
        if '=' in linha and not linha.lstrip().startswith('#'):
            k, v = linha.split('=', 1)
            valores[k.strip()] = v.strip().strip('"').strip("'")
    return valores


def faixas():
    for fam, nome, bpm, base in FAMILIAS:
        for suf, num, dbpm, solo, clima in VARIACOES:
            yield {
                'id': f'{fam}-{suf}',
                'nome': f'{nome} {num}',
                'bpm': max(60, bpm + dbpm),
                'prompts': [(f'{base}, {clima}', 1.0), (f'{solo}, {clima}', 0.6), AMBIENTE],
            }


async def gerar_wav(cliente, f, saida: pathlib.Path, segundos: float):
    alvo = int(segundos * 48000 * 4)
    pcm = bytearray()
    async with cliente.aio.live.music.connect(model='models/lyria-realtime-exp') as s:
        await s.set_weighted_prompts(prompts=[types.WeightedPrompt(text=t, weight=w) for t, w in f['prompts']])
        await s.set_music_generation_config(
            config=types.LiveMusicGenerationConfig(bpm=f['bpm'], temperature=1.0, guidance=4.0, density=0.45, brightness=0.45))
        await s.play()
        async for msg in s.receive():
            sc = getattr(msg, 'server_content', None)
            if sc and sc.audio_chunks:
                for c in sc.audio_chunks:
                    pcm.extend(c.data)
            if len(pcm) >= alvo:
                break
        await s.stop()
    with wave.open(str(saida), 'wb') as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(48000)
        w.writeframes(bytes(pcm[:alvo]))


def comprimir(wav: pathlib.Path, m4a: pathlib.Path):
    dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(wav)]))
    subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', str(wav), '-af',
                           f'afade=t=in:d=2,afade=t=out:st={max(0, dur - 5)}:d=5,loudnorm=I=-20:TP=-2:LRA=11',
                           '-ar', '48000', '-c:a', 'aac', '-b:a', '80k', '-movflags', '+faststart', str(m4a)])
    return round(dur)


def enviar(e: dict, m4a: pathlib.Path) -> str:
    base, chave = e['A2A_SUPABASE_URL'].rstrip('/'), e['A2A_SUPABASE_KEY']
    req = urllib.request.Request(f'{base}/storage/v1/object/{BUCKET}/{m4a.name}', data=m4a.read_bytes(), method='POST',
                                 headers={'apikey': chave, 'Authorization': f'Bearer {chave}', 'Content-Type': 'audio/mp4',
                                          'Cache-Control': 'max-age=31536000', 'x-upsert': 'true'})
    urllib.request.urlopen(req, timeout=120).read()
    return f'{base}/storage/v1/object/public/{BUCKET}/{m4a.name}'


def garantir_bucket(e: dict):
    base, chave = e['A2A_SUPABASE_URL'].rstrip('/'), e['A2A_SUPABASE_KEY']
    corpo = json.dumps({'id': BUCKET, 'name': BUCKET, 'public': True}).encode()
    req = urllib.request.Request(f'{base}/storage/v1/bucket', data=corpo, method='POST',
                                 headers={'apikey': chave, 'Authorization': f'Bearer {chave}', 'Content-Type': 'application/json'})
    try:
        urllib.request.urlopen(req, timeout=30).read()
        print('bucket criado:', BUCKET)
    except urllib.error.HTTPError as erro:
        if erro.code not in (400, 409):
            raise


async def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--segundos', type=float, default=300)
    ap.add_argument('--juntas', type=int, default=4)
    ap.add_argument('--so', type=int, default=0, help='gera só as N primeiras que faltam (teste)')
    ap.add_argument('--pasta', default=str(pathlib.Path('C:/dev/_painel_assets_originais/som/lote')))
    a = ap.parse_args()
    e = env()
    garantir_bucket(e)
    pasta = pathlib.Path(a.pasta)
    pasta.mkdir(parents=True, exist_ok=True)
    manifesto = json.loads(MANIFESTO.read_text(encoding='utf-8')) if MANIFESTO.exists() else []
    feitas = {m['id'] for m in manifesto}
    pendentes = [f for f in faixas() if f['id'] not in feitas]
    if a.so:
        pendentes = pendentes[: a.so]
    cliente = genai.Client(api_key=e['GEMINI_API_KEY'], http_options={'api_version': 'v1alpha'})
    sem = asyncio.Semaphore(a.juntas)
    trava = asyncio.Lock()

    async def uma(f):
        async with sem:
            for tentativa in range(3):
                try:
                    wav = pasta / f"{f['id']}.wav"
                    await gerar_wav(cliente, f, wav, a.segundos)
                    m4a = pasta / f"{f['id']}.m4a"
                    dur = await asyncio.to_thread(comprimir, wav, m4a)
                    url = await asyncio.to_thread(enviar, e, m4a)
                    async with trava:
                        manifesto.append({'id': f['id'], 'nome': f['nome'], 'url': url, 'duracao': dur})
                        manifesto.sort(key=lambda m: m['id'])
                        MANIFESTO.write_text(json.dumps(manifesto, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
                    print('ok', f['id'], dur, 's', flush=True)
                    return
                except Exception as erro:  # noqa: BLE001 (sessão caiu: tenta de novo)
                    print('falhou', f['id'], tentativa + 1, repr(erro)[:200], flush=True)
                    await asyncio.sleep(10 * (tentativa + 1))

    await asyncio.gather(*(uma(f) for f in pendentes))
    print('total no manifesto:', len(manifesto), 'faixas,', round(sum(m['duracao'] for m in manifesto) / 60), 'min')


if __name__ == '__main__':
    asyncio.run(main())
