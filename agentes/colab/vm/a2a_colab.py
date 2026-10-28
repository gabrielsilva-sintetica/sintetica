"""Ajudante para scripts que rodam sob o runner do Colab (somente biblioteca padrão).

O runner define estas variáveis de ambiente para o script:
  A2A_CHECKPOINT_FILE  arquivo de checkpoint (o runner o empurra para o GitHub junto do log)
  A2A_PROGRESS_FILE    arquivo onde o script diz em que ponto está (o runner o lê a cada batimento)
  A2A_OUTPUT_DIR       pasta dos artefatos pesados (nunca vão para o Git)

Exemplo de uso num script idempotente (retomável):

    from a2a_colab import Checkpoint, progresso
    cp = Checkpoint()
    for i, arq in enumerate(arquivos):
        if cp.is_done(arq):
            continue                      # já feito antes da queda
        processar(arq)
        cp.mark(arq)
        progresso(percent=100 * (i + 1) // len(arquivos), etapa=f"processando {arq}")
"""
import json
import os


def _gravar_json(caminho, dados):
    pasta = os.path.dirname(caminho)
    if pasta:
        os.makedirs(pasta, exist_ok=True)
    tmp = caminho + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(dados, f, ensure_ascii=False, indent=1)
    os.replace(tmp, caminho)


class Checkpoint:
    """Lista de itens concluídos; sobrevive à queda da VM porque o runner a empurra para o repositório."""

    def __init__(self, caminho=None):
        self.caminho = caminho or os.environ.get("A2A_CHECKPOINT_FILE")
        self.dados = {"done": [], "meta": {}}
        if self.caminho and os.path.exists(self.caminho):
            try:
                with open(self.caminho, encoding="utf-8") as f:
                    self.dados = json.load(f)
            except (OSError, ValueError):
                pass
        self._feitos = set(map(str, self.dados.get("done", [])))

    def is_done(self, item):
        return str(item) in self._feitos

    def mark(self, item, **meta):
        self._feitos.add(str(item))
        self.dados["done"] = sorted(self._feitos)
        if meta:
            self.dados.setdefault("meta", {}).update(meta)
        self.salvar()

    def salvar(self):
        if self.caminho:
            _gravar_json(self.caminho, self.dados)

    @property
    def feitos(self):
        return sorted(self._feitos)


def progresso(percent=None, etapa=None, feito=None, proximo=None, bloqueios=None):
    """Informa ao runner o ponto atual (vira o evento 'progress' do próximo batimento)."""
    caminho = os.environ.get("A2A_PROGRESS_FILE")
    if not caminho:
        return
    dados = {"percent": percent, "current_step": etapa, "done": feito or [], "next": proximo or [],
             "blockers": bloqueios or []}
    _gravar_json(caminho, dados)


def pasta_de_saida():
    """Pasta onde gravar artefatos pesados (mídia, datasets, modelos)."""
    pasta = os.environ.get("A2A_OUTPUT_DIR", "saida")
    os.makedirs(pasta, exist_ok=True)
    return pasta
