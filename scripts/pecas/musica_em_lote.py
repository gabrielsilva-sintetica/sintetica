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

# Leva por área (pedido do Gabriel, 2026-10-31: "mais no estilo excêntrico e conectado com cada página"). Uma família por
# área da plataforma (mapa rota → família em apps/painel/lib/trilha-areas.ts), quatro variações excêntricas cada.
# família: (nome, bpm base, prompt base, [(sufixo, nome, ajuste de bpm, solista, clima)])
AREAS = [
    ('galaxia', 'Galáxia aberta', 70,
     'Vast ambient space music for a galaxy map, slow orchestral strings blended with warm analog synthesizers, enormous reverb, majestic and calm',
     [('a', 'I', 0, 'celestial wordless choir pad', 'wondrous and wide'),
      ('b', 'II', -4, 'glass harmonica melody over a drone', 'serene and eerie'),
      ('c', 'III', 4, 'distant french horn and harp arpeggios', 'noble and drifting'),
      ('d', 'IV', -8, 'singing bowl and theremin glide', 'hypnotic and starlit')]),
    ('spider', 'Fios de vidro', 78,
     'Cold industrial ambient with glass-like plucked strings, bowed metal and thin crystalline bells, sparse icy percussion, tense and elegant',
     [('a', 'I', 0, 'plucked glass wire arpeggio', 'cold and precise'),
      ('b', 'II', -6, 'bowed metal plate and sub drone', 'tense and patient'),
      ('c', 'III', 6, 'icy kalimba and clockwork ticks', 'delicate and mechanical'),
      ('d', 'IV', -10, 'detuned music box over frozen pads', 'ghostly and silky')]),
    ('universo', 'Universo profundo', 66,
     'Deep evolving pad music built on open fifths, huge slow sine and string layers, subtle tape shimmer, vast and meditative, eccentric and cinematic',
     [('a', 'I', 0, 'open fifth drone with slow swells', 'immense and calm'),
      ('b', 'II', -4, 'felt piano single notes over wide pads', 'intimate and cosmic'),
      ('c', 'III', 4, 'tanpura-like drone and glassy bells', 'ancient and futuristic'),
      ('d', 'IV', -6, 'granular choir cloud and sub bass', 'floating and awe-struck')]),
    ('comercial', 'Groove da proposta', 96,
     'Warm funk soul groove on a starship trading deck, fat round bass, tight drums, congas, smooth electric piano, confident and sunny',
     [('a', 'I', 0, 'clavinet riff and wah guitar', 'warm and swaggering'),
      ('b', 'II', -6, 'steel pan melody and shakers', 'tropical and bright'),
      ('c', 'III', 6, 'analog brass stabs and vibraphone', 'upbeat and polished'),
      ('d', 'IV', -10, 'talkbox-style synth lead, slow jam', 'smooth and charming')]),
    ('comando', 'Pulso da ponte', 92,
     'Pulsing sequenced bass and taut rhythmic synthesizers like the command bridge of a starship, steady heartbeat kick, precise and urgent but calm',
     [('a', 'I', 0, 'sidechained analog sequence and radar pings', 'focused and driving'),
      ('b', 'II', -6, 'staccato strings and low brass hits', 'commanding and taut'),
      ('c', 'III', 6, 'arpeggiated FM synth with radio static', 'alert and stylish'),
      ('d', 'IV', -10, 'slow tension pad with rim-shot pulse', 'brooding and resolute')]),
    ('vega', 'Voz da Vega', 74,
     'Ethereal elegant chamber electronica for a friendly artificial mind, harp, soft wordless female-like pad, glass bells and warm synth, graceful and curious',
     [('a', 'I', 0, 'harp glissandos and airy vocal pad', 'graceful and luminous'),
      ('b', 'II', -4, 'celesta and pizzicato strings', 'playful and curious'),
      ('c', 'III', 4, 'warm marimba and shimmering synth', 'tender and bright'),
      ('d', 'IV', -8, 'bowed vibraphone and soft piano', 'thoughtful and ethereal')]),
    ('frota', 'Oficina da frota', 104,
     'Playful clockwork electro for a fleet of tiny robots working in a space workshop, ticking percussion, bouncy bass, toy piano and bells, whimsical',
     [('a', 'I', 0, 'toy piano and wind-up music box', 'whimsical and busy'),
      ('b', 'II', -6, 'marching glockenspiel and servo clicks', 'jaunty and mechanical'),
      ('c', 'III', 6, 'accordion-like synth and tap-dance percussion', 'quirky and warm'),
      ('d', 'IV', -10, 'bubbling analog sequence and kazoo-like lead', 'goofy and affectionate')]),
    ('ledger', 'Livro-caixa noir', 80,
     'Cool noir jazz in a quiet space station accounting office at night, upright bass walking, brushed drums, muted trumpet, minimal and precise',
     [('a', 'I', 0, 'muted trumpet and upright bass', 'smoky and exact'),
      ('b', 'II', -6, 'vibraphone and finger snaps', 'cool and nocturnal'),
      ('c', 'III', 6, 'baritone sax and brushed snare', 'moody and steady'),
      ('d', 'IV', -10, 'sparse Rhodes chords and tape hiss', 'lonely and elegant')]),
    ('turno', 'Turno motorik', 112,
     'Motorik krautrock-style steady drive with repeating bass sequence, hypnotic hi-hats, bright analog synths, forward momentum, chill and focused',
     [('a', 'I', 0, 'shimmering analog arpeggio', 'steady and hypnotic'),
      ('b', 'II', -6, 'chorus guitar drone and tight drums', 'cruising and bright'),
      ('c', 'III', 6, 'vocoder-free pulsing synth and cowbell', 'cheerful and relentless'),
      ('d', 'IV', -10, 'slow sweeping filter pad', 'long road and quiet confidence')]),
    ('servidor', 'Sala dos servidores', 88,
     'Soft glitchy IDM ambient inside a space data center, fan hums, tiny digital clicks, warm sub bass, gentle chimes, intricate and calm',
     [('a', 'I', 0, 'micro-glitch marimba patterns', 'intricate and soothing'),
      ('b', 'II', -6, 'granular bell clusters and deep bass', 'cold and warm at once'),
      ('c', 'III', 6, 'bit-crushed arpeggio and vinyl-free hiss', 'busy and kind'),
      ('d', 'IV', -10, 'sine wave melody over fan-noise drone', 'hushed and electric')]),
    ('conversa', 'Conversa de bordo', 84,
     'Warm intimate acoustic-electronic music for a late chat on a starship, nylon guitar, soft marimba, light synth bass, relaxed brushed beat, friendly',
     [('a', 'I', 0, 'nylon guitar fingerpicking', 'cozy and friendly'),
      ('b', 'II', -6, 'marimba and warm upright bass', 'sunny and chatty'),
      ('c', 'III', 6, 'ukulele and soft handclaps', 'light and upbeat'),
      ('d', 'IV', -10, 'felt piano and accordion', 'tender and nostalgic')]),
    ('arquivo', 'Arquivo de fitas', 68,
     'Slow cinematic memory music, tape-saturated piano, warped strings, soft analog drones, archive of recordings floating in space, nostalgic',
     [('a', 'I', 0, 'detuned upright piano', 'nostalgic and hushed'),
      ('b', 'II', -4, 'warped cello and tape flutter', 'wistful and deep'),
      ('c', 'III', 4, 'harmonium and music box', 'old and warm'),
      ('d', 'IV', -6, 'clarinet and slow pad', 'tender and distant')]),
]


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
    for fam, nome, bpm, base, variacoes in AREAS:
        for suf, num, dbpm, solo, clima in variacoes:
            yield {
                'id': f'{fam}-{suf}',
                'nome': f'{nome} {num}',
                'bpm': max(60, bpm + dbpm),
                'prompts': [(f'{base}, {clima}', 1.0), (f'{solo}, {clima}', 0.7), AMBIENTE],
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
