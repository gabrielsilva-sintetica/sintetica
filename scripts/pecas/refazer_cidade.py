"""Refaz uma peça da fábrica (uma cidade, por exemplo) com o brief atual, sem apagar a anterior.

Guarda a pasta de trabalho em `<FABRICA_PASTA>/_antes-das-ancoras/`, zera as etapas da entrada na fila e a deixa
`pendente`; a fábrica gera de novo (`fabrica.py tudo <id> --ate publicar`) e a versão nova sobe com a letra seguinte. A
versão anterior continua publicada até a nova chegar: o índice do bucket só muda no fim.

Uso (na VPS, de dentro da pasta da fábrica):
  python3 scripts/pecas/refazer_cidade.py <id da peça>            # só zera a entrada
  python3 scripts/pecas/refazer_cidade.py <id da peça> --rodar    # zera e roda a linha inteira (segundo plano: use nohup)

Quando usar: o brief da família mudou e uma peça já publicada precisa seguir o brief novo. O caso de 1/11/2026 foi a
cidade de Landing Pages da K2CON, para ganhar a clareira de pouso e o portão nas âncoras da galáxia
(apps/painel/features/agentes/frota/acoes.ts, ANCORAS_DA_CIDADE; docs/integracoes/maquina-viva.md §9).
"""
import pathlib
import shutil
import subprocess
import sys
import time

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import fabrica  # noqa: E402

# o `corpo` fica: ele vem do cadastro da peça (secoes/<projeto>--<seção>); sem ele a fábrica publicaria em pecas/<id>
ZERAR = ['pedido_vista', 'vista', 'ampliada', 'ladrilhos', 'pedidos_detalhe', 'detalhe', 'mescla', 'piramide', 'publicada']


def refazer(pid):
    antes = fabrica.PASTA / '_antes-das-ancoras'
    antes.mkdir(parents=True, exist_ok=True)
    origem = fabrica.PASTA / pid
    if origem.exists():
        destino = antes / f'{pid}-{time.strftime("%Y%m%d-%H%M%S")}'
        shutil.move(str(origem), str(destino))
        print('pasta anterior guardada em', destino)

    def muda(fila):
        for it in fila['pecas']:
            if it['id'] == pid:
                for k in ZERAR:
                    it.pop(k, None)
                it['estado'] = 'pendente'
                it['refeita_com'] = 'brief atual da família (' + time.strftime('%Y-%m-%d') + ')'

    fabrica.mudar_fila(muda)
    it = fabrica.item_da_fila(pid)
    print('entrada zerada:', it['id'], it['estado'], '| versões já publicadas:', it.get('versoes_publicadas'))


if __name__ == '__main__':
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    refazer(sys.argv[1])
    if '--rodar' in sys.argv:
        sys.exit(subprocess.call([sys.executable, str(pathlib.Path(__file__).resolve().parent / 'fabrica.py'), 'tudo', sys.argv[1], '--ate', 'publicar']))
