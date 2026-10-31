"""Vozes de bordo da plataforma (pedido do Gabriel, 2026-10-31: "vai gerando efeitos sonoros também e vozes").

Gera no Gemini (TTS, GEMINI_API_KEY do plano gratuito) frases curtas: o aviso de chegada de cada área da plataforma (em
português, uma voz calma de comandante de nave) e os cinco anúncios do fliperama da esteira (em inglês, voz grave de
anunciador). Cada frase sai em PCM 24 kHz, vira AAC nivelado (ffmpeg) e vai para o bucket público `vozes` do Supabase
Storage; a lista fica em apps/painel/lib/vozes-geradas.json, que lib/voz-de-bordo.ts lê.

Uso: python -I scripts/pecas/vozes_de_bordo.py [--refazer]   (frase já enviada não é gerada de novo)
"""
import argparse
import json
import pathlib
import subprocess
import sys
import time
import urllib.error
import urllib.request
import wave

from google import genai
from google.genai import types

RAIZ = pathlib.Path(__file__).resolve().parents[2]
MANIFESTO = RAIZ / 'apps' / 'painel' / 'lib' / 'vozes-geradas.json'
BUCKET = 'vozes'
MODELO = 'gemini-3.8-flash-tts'  # o 2.5 esgota a cota gratuita; o 3.8 tem a própria

# (voz, notas de direção). As notas vão num roteiro com a fala separada em TRANSCRIPT: no formato "estilo: texto" o
# modelo lia o estilo em voz alta (a primeira leva tinha ~10 s por palavra).
COMANDANTE = ('Charon', 'A calm starship commander announcing arrival on the ship intercom. Low, warm voice, unhurried, Brazilian Portuguese.')
ANUNCIADOR = ('Algenib', 'A deep, gravelly arcade fighting game announcer. Dramatic and punchy, one shout.')

# id: (voz, texto)
FRASES = {
    'area-galaxia': (COMANDANTE, 'Galáxia.'),
    'area-universo': (COMANDANTE, 'Universo.'),
    'area-spider': (COMANDANTE, 'Mapa do Spider.'),
    'area-comercial': (COMANDANTE, 'Comercial.'),
    'area-comando': (COMANDANTE, 'Central de comando.'),
    'area-vega': (COMANDANTE, 'Vega a bordo.'),
    'area-conversa': (COMANDANTE, 'Canal de conversa.'),
    'area-frota': (COMANDANTE, 'Frota.'),
    'area-servidor': (COMANDANTE, 'Sala dos servidores.'),
    'area-turno': (COMANDANTE, 'Turno de tarefas.'),
    'area-ledger': (COMANDANTE, 'Livro-caixa.'),
    'area-arquivo': (COMANDANTE, 'Arquivo de bordo.'),
    'portal-entrar': (COMANDANTE, 'Atravessando o portal.'),
    'portal-sair': (COMANDANTE, 'De volta à galáxia.'),
    'evento-tarefa-concluida': (COMANDANTE, 'Tarefa concluída.'),
    'evento-worker-caiu': (COMANDANTE, 'Worker fora do ar.'),
    'evento-pedido-vps-pronto': (COMANDANTE, 'Pedido concluído.'),
    'evento-proposta-pronta': (COMANDANTE, 'Proposta pronta.'),
    'anuncio-avancou': (ANUNCIADOR, 'You win!'),
    'anuncio-recuou': (ANUNCIADOR, 'Round two. Fight!'),
    'anuncio-ganhou': (ANUNCIADOR, 'Perfect!'),
    'anuncio-perdeu': (ANUNCIADOR, 'K. O.'),
    'anuncio-novo': (ANUNCIADOR, 'Here comes a new challenger!'),
}


def env() -> dict:
    valores = {}
    for linha in (pathlib.Path.home() / '.sintetica' / 'painel-prod.env').read_text(encoding='utf-8').splitlines():
        if '=' in linha and not linha.lstrip().startswith('#'):
            k, v = linha.split('=', 1)
            valores[k.strip()] = v.strip().strip('"').strip("'")
    return valores


def roteiro(estilo: str, texto: str) -> str:
    return (f"### DIRECTOR'S NOTES\n{estilo} Speak only the transcript below, nothing else, then stop.\n\n"
            f'### TRANSCRIPT\n{texto}')


def duracao_maxima(texto: str) -> float:
    return 1.5 + 0.12 * len(texto)


def falar(cliente, voz: str, estilo: str, texto: str, wav: pathlib.Path, so_texto: bool = False) -> None:
    r = cliente.models.generate_content(
        model=MODELO,
        contents=texto if so_texto else roteiro(estilo, texto),
        config=types.GenerateContentConfig(
            response_modalities=['AUDIO'],
            speech_config=types.SpeechConfig(voice_config=types.VoiceConfig(prebuilt_voice_config=types.PrebuiltVoiceConfig(voice_name=voz))),
        ),
    )
    pcm = r.candidates[0].content.parts[0].inline_data.data
    with wave.open(str(wav), 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(24000)
        w.writeframes(pcm)


def comprimir(wav: pathlib.Path, m4a: pathlib.Path) -> float:
    subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', str(wav), '-af', 'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,loudnorm=I=-18:TP=-2:LRA=7',
                           '-ar', '44100', '-c:a', 'aac', '-b:a', '64k', '-movflags', '+faststart', str(m4a)])
    return round(float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(m4a)])), 2)


def requisicao(e: dict, caminho: str, corpo: bytes, tipo: str, extra: dict | None = None):
    base, chave = e['A2A_SUPABASE_URL'].rstrip('/'), e['A2A_SUPABASE_KEY']
    h = {'apikey': chave, 'Authorization': f'Bearer {chave}', 'Content-Type': tipo}
    h.update(extra or {})
    return urllib.request.urlopen(urllib.request.Request(f'{base}{caminho}', data=corpo, method='POST', headers=h), timeout=120).read()


def garantir_bucket(e: dict) -> None:
    try:
        requisicao(e, '/storage/v1/bucket', json.dumps({'id': BUCKET, 'name': BUCKET, 'public': True}).encode(), 'application/json')
    except urllib.error.HTTPError as erro:
        if erro.code not in (400, 409):
            raise


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument('--refazer', action='store_true')
    ap.add_argument('--pasta', default='C:/dev/_painel_assets_originais/som/vozes')
    a = ap.parse_args()
    e = env()
    garantir_bucket(e)
    pasta = pathlib.Path(a.pasta)
    pasta.mkdir(parents=True, exist_ok=True)
    manifesto = json.loads(MANIFESTO.read_text(encoding='utf-8')) if MANIFESTO.exists() else []
    # voz mais longa que a frase (leu a direção junto) sai da lista e é refeita: melhor sem voz do que com a errada
    manifesto = [m for m in manifesto if m['duracao'] <= duracao_maxima(m['texto'])]
    MANIFESTO.write_text(json.dumps(manifesto, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    feitas = {m['id'] for m in manifesto} if not a.refazer else set()
    cliente = genai.Client(api_key=e['GEMINI_API_KEY'])
    for id_, ((voz, estilo), texto) in FRASES.items():
        if id_ in feitas:
            continue
        for tentativa in range(6):
            try:
                wav, m4a = pasta / f'{id_}.wav', pasta / f'{id_}.m4a'
                # da terceira tentativa em diante, só a frase (a voz fica sem a direção, mas não lê nada a mais)
                falar(cliente, voz, estilo, texto, wav, so_texto=tentativa >= 2)
                dur = comprimir(wav, m4a)
                if dur > duracao_maxima(texto):  # leu mais do que a frase: gera de novo
                    raise ValueError(f'{dur} s para "{texto}"')
                requisicao(e, f'/storage/v1/object/{BUCKET}/{m4a.name}', m4a.read_bytes(), 'audio/mp4', {'Cache-Control': 'max-age=31536000', 'x-upsert': 'true'})
                url = f"{e['A2A_SUPABASE_URL'].rstrip('/')}/storage/v1/object/public/{BUCKET}/{m4a.name}"
                manifesto = [m for m in manifesto if m['id'] != id_] + [{'id': id_, 'texto': texto, 'url': url, 'duracao': dur}]
                manifesto.sort(key=lambda m: m['id'])
                MANIFESTO.write_text(json.dumps(manifesto, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
                print('ok', id_, dur, 's', flush=True)
                break
            except Exception as erro:  # noqa: BLE001 (cota por minuto ou rede: espera e tenta de novo)
                print('falhou', id_, tentativa + 1, repr(erro)[:160], flush=True)
                time.sleep(65 if '429' in repr(erro) else 10)  # cota gratuita por minuto
    print('total:', len(manifesto), 'vozes')


if __name__ == '__main__':
    sys.exit(main())
