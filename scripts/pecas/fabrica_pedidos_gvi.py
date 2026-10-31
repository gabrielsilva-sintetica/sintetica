"""Pedidos de peças das frentes da galáxia viva (31/10/2026) que entram na fila da fábrica (scripts/pecas/fabrica.py).

- frente 3 (agentes-em-acao): 6 peças de ação, `pecas/acao-*`;
- frente 2 (projetos-dos-planetas): as seções do banco que ainda não tinham estação, `secoes/<projeto>--<seção>`;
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
            if pid in ja:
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
    f.mudar_fila(acrescentar)
    for pid in CATALOGO:
        if pid in novos:
            f.e_vista(pid, arquivo=pathlib.Path(a.publico) / f'{pid}.webp')
    print(' '.join(novos))


if __name__ == '__main__':
    main()
