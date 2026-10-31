"""Pedidos de peças das frentes da galáxia viva (31/10/2026) que entram na fila da fábrica (scripts/pecas/fabrica.py).

- frente 3 (agentes-em-acao): 6 peças de ação, `pecas/acao-*`;
- frente 2 (projetos-dos-planetas): cada seção como estrutura construída no terreno do planeta (img2img do recorte da
  superfície do cliente), `secoes/<projeto>--<seção>`; as estações soltas do primeiro brief ficam `substituida`;
- frente 1 (motor-lod): peças do catálogo que borram, só Real-ESRGAN (sem detalhe por ladrilho), `pecas/<id>`.
Pode rodar de novo: peça que já está na fila é pulada. Uso (VPS): python3 scripts/pecas/fabrica_pedidos_gvi.py [--publico DIR]
"""
import argparse
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import fabrica as f  # noqa: E402

ACAO = 'Game piece for a living space-strategy galaxy of AI agents, the action of an agent working over a planet.'
SECAO = 'Small orbital base of one software project of a client, landed on the surface of its planet, seen in a living galaxy of AI agents; its shape says what the project does.'

# id, corpo, família, sujeito, brief extra, alfa, gerador do detalhe, porquê
PEDIDOS = [
    ('acao-andaime', 'pecas/acao-andaime', 'estacao',
     'a three-storey square orbital construction scaffold of light metal trusses with glowing amber joints, open in the middle, standing over a planet surface patch.',
     {'tratamento': 'clean crisp 3D, light brushed metal struts #d9d6e3, joints glowing amber #fdba74, dark violet accents #2a1f3d, no other hues'},
     None, 'gpt', 'Frente 3: andaime de obra sobre a seção (AcaoNaSecao).'),
    ('acao-drone-de-pintura', 'pecas/acao-drone-de-pintura', 'nave',
     "a small brush-ship of the Distilla agent that paints surfaces: a drop-shaped pink-lilac glass hull with an emitter nozzle at the front and two tanks of glowing paint.",
     {'tratamento': 'clean crisp 3D, pink-lilac glass #f0abfc, violet #7c3aed, graphite frame #2a2833, nozzle glowing pink, no other hues', 'evitar': 'smoke, beam leaving the frame, stars, planet, visible sun, frame, border'},
     None, 'gpt', 'Frente 3: nave-pincel da Distilla.'),
    ('acao-feixe-de-pintura', 'pecas/acao-feixe-de-pintura', 'nave',
     'a painting beam effect: a thin pink cone coming out of a small nozzle at the top and opening downward into a glowing mist of paint particles and splashes.',
     {'composicao': 'vertical, nozzle at the top center, mist at the bottom, fills 80% of the frame, pure black background #000000, nothing cut by the edges',
      'luz': 'additive glow, bright core, soft edges', 'tratamento': 'clean VFX, pink #f0abfc and lilac #c084fc, no other hues',
      'registro': 'clean game VFX sprite', 'evitar': 'ship, ground, solid dark shape, stars, frame, border'},
     'luz', 'nenhum', 'Frente 3: feixe de pintura (mistura screen).'),
    ('acao-faiscas-de-fundicao', 'pecas/acao-faiscas-de-fundicao', 'nave',
     'a burst of sparks and molten metal from a landed foundry: an orange fan of sparks with glowing incandescent drops spreading downward.',
     {'composicao': 'seen from above, fan opening downward from the top center, fills 80% of the frame, pure black background #000000, nothing cut by the edges',
      'luz': 'additive orange glow', 'tratamento': 'clean crisp VFX, orange #fdba74 and white-hot #fff4e0, no other hues',
      'registro': 'clean game VFX sprite', 'evitar': 'heavy grey smoke, ground, stars, frame, border'},
     'luz', 'nenhum', 'Frente 3: faíscas da fundição pousada.'),
    ('acao-guindaste-de-estaleiro', 'pecas/acao-guindaste-de-estaleiro', 'estacao',
     'the crane arm of a landed orbital shipyard: an articulated light-metal arm with a cable and hook and an amber light at the tip, base at center-left, arm reaching to the right.',
     {'tratamento': 'clean crisp 3D, light metal #d9d6e3, dark violet #2a1f3d, amber light #fdba74, no other hues', 'evitar': 'hanging cargo, planet, stars, visible sun, frame, border'},
     None, 'gpt', 'Frente 3: guindaste do estaleiro pousado.'),
    ('acao-anel-de-obra', 'pecas/acao-anel-de-obra', 'nave',
     'a holographic construction ring on the ground of a planet: a perfectly circular segmented ring with site markings and a soft glow, thin and clean.',
     {'composicao': 'straight top view, perfectly circular and centered, fills 85% of the frame, pure black background #000000',
      'luz': 'additive glow', 'tratamento': 'clean hologram, neutral light tone #e8e6f0 so color can be tinted on top, no other hues',
      'registro': 'clean game UI hologram sprite', 'evitar': 'numbers, arrows, tilted perspective, ground, stars, frame, border'},
     'luz', 'nenhum', 'Frente 3: anel de obra no chão da seção.'),
    # frente 2: seções que faltavam (as 9 primeiras já estão na fila desde o começo)
    ('estacao-iocus-admin-apk', 'secoes/iocus--admin-apk', 'estacao',
     'a small hangar with an Android phone docked in it reading glowing wristbands, mint accent lights #7ee0b5.', {}, None, 'gpt',
     'Frente 2: Admin no Android do IOCUS (leitura de pulseiras).'),
    ('estacao-k2con-portal', 'secoes/k2con--portal', 'estacao',
     'an entrance gate base: a wide arched gate with a catalog of modules as lit bays around it, lilac accent lights #c9a7ff.', {}, None, 'gpt',
     'Frente 2: Portal K2CON.'),
    ('estacao-k2con-api', 'secoes/k2con--k2con-api', 'estacao',
     'a compact data tower with stacked server rings and data conduits, coral accent lights #ff9f7a.', {}, None, 'gpt', 'Frente 2: API K2CON.'),
    ('estacao-k2con-administrativo', 'secoes/k2con--administrativo', 'estacao',
     'a construction site base: a circular platform with scaffolds and marked foundations, a few cranes, unfinished modules, grey-blue accent #b8c4d6.', {}, None, 'gpt',
     'Frente 2: Administrativo e financeiro da K2CON, frente ainda sem código (canteiro).'),
    ('estacao-aurea-plataforma', 'secoes/aurea-custodia--plataforma', 'estacao',
     'a vault-market base for precious coins and metals: trading counters around a central round vault, small vault doors, discreet gold details, mint accent lights #7ee0b5.', {}, None, 'gpt',
     'Frente 2: plataforma da Áurea Custódia (custódia de numismática).'),
    ('estacao-aurea-admin', 'secoes/aurea-custodia--admin', 'estacao',
     'a custody control room base: a low command dome with logistics bays and withdrawal docks, amber accent lights #f5c26b.', {}, None, 'gpt', 'Frente 2: admin da Áurea Custódia.'),
    ('estacao-aurea-estacao', 'secoes/aurea-custodia--estacao', 'estacao',
     'an analysis bench base: a precision workbench under a glass canopy with a camera arm over a single coin, yellow accent lights #ffe27a.', {}, None, 'gpt',
     'Frente 2: estação de análise de moedas da Áurea Custódia.'),
    ('estacao-aurea-academy', 'secoes/aurea-custodia--academy', 'estacao',
     'a small public auditorium and showcase base: a curved amphitheater roof and display windows, sky-blue accent lights #9fd3ff.', {}, None, 'gpt', 'Frente 2: Academy da Áurea Custódia.'),
    ('estacao-via-permuta-whatsapp', 'secoes/via-permuta--agente-whatsapp', 'estacao',
     'a messaging antenna base of a barter network: a tall antenna with many small abstract speech-bubble pods orbiting it, no letters, yellow accent lights #ffe27a.', {}, None, 'gpt',
     'Frente 2: agente de WhatsApp da Via Permuta (~4.700 associados).'),
    ('estacao-fensor-criativos', 'secoes/fensor--criativos-e-trafego', 'estacao',
     'a creative studio base: a ring of large blank display screens and funnel-shaped traffic intakes guiding streams of light into the studio, grey-blue accent #b8c4d6.', {}, None, 'gpt',
     'Frente 2: criativos e tráfego da Fensor.'),
]

# frente 2, brief novo (31/10, substitui as "bases de seção"; o Gabriel reprovou "bolinhas de projeto"): cada seção é uma
# estrutura construída NO terreno do planeta, img2img do recorte da superfície do cliente (hd/superficie-<projeto>.webp)
# id da seção, escala, caixa (frações x0, y0, x1, y1), sujeito
TERRENO = 'Terrain cut of a planet seen from orbit with a structure built on it, for a living galaxy of AI agents; the structure says what a software project of the client does.'
CENTRO = (0.372, 0.372, 0.628, 0.628)
SECOES_TERRENO = [
    ('iocus--admin', 'regiao', CENTRO, 'the command center of an indoor kids park: a ring of low operations buildings among the domes, wristband gates, cashier plazas and a lit financial block.'),
    ('k2con--sistema-de-parcerias', 'regiao', CENTRO, 'the central ring citadel already in the terrain, made alive: commission offices, docks for four kinds of partners on the bridges, sober and financial.'),
    ('iocus--app', 'cidade', (0.639, 0.361, 0.781, 0.503), 'a city of thin signal towers radiating to the domes (the visitor app and web app), with paths of light leading to the entrances.'),
    ('iocus--site', 'complexo', (0.587, 0.636, 0.672, 0.721), 'a public showcase: a glass pavilion with a plaza at the entrance of a dome.'),
    ('iocus--backend', 'cidade', (0.299, 0.607, 0.442, 0.749), 'a compact dense district of power plants and data centers with ducts of light running to every dome.'),
    ('iocus--nfc-agent', 'complexo', (0.248, 0.389, 0.333, 0.475), 'a reading post at the turnstile, short antennas.'),
    ('iocus--admin-apk', 'complexo', (0.457, 0.237, 0.543, 0.322), 'a small hangar of handheld devices.'),
    ('k2con--portal', 'complexo', (0.457, 0.237, 0.543, 0.322), 'the entrance gate of the territory.'),
    ('k2con--k2con-api', 'complexo', (0.457, 0.678, 0.543, 0.763), 'a data tower.'),
    ('k2con--landing-pages', 'obra', (0.464, 0.166, 0.536, 0.237), 'a construction site: marked and leveled ground, foundations, switched-off cranes, few lights.'),
    ('k2con--administrativo', 'obra', (0.763, 0.464, 0.834, 0.536), 'a construction site: marked and leveled ground, foundations, switched-off cranes, few lights.'),
    ('k2con--marketing', 'obra', (0.464, 0.763, 0.536, 0.834), 'a construction site: marked and leveled ground, foundations, switched-off cranes, few lights.'),
    ('k2con--social-selling', 'obra', (0.166, 0.464, 0.237, 0.536), 'a construction site: marked and leveled ground, foundations, switched-off cranes, few lights.'),
    ('aurea-custodia--plataforma', 'regiao', CENTRO, 'the coin vault-market in the rings of vaults of the terrain, lit counters and vaults.'),
    ('aurea-custodia--admin', 'complexo', (0.457, 0.237, 0.543, 0.322), 'a control room and logistics yard.'),
    ('aurea-custodia--estacao', 'complexo', (0.266, 0.568, 0.352, 0.653), 'an analysis bench building for coins.'),
    ('aurea-custodia--academy', 'complexo', (0.648, 0.568, 0.734, 0.653), 'a public auditorium.'),
    ('via-permuta--agente-whatsapp', 'regiao', CENTRO, 'the central trading port of the island mesh, lit piers and messengers of light between the islands.'),
    ('fensor--criativos-e-trafego', 'regiao', CENTRO, 'the plaza of signal towers where the rivers of light (traffic) flow in, with studios.'),
]
PRIORIDADE_TERRENO = ['iocus--admin', 'k2con--sistema-de-parcerias', 'iocus--app', 'iocus--site']

# frente 1 (motor-lod): peças do catálogo que hoje param em 1024 px; só ESRGAN, alfa original preservado
CATALOGO = ['estacao', 'estacao-de-batalha', 'nave', 'worker', 'satelite', 'cruzador', 'fundicao', 'estaleiro', 'estacao-veluna',
            'estacao-sintetica-site', 'porto-orbital', 'estacao-servico-supabase', 'estacao-servico-fly', 'estacao-servico-vercel',
            'estacao-servico-github', 'estacao-servico-googledrive', 'planeta-1', 'planeta-2', 'planeta-3', 'planeta-4', 'planeta-5',
            'planeta-6', 'planeta-aurea-custodia', 'planeta-fensor', 'planeta-via-permuta']


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--publico', default=str(f.RAIZ / 'apps' / 'painel' / 'public' / 'painel' / 'galaxia'))
    a = ap.parse_args()
    novos = []

    def acrescentar(fila):
        ja = {p['id'] for p in fila['pecas']}
        for pid, corpo, fam, suj, extra, alfa, det, porque in PEDIDOS:
            if pid in ja or corpo.startswith('secoes/'):  # seção agora é estrutura no terreno (SECOES_TERRENO)
                continue
            dire = ACAO if pid.startswith('acao-') else SECAO
            fila['pecas'].append({'id': pid, 'corpo': corpo, 'elemento': 'acao' if pid.startswith('acao-') else 'estacao-projeto', 'familia': fam,
                                  'prioridade': 2 if pid.startswith('acao-') else 1, 'niveis': 'z0-3 (512 a 4096)', 'lado': 4096, 'grade': 3,
                                  'brief': {'direcao': dire, 'sujeito': suj, **extra}, 'gerador': 'gpt', 'gerador_detalhe': det,
                                  **({'alfa': alfa} if alfa else {}), 'estado': 'pendente', 'porque': porque})
            novos.append(pid)
        for pid in CATALOGO:
            if pid in ja:
                continue
            fila['pecas'].append({'id': pid, 'corpo': f'pecas/{pid}', 'elemento': 'piramide', 'familia': 'planeta' if pid.startswith('planeta') else 'estacao',
                                  'prioridade': 3, 'niveis': 'z0-3 (512 a 4096)', 'lado': 4096, 'grade': 3,
                                  'brief': {'direcao': 'Existing piece of a living galaxy of AI agents.', 'sujeito': f'the existing {pid} piece'},
                                  'gerador': 'arquivo', 'gerador_detalhe': 'nenhum', 'estado': 'pendente',
                                  'porque': 'Frente 1 (motor-lod): peça do catálogo parava em 1024 px; Real-ESRGAN x4 com o alfa original',
                                  'vista_de': f'apps/painel/public/painel/galaxia/{pid}.webp'})
            novos.append(pid)
        for sec, escala, caixa, suj in SECOES_TERRENO:
            pid = f'secao-{sec}'
            if pid in ja:
                continue
            projeto = sec.split('--')[0]
            grande = escala in ('regiao', 'cidade')
            fila['pecas'].append({'id': pid, 'corpo': f'secoes/{sec}', 'elemento': f'secao-{escala}', 'familia': 'terreno',
                                  'prioridade': 0 if sec in PRIORIDADE_TERRENO else 1, 'cliente': projeto, 'projeto': sec,
                                  'niveis': 'z0-3 (4096)' if grande else 'z0-2 (2048)', 'lado': 4096 if grande else 2048, 'grade': 3 if grande else 2,
                                  'brief': {'direcao': TERRENO, 'sujeito': f'{escala}: {suj}'}, 'gerador': 'gpt', 'gerador_detalhe': 'gpt',
                                  'vista_recorte': {'fonte': f'apps/painel/public/painel/galaxia/hd/superficie-{projeto}.webp', 'caixa': list(caixa)},
                                  'estado': 'pendente', 'porque': f'Frente 2 (31/10): seção dentro do planeta, {escala}, no recorte {list(caixa)} da superfície do cliente'})
            novos.append(pid)
        # as estações soltas de seção do primeiro brief saem da linha (o Gabriel reprovou "bolinhas de projeto")
        for p in fila['pecas']:
            if p.get('corpo', '').startswith('secoes/') and p['id'].startswith('estacao-') and p['estado'] != 'substituida':
                p['estado'] = 'substituida'
                p['porque'] += ' | substituída pela estrutura no terreno (secao-*)'
    f.mudar_fila(acrescentar)
    for pid in CATALOGO:
        if pid in novos:
            f.e_vista(pid, arquivo=pathlib.Path(a.publico) / f'{pid}.webp')
    print(' '.join(novos))


if __name__ == '__main__':
    main()
