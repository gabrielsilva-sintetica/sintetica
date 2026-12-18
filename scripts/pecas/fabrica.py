"""Fábrica de peças 4K da galáxia viva (GVI, frente 4, 31/10/2026): linha de produção chamável por linha de comando.

Técnica da coesão no 4K (o porquê: peças soltas por ladrilho não combinam entre si; ampliar só borra):
  1. vista     — gera a vista geral da peça (Oficina GPT pela fila da VPS, ou arquivo vindo de um Worker do navegador).
  2. ampliar   — base no lado final (4096): Lanczos quando há detalhe por ladrilho (só a baixa frequência dela fica);
                 Real-ESRGAN x4 (CPU da VPS, ~/upscale/up.py) na peça sem detalhe e em cada ladrilho que ficou sem.
  3. ladrilhos — recorta a vista ampliada numa grade NxN com sobra (sobreposição) entre vizinhos.
  4. detalhar  — cada recorte vai a um gerador como img2img guiado ("o mesmo recorte, com mais detalhe fino, nada muda
                 de lugar"); gpt = Oficina GPT com o recorte anexado; pasta = Worker do navegador (Gemini, ChatGPT,
                 Grok) larga o resultado em detalhes/; nenhum = fica o recorte ampliado.
  5. mesclar   — trava a coesão: baixa frequência (forma, cor, luz) vem da vista ampliada, alta frequência (o detalhe
                 novo) vem do gerador; ladrilho que se afasta demais da vista é recusado; bordas mescladas por rampa na
                 sobra, sem emenda.
  6. alfa      — misto (padrão de estação e nave: silhueta + brilho aditivo fora dela) | luz (só brilho: feixe) |
                 silhueta (peça escura) | borda (recorte de terreno: some no chão nos 18% de fora) | nenhum (superfície recortada em
                 círculo pela tela).
  7. piramide  — corta pelo contrato docs/integracoes/niveis-de-detalhe.md (frente motor-lod) com scripts/pecas/piramide.py:
                 <corpo>/<versao>/<z>/<x>-<y>.webp, ladrilho 512, manifesto; corpo = secoes/<projeto>--<seção> ou pecas/<id>.
  8. publicar  — sobe ao bucket público galaxia-lod do Supabase (ladrilhos, manifesto, índice); a galáxia lê sem deploy.

Fila de peças: assets-src/galaxia/pecas-gvi.json (elemento, níveis, brief PromptLens em blocos, gerador, estado, porquê).

Uso (VPS ou local; a pasta de trabalho é FABRICA_PASTA, padrão ~/.sintetica/fabrica):
  python scripts/pecas/fabrica.py fila [--estado pendente]
  python scripts/pecas/fabrica.py novo --id estacao-x --elemento estacao --sujeito "..." [--familia estacao] [--porque ...]
  python scripts/pecas/fabrica.py novo --id secao-p--s --corpo secoes/p--s --familia terreno --projeto p --caixa x0,y0,x1,y1          --escala regiao|cidade|complexo|obra --elemento secao --sujeito "..."   # seção no chão: img2img do recorte
  python scripts/pecas/fabrica.py prompt <id>                     # imprime o brief PromptLens montado
  python scripts/pecas/fabrica.py vista <id> [--gerador gpt|pasta] [--arquivo img]
  python scripts/pecas/fabrica.py ampliar <id> [--lado 4096] [--via esrgan|lanczos]
  python scripts/pecas/fabrica.py ladrilhos <id> [--grade 3] [--sobra 160]
  python scripts/pecas/fabrica.py detalhar <id> [--gerador gpt|pasta|nenhum]
  python scripts/pecas/fabrica.py mesclar <id>
  python scripts/pecas/fabrica.py alfa <id> [--modo misto|luz|silhueta|nenhum]
  python scripts/pecas/fabrica.py piramide <id> [--versao 2026-10-31f]
  python scripts/pecas/fabrica.py publicar <id> [--destino pasta]   # sem destino: bucket galaxia-lod
  python scripts/pecas/fabrica.py tudo <id> [--ate publicar]      # roda as etapas que faltam, na ordem
  python scripts/pecas/fabrica.py lote [--prioridade 1] [--max 4] # várias peças: vistas todas na fila de uma vez

Saída de cada comando: uma linha JSON no fim ({"ok", "id", "etapa", ...}) para a máquina viva ler.
Variáveis (nomes): FABRICA_PASTA, FABRICA_FILA, FABRICA_UPSCALE (pasta do up.py), A2A_SUPABASE_URL, A2A_SUPABASE_KEY
(lidas de ~/.sintetica/painel-prod.env quando faltam no ambiente).
"""
import argparse
import json
import os
import pathlib
import shutil
import subprocess
import sys
import time
import urllib.error
import urllib.request

import numpy as np
from PIL import Image, ImageFilter

RAIZ = pathlib.Path(__file__).resolve().parents[2]
FILA = pathlib.Path(os.environ.get('FABRICA_FILA', RAIZ / 'assets-src' / 'galaxia' / 'pecas-gvi.json'))
PASTA = pathlib.Path(os.environ.get('FABRICA_PASTA', pathlib.Path.home() / '.sintetica' / 'fabrica'))
UPSCALE = pathlib.Path(os.environ.get('FABRICA_UPSCALE', pathlib.Path.home() / 'upscale'))
SAIDAS_GPT = pathlib.Path.home() / '.sintetica' / 'oficina-gpt' / 'saidas'
ETAPAS = ['vista', 'ampliar', 'ladrilhos', 'detalhar', 'mesclar', 'alfa', 'piramide', 'publicar']

# ---------------------------------------------------------------- brief PromptLens (8 blocos, linha única, inglês)
NUCLEO_EVITAR = 'CGI cartoon look, plastic texture, over-HDR, text, watermark, logo, labels, UI elements'
FAMILIAS = {
    'estacao': {
        'composicao': 'single object centered, seen from above and slightly in front, the object fills 80% of the frame, pure black background #000000, nothing touching or cut by the edges, no light source in the frame',
        'luz': 'one sun from the upper left, cold key and rim light, windows, reactor cores and beacons glow from inside',
        'tratamento': 'photoreal brushed graphite hull #1c1b22 and #3a3744, white ceramic plates #f4f3f0, glow violet #c084fc and #7c3aed and teal #5eead4, no other hues, fine panel seams, greebles, rivets and micro detail that reward zooming in',
        'registro': "premium photoreal sci-fi space station concept art, same family as the fleet's stations and planets",
        'evitar': 'planet, stars, nebula, visible sun, lens flare, frame, border, people',
        'alfa': 'misto',
    },
    'nave': {
        'composicao': 'single ship centered, three-quarter top view, the ship fills 75% of the frame, pure black background #000000, nothing touching or cut by the edges, no light source in the frame',
        'luz': 'one sun from the upper left, engines and work lights glow',
        'tratamento': 'photoreal graphite hull #1c1b22 and #3a3744, white plates #f4f3f0, glow violet #c084fc and teal #5eead4, no other hues, fine panel seams and micro detail',
        'registro': "premium photoreal sci-fi spacecraft concept art, same family as the fleet's stations and ships",
        'evitar': 'planet, stars, nebula, visible sun, lens flare, motion blur, frame, border, people',
        'alfa': 'misto',
    },
    'planeta': {
        'composicao': 'one whole planet centered, a perfect sphere filling 82% of the frame, pure black background #000000, nothing touching or cut by the edges, no light source in the frame',
        'luz': 'one sun from the upper left, soft terminator with the night side showing city lights, thin violet atmosphere rim',
        'tratamento': 'photoreal planetary surface with continents, seas and cloud bands, the client accent color in the city lights and atmosphere, base palette dark basalt #1c1b22 and #3a3744, glow #c084fc and #5eead4, fine detail that rewards zooming in',
        'registro': "premium photoreal sci-fi planet concept art, same family as the fleet's planets and stations",
        'evitar': 'rings, moons, stars, nebula, visible sun, lens flare, frame, border, flat map',
        'alfa': 'silhueta',
    },
    'aranha': {
        # tronco de aranha-robô do Spider visto de cima, sem pernas (as pernas são vetor animado no código); tira vertical
        # estreita no centro do quadrado, recortada pela etapa piramide na proporção `proporcao` do item (frente 6, 31/10)
        'composicao': 'single robot spider trunk seen straight from above, orthographic, head at the top, no legs, centered in a narrow vertical strip about 36% of the frame width and 92% of its height, pure black background #000000, nothing touching the edges, no light source in the frame, no shadow on the ground',
        'luz': 'cold light from above with a thin blue rim light',
        'tratamento': 'hard-surface realistic sci-fi, bolted plates, brushed cold steel #aeb9ca, wire #eaf3ff, no other hues',
        'registro': "premium photoreal sci-fi robot concept art, same family as the Spider web-hub station",
        'evitar': 'legs, limbs reaching out, organic look, tilted perspective, visible sun, lens flare, ground, frame, border',
        'alfa': 'misto',
    },
    'terreno': {
        # seção de projeto construída NO chão do planeta (frente 2, 31/10: "tudo dentro do planeta", nada de bolinha):
        # img2img a partir do recorte da superfície do próprio cliente; a borda some no chão (alfa `borda`)
        'composicao': 'exactly the attached terrain crop seen from orbit, the same framing, relief, coastlines and light, orthographic top-down, no horizon, the built structure integrated into that relief and centered, square; the district always keeps two fixed places clear for the program that draws the ships: ONE flat circular landing apron (an empty paved disc about 17 percent of the district width across, no building, crane, vehicle or ship on it) centred at the lower right, 45 degrees down-right of the centre and 30 percent of the district width away from it, and ONE lit gateway arch on the left edge at the height of the centre, 40 percent of the district width away from it, where the roads enter',
        'luz': 'soft lavender-violet light from the upper left with long shadows, as in the attachment; the structure has its own teal and lavender lights and warm points of light where crowds gather',
        'tratamento': 'premium photoreal satellite imagery, palette basalt #1c1b22 and #3a3744, sea #0e1a2e, glow #5eead4 and #c084fc, nothing else',
        'registro': "premium photoreal sci-fi planetary concept art, the same family as the galaxy's planet surfaces, believable scale for its kind (region > city > complex > construction site), detail that rewards zooming in",
        'evitar': 'visible people, ships or spacecraft parked in the district, buildings on the landing apron, globe, planet edge, sky, frame, border, cartoon, plastic, colors outside the palette',
        'alfa': 'borda',
    },
    'superficie': {
        'composicao': 'camera pointing straight down, orthographic, the image is 100 percent terrain from corner to corner, no globe, no horizon, no curvature, no black margins, evenly detailed so any circular crop works',
        'luz': 'soft violet-lavender key light from the upper left, long ridge shadows, settlement lights glowing teal',
        'tratamento': 'photoreal satellite imagery, palette dark basalt #1c1b22 and #3a3744, shallow sea #0e1a2e, glow #5eead4 and #c084fc, no other hues',
        'registro': "premium photoreal sci-fi planetary concept art, same family as the fleet's stations and planets, fine detail that rewards zooming in",
        'evitar': 'globe, sphere, planet edge, curved horizon, space, stars, recognizable Earth geography, border',
        'alfa': 'nenhum',
    },
}


def montar_brief(item):
    b = dict(FAMILIAS[item.get('familia', 'estacao')])
    b.update({k: v for k, v in (item.get('brief') or {}).items() if v})
    evitar = f"{NUCLEO_EVITAR}, {b['evitar']}" if b.get('evitar') else NUCLEO_EVITAR
    return (f"Create an image. {b['direcao']} SUBJECT: {b['sujeito']} COMPOSITION: {b['composicao']}. LIGHT: {b['luz']}. "
            f"TREATMENT: {b['tratamento']}. REGISTER: {b['registro']}. AVOID: {evitar}. 1:1, highest resolution.")


def brief_detalhe(item, linha, coluna, grade):
    """img2img guiado: o recorte anexado é a lei; o gerador só acrescenta detalhe fino."""
    b = dict(FAMILIAS[item.get('familia', 'estacao')])
    b.update({k: v for k, v in (item.get('brief') or {}).items() if v})
    return ("Create an image. Re-render the attached image as an extreme close-up texture at four times the detail, keeping it "
            "pixel-aligned with the attachment. SUBJECT: exactly the attached crop (part of " + b['sujeito'].rstrip('.') +
            f"; tile row {linha + 1} of {grade}, column {coluna + 1} of {grade}): every shape, edge, opening, light and dark "
            "area stays in the same place and size; add only fine detail: panel seams, bolts, cables, vents, scratches, tiny "
            "lit windows. COMPOSITION: the same framing as the attachment, edge to edge, nothing moved, added or removed, "
            "black areas stay pure black #000000. LIGHT: the same light direction and the same bright and dark areas as the "
            f"attachment. TREATMENT: {b['tratamento']}. REGISTER: {b['registro']}, macro detail. AVOID: {NUCLEO_EVITAR}, "
            "new objects, changed silhouette, changed colors, reframing, zoom, rotation, blur, border. 1:1, highest resolution.")


# ---------------------------------------------------------------- fila, pasta, Supabase
def ler_fila():
    return json.loads(FILA.read_text(encoding='utf-8'))


def gravar_fila(fila):
    FILA.write_text(json.dumps(fila, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')


def item_da_fila(pid):
    for it in ler_fila()['pecas']:
        if it['id'] == pid:
            return it
    sys.exit(f'peça {pid} não está em {FILA}')


def mudar_fila(fn):
    """Lê, muda e grava a fila sob trava: várias peças rodam juntas e gravam o mesmo arquivo."""
    trava = FILA.with_suffix('.trava')
    for _ in range(300):
        try:
            os.close(os.open(trava, os.O_CREAT | os.O_EXCL))
            break
        except FileExistsError:
            time.sleep(0.1)
    try:
        fila = ler_fila()
        fn(fila)
        gravar_fila(fila)
    finally:
        trava.unlink(missing_ok=True)


def marcar(pid, **campos):
    def muda(fila):
        for it in fila['pecas']:
            if it['id'] == pid:
                it.update(campos)
    mudar_fila(muda)


def pasta(pid):
    p = PASTA / pid
    p.mkdir(parents=True, exist_ok=True)
    return p


def env():
    v = dict(os.environ)
    caminho = pathlib.Path.home() / '.sintetica' / 'painel-prod.env'
    if caminho.exists():
        for linha in caminho.read_text(encoding='utf-8').splitlines():
            if '=' in linha and not linha.lstrip().startswith('#'):
                k, x = linha.split('=', 1)
                v.setdefault(k.strip(), x.strip().strip('"'))
    return v


def rpc(funcao, p):
    e = env()
    req = urllib.request.Request(f"{e['A2A_SUPABASE_URL']}/rest/v1/rpc/{funcao}", data=json.dumps({'p': p}).encode(),
                                 headers={'apikey': e['A2A_SUPABASE_KEY'], 'Authorization': f"Bearer {e['A2A_SUPABASE_KEY']}",
                                          'Content-Profile': 'painel', 'Content-Type': 'application/json'}, method='POST')
    for tentativa in range(5):  # banco lento ou 5xx passageiro: espera e tenta de novo
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                return json.loads(r.read())
        except (urllib.error.URLError, TimeoutError) as e:
            if isinstance(e, urllib.error.HTTPError) and e.code < 500 or tentativa == 4:
                raise
            time.sleep(15 * (tentativa + 1))


def pedir_gpt(titulo, prompt, arquivos=(), peca=None):
    r = rpc('vps_pedido_criar', {'agente': 'gpt', 'titulo': titulo[:160], 'prompt': prompt, 'pedido_por': 'fabrica-de-pecas',
                                 'ref': {'tipo': 'imagem', 'arquivos': [str(a) for a in arquivos], 'frente': 'gvi-fabrica',
                                         **({'peca': peca} if peca else {})}})
    return r['id']


def esperar_gpt(ids, limite_min=360):
    """Espera os pedidos (o executor da Oficina roda um por vez) e devolve {id: caminho da imagem | None}.
    Olha a pasta de saída da Oficina e só pergunta ao banco quando ela aparece ou a cada 10 min (dezenas de peças
    esperando juntas, perguntando a cada 20 s, derrubavam o Supabase por tempo esgotado)."""
    fim_, pendentes, prontos, ultima = time.time() + limite_min * 60, set(ids), {}, 0.0
    while pendentes and time.time() < fim_:
        geral = time.time() - ultima > 600
        for i in list(pendentes):
            if not geral and not (SAIDAS_GPT / i / 'resposta.md').exists():
                continue
            try:
                p = rpc('vps_pedido_ver', {'id': i})
            except Exception as e:  # banco lento: tenta na próxima volta
                print(f'  pedido {i[:8]}: banco não respondeu ({e})', flush=True)
                continue
            if p['estado'] in ('feito', 'erro', 'cancelado'):
                pendentes.discard(i)
                # com anexo, a Oficina guarda também a imagem anexada (imagem-1): a gerada é sempre a última
                imgs = sorted((SAIDAS_GPT / i).glob('imagem-*'), key=lambda x: int(x.stem.split('-')[-1])) if p['estado'] == 'feito' else []
                prontos[i] = imgs[-1] if imgs else None
                print(f"  pedido {i[:8]} {p['estado']} {imgs[-1].name if imgs else p.get('erro') or ''}", flush=True)
        if geral:
            ultima = time.time()
        if pendentes:
            time.sleep(30)
    return prontos | {i: None for i in pendentes}


def fim(pid, etapa, **x):
    print(json.dumps({'ok': True, 'id': pid, 'etapa': etapa, **x}, ensure_ascii=False))


# ---------------------------------------------------------------- imagem
def quadrado(im, cor=(0, 0, 0)):
    w, h = im.size
    if w == h:
        return im
    lado = max(w, h)
    q = Image.new('RGB', (lado, lado), cor)
    q.paste(im, ((lado - w) // 2, (lado - h) // 2))
    return q


def borrar(a, raio):
    return np.asarray(Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(raio)), np.float32)


# ---------------------------------------------------------------- etapas
def e_vista(pid, gerador=None, arquivo=None):
    it, d = item_da_fila(pid), pasta(pid)
    gerador = gerador or it.get('gerador', 'gpt')
    if arquivo:
        origem = pathlib.Path(arquivo)
    elif gerador == 'gpt':
        anexos = []
        if it.get('vista_recorte'):  # img2img: o recorte da superfície do cliente vai anexado (coesão com o terreno)
            r = it['vista_recorte']
            fonte = Image.open(RAIZ / r['fonte'] if not pathlib.Path(r['fonte']).is_absolute() else r['fonte']).convert('RGB')
            w, h = fonte.size
            x0, y0, x1, y1 = r['caixa']
            rec = fonte.crop((round(x0 * w), round(y0 * h), round(x1 * w), round(y1 * h)))
            rec = quadrado(rec).resize((max(1024, rec.size[0]),) * 2, Image.LANCZOS)
            rec.save(d / 'recorte.png')
            anexos = [d / 'recorte.png']
        origem = None
        for tentativa in range(3):  # a Oficina pode reiniciar ou perder o Chrome no meio: pede de novo até 3 vezes
            i = pedir_gpt(f'GVI fábrica: vista de {pid}', montar_brief(it), anexos, peca=pid)
            print(f'  vista de {pid}: pedido {i} na fila da Oficina GPT (tentativa {tentativa + 1})', flush=True)
            marcar(pid, estado='vista-na-fila', pedido_vista=i)
            origem = esperar_gpt([i])[i]
            if origem:
                break
        if not origem:
            marcar(pid, estado='erro-vista')
            sys.exit(f'vista de {pid} não saiu (3 tentativas, último pedido {i})')
    else:  # pasta: um Worker do navegador larga a imagem em <pasta>/<id>/vista-entrada.*
        achados = sorted(d.glob('vista-entrada.*'))
        if not achados:
            (d / 'brief.txt').write_text(montar_brief(it), encoding='utf-8')
            fim(pid, 'vista', esperando=str(d / 'vista-entrada.<ext>'), brief=str(d / 'brief.txt'))
            return
        origem = achados[0]
    bruta = Image.open(origem)
    if bruta.mode in ('RGBA', 'LA', 'P') and bruta.convert('RGBA').getchannel('A').getextrema()[0] < 255:
        # peça já recortada (catálogo): sobre preto para o gerador, e o alfa original guardado para a etapa alfa
        rgba = bruta.convert('RGBA')
        fundo = Image.new('RGBA', rgba.size, (0, 0, 0, 255))
        fundo.alpha_composite(rgba)
        quadrado(rgba.getchannel('A').convert('RGB')).convert('L').save(d / 'vista-alfa.png')
        bruta = fundo
    im = quadrado(bruta.convert('RGB'))
    im.save(d / 'vista.png')
    marcar(pid, estado='vista', vista={'lado': im.size[0], 'gerador': gerador, 'origem': str(origem)})
    fim(pid, 'vista', lado=im.size[0])


def esrgan(entrada, saida, lado):
    """Real-ESRGAN x4 na CPU da VPS (~/upscale/up.py) reduzido ao lado pedido; sem ele, Lanczos. Devolve a via usada."""
    up = UPSCALE / 'up.py'
    if up.exists():
        # uma ampliação por vez na VPS (flock), cada uma com os 6 threads: juntas, 4 ao mesmo tempo levavam 15+ min cada
        trava = pathlib.Path.home() / '.sintetica' / 'upscale.lock'
        cmd = [str(UPSCALE / 'venv' / 'bin' / 'python'), str(up), str(entrada), str(saida), str(lado)]
        if shutil.which('flock'):
            cmd = ['flock', str(trava)] + cmd
        subprocess.run(cmd, cwd=UPSCALE, check=True, stdout=subprocess.DEVNULL)
        return 'real-esrgan-x4plus'
    Image.open(entrada).convert('RGB').resize((lado, lado), Image.LANCZOS).save(saida)
    return 'lanczos'


def e_ampliar(pid, lado=None, via=None):
    """Base da coesão. Com detalhe por ladrilho, a mescla só usa a baixa frequência da base: Lanczos basta e poupa a
    CPU (ESRGAN de 1254 a 4096 leva 15-30 min na VPS); o ESRGAN entra só no ladrilho sem detalhe (e_mesclar).
    Sem detalhe (gerador_detalhe nenhum), a base inteira vai ao ESRGAN."""
    it, d = item_da_fila(pid), pasta(pid)
    lado = lado or it.get('lado', 4096)
    via = via or ('esrgan' if it.get('gerador_detalhe') == 'nenhum' else 'lanczos')
    if via == 'esrgan':
        via = esrgan(d / 'vista.png', d / 'ampliada.png', lado)
    else:
        Image.open(d / 'vista.png').convert('RGB').resize((lado, lado), Image.LANCZOS).save(d / 'ampliada.png')
    marcar(pid, estado='ampliada', ampliada={'lado': lado, 'via': via})
    fim(pid, 'ampliar', lado=lado, via=via)


def grade_de(lado, grade, sobra):
    """Recortes sempre quadrados (o gerador devolve 1:1): o da borda desliza para dentro em vez de encolher."""
    passo, caixas = lado // grade, []
    t = min(lado, passo + 2 * sobra)
    for l in range(grade):
        for c in range(grade):
            x0 = min(max(0, c * passo - sobra), lado - t)
            y0 = min(max(0, l * passo - sobra), lado - t)
            caixas.append({'linha': l, 'coluna': c, 'caixa': [x0, y0, x0 + t, y0 + t]})
    return caixas


def e_ladrilhos(pid, grade=None, sobra=None):
    it, d = item_da_fila(pid), pasta(pid)
    grade, sobra = grade or it.get('grade', 3), sobra or it.get('sobra', 160)
    im = Image.open(d / 'ampliada.png').convert('RGB')
    (d / 'ladrilhos').mkdir(exist_ok=True)
    caixas = grade_de(im.size[0], grade, sobra)
    a = np.asarray(im, np.float32)
    for cx in caixas:
        x0, y0, x1, y1 = cx['caixa']
        cx['arquivo'] = f"ladrilhos/l{cx['linha']}c{cx['coluna']}.png"
        im.crop((x0, y0, x1, y1)).save(d / cx['arquivo'])
        cx['vazio'] = bool(a[y0:y1, x0:x1].max() < 12)  # recorte só de fundo preto não vai ao gerador
    (d / 'ladrilhos.json').write_text(json.dumps({'lado': im.size[0], 'grade': grade, 'sobra': sobra, 'caixas': caixas}, indent=1))
    marcar(pid, estado='ladrilhos', ladrilhos={'grade': grade, 'sobra': sobra, 'vazios': sum(c['vazio'] for c in caixas)})
    fim(pid, 'ladrilhos', grade=grade, sobra=sobra, vazios=sum(c['vazio'] for c in caixas))


def e_detalhar(pid, gerador=None):
    it, d = item_da_fila(pid), pasta(pid)
    gerador = gerador or it.get('gerador_detalhe', 'gpt')
    meta = json.loads((d / 'ladrilhos.json').read_text())
    (d / 'detalhes').mkdir(exist_ok=True)
    def faltando():
        return [c for c in meta['caixas'] if not c['vazio']
                and not [x for x in (d / 'detalhes').glob(f"l{c['linha']}c{c['coluna']}.*") if x.suffix != '.txt']]
    falta = faltando()
    # até 3 rodadas: ladrilho cujo pedido deu erro (a Oficina perdeu o Chrome, por exemplo) é pedido de novo
    for _rodada in range(3 if gerador == 'gpt' else 0):
        if not falta:
            break
        it = item_da_fila(pid)
        ids = {}
        # pedido já feito por uma rodada anterior (processo reiniciado): espera ele em vez de pedir de novo
        por_nome = {f"l{c['linha']}c{c['coluna']}": c for c in falta}
        for i in it.get('pedidos_detalhe') or []:
            p = rpc('vps_pedido_ver', {'id': i})
            nome = p.get('titulo', '').rsplit(' ', 1)[-1]
            if nome in por_nome and p['estado'] in ('fila', 'rodando', 'feito'):
                ids[i] = por_nome.pop(nome)
        for c in por_nome.values():
            ids[pedir_gpt(f"GVI fábrica: detalhe {pid} l{c['linha']}c{c['coluna']}", brief_detalhe(it, c['linha'], c['coluna'], meta['grade']),
                          [d / c['arquivo']], peca=pid)] = c
        marcar(pid, estado='detalhe-na-fila', pedidos_detalhe=list(ids))
        for i, caminho in esperar_gpt(list(ids)).items():
            if caminho:
                c = ids[i]
                shutil.copy(caminho, d / 'detalhes' / f"l{c['linha']}c{c['coluna']}{caminho.suffix}")
                for velho in ('final.png', 'final-alfa.png', 'parada.webp'):  # detalhe novo refaz mescla, alfa e corte
                    (d / velho).unlink(missing_ok=True)
        falta = faltando()
    if gerador == 'pasta' and falta:
        for c in falta:
            (d / 'detalhes' / f"l{c['linha']}c{c['coluna']}.brief.txt").write_text(brief_detalhe(it, c['linha'], c['coluna'], meta['grade']), encoding='utf-8')
    feitos = len([p for p in (d / 'detalhes').glob('l*c*.*') if not p.name.endswith('.txt')])
    marcar(pid, estado='detalhada', detalhe={'gerador': gerador, 'feitos': feitos, 'pedidos': len(meta['caixas']) - sum(c['vazio'] for c in meta['caixas'])})
    fim(pid, 'detalhar', gerador=gerador, feitos=feitos)


def e_mesclar(pid, corte=None, limite=None):
    """Baixa frequência da vista ampliada + alta frequência do detalhe; rampa na sobra; ladrilho que foge é recusado."""
    it, d = item_da_fila(pid), pasta(pid)
    meta = json.loads((d / 'ladrilhos.json').read_text())
    base = np.asarray(Image.open(d / 'ampliada.png').convert('RGB'), np.float32)
    lado, sobra = meta['lado'], meta['sobra']
    corte = corte or max(4.0, lado / 512)          # raio do passa-baixa: forma e cor ficam com a vista
    limite = limite or it.get('limite_desvio', 22.0)  # desvio médio (0-255) na baixa frequência acima disso = recusado
    soma, peso = np.zeros_like(base), np.zeros(base.shape[:2], np.float32)
    usados, recusados = 0, []
    for c in meta['caixas']:
        x0, y0, x1, y1 = c['caixa']
        ref = base[y0:y1, x0:x1]
        achados = [p for p in (d / 'detalhes').glob(f"l{c['linha']}c{c['coluna']}.*") if not p.name.endswith('.txt')] if (d / 'detalhes').exists() else []
        tile = None
        if achados:
            det = np.asarray(Image.open(achados[0]).convert('RGB').resize((x1 - x0, y1 - y0), Image.LANCZOS), np.float32)
            desvio = float(np.abs(borrar(det, corte * 2) - borrar(ref, corte * 2)).mean())
            if desvio <= limite:
                tile = borrar(ref, corte) + (det - borrar(det, corte))
                usados += 1
            else:
                recusados.append({'ladrilho': f"l{c['linha']}c{c['coluna']}", 'desvio': round(desvio, 1)})
        if tile is None and (it.get('ampliada') or {}).get('via') != 'lanczos':
            tile = ref  # a base inteira já é ESRGAN
        if tile is None:  # sem detalhe (vazio, recusado ou faltando): ESRGAN só deste recorte, a partir da vista
            vista = Image.open(d / 'vista.png').convert('RGB')
            k = vista.size[0] / lado
            rec = d / 'ladrilhos' / f"esrgan-l{c['linha']}c{c['coluna']}.png"
            if not rec.exists():
                if c.get('vazio'):
                    Image.new('RGB', (x1 - x0, y1 - y0)).save(rec)
                else:
                    fonte = d / 'ladrilhos' / f"vista-l{c['linha']}c{c['coluna']}.png"
                    vista.crop((round(x0 * k), round(y0 * k), round(x1 * k), round(y1 * k))).save(fonte)
                    esrgan(fonte, rec, x1 - x0)
            tile = np.asarray(Image.open(rec).convert('RGB').resize((x1 - x0, y1 - y0), Image.LANCZOS), np.float32)
        h, w = y1 - y0, x1 - x0
        ry = np.minimum(np.arange(h) + 1, np.arange(h)[::-1] + 1).astype(np.float32)
        rx = np.minimum(np.arange(w) + 1, np.arange(w)[::-1] + 1).astype(np.float32)
        ry = np.where((y0 == 0) & (np.arange(h) < h // 2), sobra * 2, ry)
        ry = np.where((y1 == lado) & (np.arange(h) >= h // 2), sobra * 2, ry)
        rx = np.where((x0 == 0) & (np.arange(w) < w // 2), sobra * 2, rx)
        rx = np.where((x1 == lado) & (np.arange(w) >= w // 2), sobra * 2, rx)
        p = np.outer(np.clip(ry / (sobra * 2), 0, 1), np.clip(rx / (sobra * 2), 0, 1)) + 1e-4
        soma[y0:y1, x0:x1] += tile * p[..., None]
        peso[y0:y1, x0:x1] += p
    final = np.clip(soma / peso[..., None], 0, 255)
    final[base.max(axis=2) < 3] = 0  # fundo preto da vista continua preto puro (o alfa depende disso)
    Image.fromarray(final.astype(np.uint8)).save(d / 'final.png')
    marcar(pid, estado='mesclada', mescla={'usados': usados, 'recusados': recusados, 'corte': corte})
    fim(pid, 'mesclar', usados=usados, recusados=recusados)


def rotular(p):
    """Componentes conexos (4 vizinhos) por propagação do menor rótulo; fundo = p.size."""
    n = p.size
    rot = np.where(p, np.arange(n).reshape(p.shape), n)
    for _ in range(4 * max(p.shape)):
        v = rot.copy()
        v[1:] = np.minimum(v[1:], rot[:-1]); v[:-1] = np.minimum(v[:-1], rot[1:])
        v[:, 1:] = np.minimum(v[:, 1:], rot[:, :-1]); v[:, :-1] = np.minimum(v[:, :-1], rot[:, 1:])
        v = np.where(p, v, n)
        if (v == rot).all():
            break
        rot = v
    borda = set(np.unique(np.concatenate([rot[0], rot[-1], rot[:, 0], rot[:, -1]]))) - {n}
    return rot, borda


def no_tamanho(k, forma):
    return np.asarray(Image.fromarray(k.astype(np.uint8) * 255).resize(forma[::-1], Image.BILINEAR)) > 127


def regioes_validas(obj, n=256):
    """Corpos que ficam: componentes (grade n×n) que não tocam a borda do quadro e têm tamanho. Tira o brilho de sol
    no canto que o gerador põe mesmo com AVOID e lasca solta; se tudo toca a borda, fica o maior."""
    p = np.asarray(Image.fromarray(obj.astype(np.uint8) * 255).resize((n, n), Image.BILINEAR)) > 64
    rot, borda = rotular(p)
    rotulos, tam = np.unique(rot[p], return_counts=True)
    if not len(rotulos):
        return np.ones(obj.shape, bool)
    validos = [r for r, t in zip(rotulos, tam) if r not in borda and t >= max(20, tam.max() * 0.02)] or [rotulos[tam.argmax()]]
    k = Image.fromarray(np.isin(rot, validos).astype(np.uint8) * 255).filter(ImageFilter.MaxFilter(7))
    return no_tamanho(np.asarray(k) > 0, obj.shape)


def buracos_pequenos(escuro, n=256, fracao=0.0008):
    """Vãos escuros fechados e pequenos (fresta do casco) viram opacos; vão grande fechado (miolo do andaime) fica vazio."""
    p = np.asarray(Image.fromarray(escuro.astype(np.uint8) * 255).resize((n, n), Image.BILINEAR)) > 127
    rot, borda = rotular(p)
    rotulos, tam = np.unique(rot[p], return_counts=True)
    peq = [r for r, t in zip(rotulos, tam) if r not in borda and t < n * n * fracao]
    return no_tamanho(np.isin(rot, peq), escuro.shape)


def e_alfa(pid, modo=None):
    it, d = item_da_fila(pid), pasta(pid)
    modo = modo or it.get('alfa') or FAMILIAS[it.get('familia', 'estacao')]['alfa']
    a = np.asarray(Image.open(d / 'final.png').convert('RGB'), np.float32)
    if modo != 'nenhum' and (d / 'vista-alfa.png').exists():
        modo = 'original'  # o recorte que a peça já tinha, ampliado
    if modo == 'borda':  # recorte de terreno: opaco no meio, some no chão nos 18% de fora (frente 2)
        n = a.shape[0]
        t = np.minimum(np.arange(n), np.arange(n)[::-1]) / (n * 0.18)
        r = np.clip(np.minimum.outer(t, t), 0, 1)
        al, cor = r * r * (3 - 2 * r), a
    elif modo == 'original':
        al = np.asarray(Image.open(d / 'vista-alfa.png').resize(a.shape[1::-1], Image.LANCZOS), np.float32) / 255
        cor = a
    elif modo == 'luz':  # luz aditiva sobre preto: alfa = maior canal (com piso), cor = rgb / alfa
        al = np.clip((a.max(axis=2) - 6) / (255 - 6), 0, 1) ** 0.8
        cor = np.where(al[..., None] > 0.01, a / np.maximum(al[..., None], 1e-3), 0)
    elif modo == 'silhueta':  # corpo escuro (rocha, planeta): fundo = preto ligado aos cantos; dentro fica opaco
        lum = a.max(axis=2)
        m = Image.fromarray(np.where(lum > 14, 255, 0).astype(np.uint8)).copy()
        from PIL import ImageDraw
        for canto in ((0, 0), (m.size[0] - 1, 0), (0, m.size[1] - 1), (m.size[0] - 1, m.size[1] - 1)):
            if m.getpixel(canto) == 0:
                ImageDraw.floodfill(m, canto, 100)
        sil = (np.asarray(m) != 100) & regioes_validas(np.asarray(m) != 100)
        al, cor = borrar(sil.astype(np.float32) * 255, 1.2) / 255, a
    elif modo == 'misto':
        # estação e nave: a SILHUETA sai da base ampliada (forma estável, sem o escurecido do detalhe): tudo acima do
        # preto é corpo; vão preto fechado pequeno (fresta) é corpo, vão grande (miolo do andaime) é vazio; o que toca a
        # borda do quadro (sol no canto) sai. Fora da silhueta, só o brilho (leque de tinta, halo de motor), translúcido.
        lum = a.max(axis=2)
        base = d / 'ampliada.png'
        lb = borrar(np.asarray(Image.open(base).convert('RGB'), np.float32), 2).max(axis=2) if base.exists() else lum
        if lb.shape != lum.shape:
            lb = np.asarray(Image.fromarray(lb.astype(np.uint8)).resize(lum.shape[::-1], Image.BILINEAR), np.float32)
        corpo = lb > 20
        corpo |= buracos_pequenos(~corpo)
        validos = regioes_validas(corpo)
        corpo &= validos
        sil = borrar(corpo.astype(np.float32) * 255, 1.5) / 255
        perto = np.clip(borrar(validos.astype(np.float32) * 255, a.shape[0] / 48) / 255 * 3, 0, 1)
        brilho = np.clip((lum - 10) / 60, 0, 1) * perto
        al = np.maximum(sil, brilho)
        cor = np.where(al[..., None] > 0.02, np.minimum(a / np.maximum(al[..., None], 1e-3), 255), 0)
    else:
        al, cor = np.ones(a.shape[:2], np.float32), a
    rgba = np.dstack([np.clip(cor, 0, 255), al * 255]).astype(np.uint8)
    Image.fromarray(rgba, 'RGBA').save(d / 'final-alfa.png')
    # conferência sobre magenta (método §3): o fundo some, o corpo não fica translúcido
    m = Image.new('RGBA', (1024, 1024), (255, 0, 255, 255))
    m.alpha_composite(Image.fromarray(rgba, 'RGBA').resize((1024, 1024), Image.LANCZOS))
    m.convert('RGB').save(d / 'conferir-magenta.jpg', quality=88)
    canto = int(rgba[:8, :8, 3].max())
    marcar(pid, estado='alfa', alfa=modo)
    fim(pid, 'alfa', modo=modo, canto=canto)


def corpo_de(it):
    """Chave de corpo do contrato (docs/integracoes/niveis-de-detalhe.md §2): estação de projeto = secoes/<projeto>--<seção>
    (slugs de scripts/galaxia/secoes.json); o resto = pecas/<id>, ou o que o item disser em `corpo`."""
    return it.get('corpo') or f"pecas/{it['id']}"


def e_piramide(pid, versao=None):
    """Corta pelo cortador do contrato (scripts/pecas/piramide.py): <corpo>/<versao>/<z>/<x>-<y>.webp + manifesto."""
    sys.path.insert(0, str(pathlib.Path(__file__).parent))
    import piramide
    it, d = item_da_fila(pid), pasta(pid)
    fonte = d / ('final-alfa.png' if (d / 'final-alfa.png').exists() else 'final.png')
    if not versao:  # f = fábrica (a do motor-lod é a); recorte novo no mesmo dia sobe a letra (ladrilho publicado não se sobrescreve)
        hoje, antes = time.strftime('%Y-%m-%d'), it.get('versao') or ''
        versao = f"{hoje}{chr(ord(antes[-1]) + 1)}" if antes.startswith(hoje) and antes in (it.get('versoes_publicadas') or []) else (antes if antes.startswith(hoje) else hoje + 'f')
    saida = d / 'lod'
    shutil.rmtree(saida, ignore_errors=True)
    origem = {'gerador': (it.get('vista') or {}).get('gerador') or it.get('gerador'), 'detalhe': (it.get('detalhe') or {}).get('gerador'),
              'ampliador': (it.get('ampliada') or {}).get('via'), 'coesao': 'vista ampliada + detalhe por ladrilho (img2img guiado) + mescla',
              'pedacos4k': [[0, 0, 0]], 'por': 'fabrica-de-pecas', 'brief': montar_brief(it) if it.get('gerador') != 'arquivo' else None,
              # a cidade com a clareira de pouso e o portão nas âncoras que a galáxia desenha (acoes.ts, ANCORAS_DA_CIDADE)
              **({'ancoras': 'pouso:45:0.30:0.085;portao:180:0.40'} if it.get('familia') == 'terreno' else {})}
    im = Image.open(fonte)
    if it.get('proporcao'):  # peça que não é quadrada (tronco de aranha 0,42 x 1): tira central; o cortador a centra num quadrado
        W, H = im.size
        w = round(H * it['proporcao'])
        im = im.crop(((W - w) // 2, 0, (W - w) // 2 + w, H))
        fonte = d / 'final-recortada.png'
        im.save(fonte)
    m = piramide.cortar(fonte, corpo_de(it), saida, versao, it.get('porque', ''), origem)
    for nome, lado_max, q in (('parada', 1024, 90), ('mini', 256, 88)):
        t = im.copy()
        t.thumbnail((lado_max, lado_max), Image.LANCZOS)
        t.save(d / f'{nome}.webp', quality=q, method=6)
    marcar(pid, estado='piramide', corpo=m['corpo'], versao=m['versao'], piramide={'zMax': m['zMax'], 'alfa': m['alfa']})
    fim(pid, 'piramide', corpo=m['corpo'], versao=m['versao'], zMax=m['zMax'])


def e_publicar(pid, destino=None):
    """Sobe ao bucket público galaxia-lod (ladrilhos, manifesto, índice: piramide.py publicar); `--destino` copia
    a pasta cortada para outro lugar em vez de subir."""
    it, d = item_da_fila(pid), pasta(pid)
    if destino:
        shutil.copytree(d / 'lod', pathlib.Path(destino), dirs_exist_ok=True)
        fim(pid, 'publicar', em=destino)
        return
    sys.path.insert(0, str(pathlib.Path(__file__).parent))
    import piramide
    piramide.publicar(d / 'lod')
    marcar(pid, estado='publicada', publicada=f"galaxia-lod/{corpo_de(it)}/{it.get('versao')}",
           versoes_publicadas=sorted(set((it.get('versoes_publicadas') or []) + [it.get('versao')])))
    fim(pid, 'publicar', corpo=corpo_de(it), versao=it.get('versao'))


FEITO = {'vista': 'vista.png', 'ampliar': 'ampliada.png', 'ladrilhos': 'ladrilhos.json',  # detalhar sempre roda (sem falta, não pede)
         'mesclar': 'final.png', 'alfa': 'final-alfa.png', 'piramide': 'parada.webp'}


def recolher_vista(pid):
    """Vista pedida por um processo que caiu: se o pedido já saiu na Oficina, traz a imagem."""
    it = item_da_fila(pid)
    if (pasta(pid) / 'vista.png').exists() or not it.get('pedido_vista'):
        return
    p = rpc('vps_pedido_ver', {'id': it['pedido_vista']})
    imgs = sorted((SAIDAS_GPT / it['pedido_vista']).glob('imagem-*'), key=lambda x: int(x.stem.split('-')[-1])) if p['estado'] == 'feito' else []
    if imgs:
        e_vista(pid, arquivo=imgs[-1])
    elif p['estado'] in ('fila', 'rodando'):
        esperar_gpt([it['pedido_vista']])
        recolher_vista(pid)


def e_tudo(pid, ate='piramide', **op):
    recolher_vista(pid)
    for etapa in ETAPAS[:ETAPAS.index(ate) + 1]:
        if etapa in FEITO and (pasta(pid) / FEITO[etapa]).exists():
            continue
        {'vista': lambda: e_vista(pid, op.get('gerador')), 'ampliar': lambda: e_ampliar(pid),
         'ladrilhos': lambda: e_ladrilhos(pid), 'detalhar': lambda: e_detalhar(pid, op.get('gerador_detalhe')),
         'mesclar': lambda: e_mesclar(pid), 'alfa': lambda: e_alfa(pid), 'piramide': lambda: e_piramide(pid),
         'publicar': lambda: e_publicar(pid)}[etapa]()
        if etapa == 'vista' and not (pasta(pid) / 'vista.png').exists():
            return  # esperando um Worker do navegador


def e_lote(prioridade=None, maximo=4, ate='piramide'):
    """Vistas de várias peças entram juntas na fila (a Oficina roda uma a uma); depois cada peça segue a linha."""
    pecas = [p for p in ler_fila()['pecas'] if p.get('gerador') == 'gpt' and p['estado'] == 'pendente'
             and (prioridade is None or p.get('prioridade') == prioridade)][:maximo]
    ids = {}
    for it in pecas:
        i = pedir_gpt(f"GVI fábrica: vista de {it['id']}", montar_brief(it), peca=it['id'])
        ids[i] = it['id']
        marcar(it['id'], estado='vista-na-fila', pedido_vista=i)
        print(f"  vista de {it['id']}: pedido {i}", flush=True)
    for i, caminho in esperar_gpt(list(ids)).items():
        if caminho:
            e_vista(ids[i], arquivo=caminho)
    for pid in ids.values():
        if (pasta(pid) / 'vista.png').exists():
            e_tudo(pid, ate)


def e_novo(a):
    fila = ler_fila()
    if any(p['id'] == a.id for p in fila['pecas']):
        sys.exit(f'peça {a.id} já está na fila')
    fila['pecas'].append({'id': a.id, 'corpo': a.corpo, 'elemento': a.elemento, 'familia': a.familia, 'prioridade': a.prioridade,
                          'cliente': a.cliente, 'projeto': a.projeto, 'niveis': None, 'lado': 4096, 'grade': 3,
                          'brief': {'direcao': a.direcao, 'sujeito': a.sujeito}, 'gerador': 'gpt', 'gerador_detalhe': 'gpt',
                          'estado': 'pendente', 'porque': a.porque, 'pedido_por': a.pedido_por,
                          **({'vista_recorte': {'fonte': a.recorte or f'apps/painel/public/painel/galaxia/hd/superficie-{a.projeto}.webp',
                                                'caixa': [float(x) for x in (a.caixa or '0.372,0.372,0.628,0.628').split(',')]},
                              'lado': 4096 if a.escala in ('regiao', 'cidade') else 2048, 'grade': 3 if a.escala in ('regiao', 'cidade') else 2}
                             if a.familia == 'terreno' else {})})
    gravar_fila(fila)
    fim(a.id, 'novo')


def main():
    sys.stdout.reconfigure(encoding='utf-8')
    ap = argparse.ArgumentParser(description='Fábrica de peças 4K da galáxia viva')
    sp = ap.add_subparsers(dest='cmd', required=True)
    f = sp.add_parser('fila'); f.add_argument('--estado')
    n = sp.add_parser('novo')
    for k in ('id', 'elemento', 'sujeito'):
        n.add_argument(f'--{k}', required=True)
    n.add_argument('--familia', default='estacao', choices=list(FAMILIAS))
    n.add_argument('--direcao', default='Orbital station of one software project of a client, seen in a living galaxy of AI agents.')
    n.add_argument('--corpo', help='chave do contrato, ex. secoes/iocus--admin (padrão pecas/<id>)')
    n.add_argument('--cliente'); n.add_argument('--projeto'); n.add_argument('--porque', default='')
    n.add_argument('--caixa', help='família terreno: recorte da superfície em frações x0,y0,x1,y1 (padrão o centro)')
    n.add_argument('--recorte', help='família terreno: imagem da superfície (padrão hd/superficie-<projeto>.webp do painel)')
    n.add_argument('--escala', default='regiao', choices=['regiao', 'cidade', 'complexo', 'obra'], help='família terreno: 4096 para região e cidade, 2048 para o resto')
    n.add_argument('--prioridade', type=int, default=1); n.add_argument('--pedido-por', default='maquina-viva')
    for nome in ('prompt', 'vista', 'ampliar', 'ladrilhos', 'detalhar', 'mesclar', 'alfa', 'piramide', 'publicar', 'tudo'):
        s = sp.add_parser(nome); s.add_argument('id')
        if nome == 'vista': s.add_argument('--gerador', choices=['gpt', 'pasta']); s.add_argument('--arquivo')
        if nome == 'ampliar': s.add_argument('--lado', type=int); s.add_argument('--via', choices=['esrgan', 'lanczos'])
        if nome == 'ladrilhos': s.add_argument('--grade', type=int); s.add_argument('--sobra', type=int)
        if nome == 'detalhar': s.add_argument('--gerador', choices=['gpt', 'pasta', 'nenhum'])
        if nome == 'alfa': s.add_argument('--modo', choices=['luz', 'silhueta', 'misto', 'borda', 'nenhum'])
        if nome == 'piramide': s.add_argument('--versao')
        if nome == 'publicar': s.add_argument('--destino')
        if nome == 'tudo': s.add_argument('--ate', default='publicar', choices=ETAPAS); s.add_argument('--gerador'); s.add_argument('--gerador-detalhe')
    lo = sp.add_parser('lote'); lo.add_argument('--prioridade', type=int); lo.add_argument('--max', type=int, default=4)
    lo.add_argument('--ate', default='publicar', choices=ETAPAS)
    a = ap.parse_args()
    c = a.cmd
    if c == 'fila':
        for p in ler_fila()['pecas']:
            if not a.estado or p['estado'] == a.estado:
                print(f"{p.get('prioridade', '-')}  {p['estado']:<16} {p['id']:<34} {p.get('gerador', '')}")
    elif c == 'novo': e_novo(a)
    elif c == 'prompt': print(montar_brief(item_da_fila(a.id)))
    elif c == 'vista': e_vista(a.id, a.gerador, a.arquivo)
    elif c == 'ampliar': e_ampliar(a.id, a.lado, a.via)
    elif c == 'ladrilhos': e_ladrilhos(a.id, a.grade, a.sobra)
    elif c == 'detalhar': e_detalhar(a.id, a.gerador)
    elif c == 'mesclar': e_mesclar(a.id)
    elif c == 'alfa': e_alfa(a.id, a.modo)
    elif c == 'piramide': e_piramide(a.id, a.versao)
    elif c == 'publicar': e_publicar(a.id, a.destino)
    elif c == 'tudo': e_tudo(a.id, a.ate, gerador=a.gerador, gerador_detalhe=a.gerador_detalhe)
    elif c == 'lote': e_lote(a.prioridade, a.max, a.ate)


if __name__ == '__main__':
    main()
