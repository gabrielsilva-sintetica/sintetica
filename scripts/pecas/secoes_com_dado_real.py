"""Briefs das seções no terreno com o dado real de cada projeto (Gabriel, 31/10: "as construções tem que ter conexão com o
projeto, com a empresa, etc, não é pra serem aleatórias e genéricas!").

Fonte de cada sujeito: `painel.project_sections` (resumo e pastas tirados do repositório pela varredura da frente 2) e
`contexto/projetos/<projeto>.md`. Cada estrutura mostra o que o produto faz para o cliente, o setor da empresa e, num
farol pequeno, a obra da Sintetica (o triângulo de luz violeta da marca, sem letras).

Uso (VPS, na pasta da fábrica): python3 scripts/pecas/secoes_com_dado_real.py  → troca o sujeito das peças secao-* na
fila, guarda o anterior em `brief.sujeito_anterior` e marca a peça para refazer (apaga a pasta de trabalho, mantém o recorte).
"""
import pathlib
import shutil
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import fabrica as f  # noqa: E402

SINTETICA = ('Somewhere in the structure stands one small beacon of the builder, Sintetica: a slim violet triangular '
             'light pylon (#c084fc), no letters.')

SUJEITOS = {
    # IOCUS Park Indoor: parque de diversão indoor em Buritis, 350 visitantes, pulseira NFC, festas, restaurante
    'iocus--admin': (
        "region: the operations heart of IOCUS, an indoor children's amusement park, built among its play domes: a ring "
        "of low staff buildings around a central plaza; on one side a row of glowing point-of-sale kiosks and a "
        "check-in hall with wristband gates where tiny lights pass one by one; on another a birthday-party pavilion "
        "with round party tables under string lights; a cash office with a small vault; a finance tower whose roof "
        "shows a glowing bar chart pattern (income statement); covered walkways connecting everything to the domes."),
    'iocus--app': (
        "city: the visitor app district of the indoor kids park: thin signal towers each crowned by a glowing QR-like "
        "square pattern (abstract, no code), ticket kiosks, light paths flowing from the towers into the dome entrances, "
        "a notification mast sending small light pulses toward the domes, family car park at the edge."),
    'iocus--backend': (
        "city: the engine district that runs the whole park: compact data halls and a small power plant, a big "
        "occupancy gauge dome lit at three quarters (350 visitors capacity), pricing and timer towers with ring "
        "clocks, a job-queue rail yard with small carts in line, light ducts running out to every play dome."),
    'iocus--site': (
        "complex: the public showcase of the park: a glass pavilion at a dome entrance with displays of experiences "
        "and food, a small restaurant terrace with warm lights, a booking plaza with a short queue of light dots."),
    'iocus--nfc-agent': (
        "complex: the turnstile reading post: a short row of wristband reader gates with antennas, one small "
        "terminal building with a lit window, a cable trench running to the operations ring."),
    'iocus--admin-apk': (
        "complex: a small hangar where handheld cashier devices are kept and charged in racks, a little gate where "
        "a staff cart reads glowing wristbands."),
    # K2CON: consultoria de consórcios multi-administradora (Nova Lima/MG); Portal de Parceiros AutoCollection Clube
    'k2con--sistema-de-parcerias': (
        "region: the partners' citadel of K2CON, a consortium consultancy for cars and real estate: the ring citadel of "
        "the terrain turned into a partner club; four bridges lead to four distinct partner quarters (an ambassador "
        "tower, a small referral kiosk street, a commercial partner trade hall, a co-seller twin office); in the "
        "center a commission counting house with glowing ledgers on its roof; a car showroom yard (AutoCollection "
        "Club) with rows of tiny lit cars and a small row of houses for the real-estate line; sober, financial, orderly."),
    'k2con--portal': (
        "complex: the entrance gate of the K2CON territory: an arched gate with a directory of lit module bays around a "
        "small plaza, a status beacon showing the backend alive."),
    'k2con--k2con-api': (
        "complex: a compact data tower of the K2CON core with stacked rings and data conduits to the citadel."),
    'k2con--landing-pages': (
        "construction site: leveled and marked ground for partner landing pages: rows of identical small storefront "
        "foundations waiting for each partner's sign frame, a form conduit trench, switched-off cranes, few lights."),
    'k2con--administrativo': (
        "construction site: leveled ground for the back office: foundations of a counting house and a records archive, "
        "a marked plot for a small tax office, switched-off cranes, few lights."),
    'k2con--marketing': (
        "construction site: leveled ground for the creative and benchmarking machine: foundations of a print shop "
        "and a tall news antenna, stacked panels, switched-off cranes, few lights."),
    'k2con--social-selling': (
        "construction site: leveled ground for the credit analysis intake: foundations of a document sorting hall "
        "with conveyor trenches, a marked plot for a reception desk, switched-off cranes, few lights."),
    # Áurea Custódia / Real Olímpico: custódia física de moedas comemorativas olímpicas, mercado entre clientes
    'aurea-custodia--plataforma': (
        "region: the vault-market of Real Olympic, a custody house for commemorative Olympic coins: the vault rings of "
        "the terrain become numbered vault boxes, around a central trading floor where two order-book towers face "
        "each other (buy and sell), glowing receipt kiosks, a payment plaza with fast light pulses (Pix), a guarded "
        "shipping dock with armored carts, discreet gold accents only on the coins."),
    'aurea-custodia--admin': (
        "complex: the custody control room: a low command building with logistics bays, a withdrawal approval desk "
        "with a short queue, a coin catalog hall."),
    'aurea-custodia--estacao': (
        "complex: the coin analysis bench: a precision workshop under a glass canopy where a camera arm hovers over a "
        "single coin on a lit stage."),
    'aurea-custodia--academy': (
        "complex: a small public auditorium and help center with a display window of coins and a fee board pattern."),
    # Via Permuta: rede de permuta (~4.700 associados), agente de WhatsApp Zombee em produção
    'via-permuta--agente-whatsapp': (
        "region: the central trading port of a barter network of about 4,700 member businesses spread over the island "
        "mesh: lit piers where goods are swapped crate for crate, a message tower sending small bubble-shaped light "
        "messengers (no letters) along lines to every island, a busy exchange square."),
    # Fensor: criativos e tráfego pago
    'fensor--criativos-e-trafego': (
        "region: the creative and paid-traffic quarter: studio buildings with large blank lit screens, signal towers "
        "where rivers of light (ad traffic) flow in and split through funnel-shaped channels into conversion squares."),
}


def main():
    trocadas = []

    def troca(fila):
        for p in fila['pecas']:
            sec = p['id'].removeprefix('secao-')
            if p['id'].startswith('secao-') and sec in SUJEITOS:
                b = p.setdefault('brief', {})
                if b.get('sujeito') != SUJEITOS[sec] + ' ' + SINTETICA:
                    b['sujeito_anterior'] = b.get('sujeito')
                    b['sujeito'] = SUJEITOS[sec] + ' ' + SINTETICA
                    p['estado'] = 'pendente'
                    p.pop('pedido_vista', None)
                    p.pop('pedidos_detalhe', None)
                    p['porque'] = p['porque'].split(' | ')[0] + ' | brief com o dado real do projeto (Gabriel, 31/10)'
                    trocadas.append(p['id'])
    f.mudar_fila(troca)
    for pid in trocadas:  # refaz do zero; o recorte da superfície é refeito pela vista
        shutil.rmtree(f.PASTA / pid, ignore_errors=True)
    print(' '.join(trocadas))


if __name__ == '__main__':
    main()
