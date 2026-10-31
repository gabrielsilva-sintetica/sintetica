# Música ambiente gerada no Gemini (Lyria RealTime, models/lyria-realtime-exp, chave GEMINI_API_KEY do plano gratuito).
# Grava N segundos de PCM 48 kHz estéreo num WAV; o loop sem emenda e a compressão saem do ffmpeg (ver README da pasta).
# Uso: python scripts/pecas/musica_lyria.py <trilha> <saida.wav> [segundos=150]   (trilhas: veja TRILHAS)
#   lê GEMINI_API_KEY do ambiente ou de ~/.sintetica/painel-prod.env (nunca imprime a chave).
import asyncio
import os
import pathlib
import sys
import wave

from google import genai
from google.genai import types

# Trilhas da plataforma: o futuro de um mundo de videogame no meio do espaço (pedido do Gabriel, 2026-10-30).
# Cada uma: (bpm, [(prompt, peso)]). Nada de nome de franquia no prompt (o Lyria recusa e não precisa).
TRILHAS = {
    'cantina': (88, [
        ('Chill lounge groove in a futuristic cantina aboard a huge starship drifting through deep space, mellow jazz-funk, '
         'warm Rhodes electric piano, soft brushed drums, round upright bass, laid-back and smoky', 1.0),
        ('Retro analog synth pads, gentle arpeggios, distant spaceship engine hum, airy cosmic ambience', 0.6),
        ('Exotic alien hand percussion and muted vibraphone accents, relaxed night-club atmosphere', 0.4)]),
    'hangar': (80, [
        ('Lo-fi chillhop beat in a starship hangar, dusty drums, warm sub bass, mellow jazz chords', 1.0),
        ('Soft 8-bit chiptune melody and square-wave arpeggios like a retro video game, nostalgic', 0.7),
        ('Distant mechanical hangar ambience, gentle servo whirs and airlock hiss far away', 0.3)]),
    'hiperespaco': (96, [
        ('Chill synthwave cruise through hyperspace, slow pulsing analog arpeggiator, wide lush pads, gated soft drums', 1.0),
        ('Starfield shimmer, airy choir pad, deep warm bass, dreamy and hopeful', 0.6),
        ('Retro video game lead synth playing a calm melody', 0.4)]),
    'ponte': (72, [
        ('Downtempo ambient electronica on a starship bridge during the night shift, soft FM bells, deep evolving pads', 1.0),
        ('Subtle data-stream glitch textures, quiet computer bleeps, calm and focused', 0.5),
        ('Gentle sub bass pulse and slow brushed percussion', 0.4)]),
    'fliperama': (100, [
        ('Playful chill chiptune funk in an arcade on an orbital space station, square-wave leads, slap bass, light jazz chords', 1.0),
        ('Bouncy 16-bit video game melody, coin-op arcade nostalgia, relaxed groove', 0.6),
        ('Cosmic synth pad and soft space ambience in the background', 0.4)]),
    'galaxia': (70, [
        ('Galactic star map theme, majestic yet calm hybrid of orchestra and synthesizers, slow evolving strings and pads', 1.0),
        ('Celestial wordless choir, distant warm brass, twinkling glockenspiel and harp, cosmic wonder', 0.7),
        ('Retro video game overworld map feeling, gentle synth arpeggio, deep space ambience', 0.5)]),
}


def chave() -> str:
    if os.environ.get('GEMINI_API_KEY'):
        return os.environ['GEMINI_API_KEY']
    env = pathlib.Path.home() / '.sintetica' / 'painel-prod.env'
    for linha in env.read_text(encoding='utf-8').splitlines():
        if linha.startswith('GEMINI_API_KEY='):
            return linha.split('=', 1)[1].strip().strip('"').strip("'")
    sys.exit('GEMINI_API_KEY não encontrada')


async def gerar(trilha: str, saida: str, segundos: float) -> None:
    bpm, prompts = TRILHAS[trilha]
    client = genai.Client(api_key=chave(), http_options={'api_version': 'v1alpha'})
    alvo = int(segundos * 48000 * 2 * 2)  # 48 kHz, estéreo, 16 bits
    pcm = bytearray()
    async with client.aio.live.music.connect(model='models/lyria-realtime-exp') as sessao:
        await sessao.set_weighted_prompts(prompts=[types.WeightedPrompt(text=t, weight=w) for t, w in prompts])
        await sessao.set_music_generation_config(
            config=types.LiveMusicGenerationConfig(bpm=bpm, temperature=1.0, guidance=4.0, density=0.45, brightness=0.45)
        )
        await sessao.play()
        async for msg in sessao.receive():
            sc = getattr(msg, 'server_content', None)
            if sc and sc.audio_chunks:
                for c in sc.audio_chunks:
                    pcm.extend(c.data)
                if len(pcm) * 10 // alvo != (len(pcm) - len(sc.audio_chunks[0].data)) * 10 // alvo:
                    print(f'{trilha}: {len(pcm) / (48000 * 4):.0f} s', flush=True)
            if len(pcm) >= alvo:
                break
        await sessao.stop()
    with wave.open(saida, 'wb') as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(48000)
        w.writeframes(bytes(pcm[:alvo]))
    print(f'{saida}: {len(pcm[:alvo]) / (48000 * 4):.1f} s')


if __name__ == '__main__':
    asyncio.run(gerar(sys.argv[1], sys.argv[2], float(sys.argv[3]) if len(sys.argv) > 3 else 150))
