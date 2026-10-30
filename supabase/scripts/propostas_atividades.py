"""Atividades dos rascunhos de proposta e contrato (C4, 2026-10-30) nos clientes do CRM.

Só chama painel.upsert_client_activity (migration 20261028260000). Idempotente pela key: rodar de novo só atualiza.
Os arquivos estão na pasta "02 Contratos e propostas" de cada empresa no Drive. Nada foi enviado a cliente.

Uso:
  python supabase/scripts/propostas_atividades.py > /tmp/propostas.sql
  psql "$PAINEL_DATABASE_URL" -v ON_ERROR_STOP=1 -f /tmp/propostas.sql
"""
import json

DOC = "https://docs.google.com/document/d/"

RASCUNHOS = [
    {
        "client": "doiz", "key": "proposta-c4-doiz", "gdoc": "1Z6tPRam7Hw-HYT0ET35lRsOrxpf6k_V9BnRajJDCTL8",
        "docx": "14oe80xWrjnFQfIOnxkCJfEMEBUdUhdtl",
        "title": "Rascunho da proposta facilitada (SIN-P-2026-001): agente de WhatsApp com o catálogo",
        "body": "Rascunho de proposta facilitada no modelo novo: agente SDR de WhatsApp (Zombee) com o catálogo das 234 casas. "
        "Valores em estimativa: implantação de R$ 3 a 6 mil, R$ 1.000 a 2.500/mês e tokens a medir no teste. "
        "Falta: responsável da DOIZ, razão social, CNPJ e o teste real no Sim Studio. Não enviado.",
    },
    {
        "client": "faenol", "key": "contrato-c4-faenol", "gdoc": "1P2sHTQbRYtygGTWxAtHlrYnWm-Rb21GQDZKj7k9a7dU",
        "docx": "1gC7X5F4bo936M1DtdPIVSPdghIXDYDc3",
        "title": "Minuta do contrato no modelo novo (SIN-C-2026-001): gestão financeira e painéis",
        "body": "Minuta com as condições da proposta: R$ 3.500/mês com nota, até 8 h semanais, prazo indeterminado e permanência "
        "mínima de 6 meses; escopo da versão de gestão financeira e painéis (Fase 1, Fase 2, implantação). Novo em relação "
        "às propostas: reajuste anual pelo IPCA, multa e juros por atraso e limite de responsabilidade. Falta: confirmar o "
        "CNPJ (no CNES aparece ligado ao Serviço Social Autônomo de Nova Lima), sede e representante. Não enviado.",
    },
    {
        "client": "piemonte-hotel", "key": "proposta-c4-piemonte-hotel", "gdoc": "1_UcyVHwGZHHhUI3ZsCfpgdfdH93jKmd3o0TH6iyYOpo",
        "docx": "1PuRDpC7yfYW5VcPDzbJRyG7qqDxfChO2",
        "title": "Rascunho da proposta facilitada em duas fases (SIN-P-2026-002) para a visita técnica",
        "body": "Fase 1: diagnóstico, integração de reservas (Omnibees), hospedagem, restaurante e financeiro, e painel do gestor. "
        "Fase 2: pré-check-in pelo WhatsApp, eventos e exportação contábil. Valores em estimativa (implantação de R$ 20 a "
        "40 mil; R$ 4 a 8 mil/mês), fecham depois da visita. Não enviado.",
    },
    {
        "client": "all-hands", "key": "proposta-c4-all-hands", "gdoc": "1cWOtX3Kg02cWRarfYg94k_5S9CmV9wj181jntQgxikA",
        "docx": "1cSv5xaRmVuNDcqOHJmrX-oA1d_Z7x8di",
        "title": "Rascunho da proposta de parceria (SIN-P-2026-003) para a conversa com o Tiago",
        "body": "Diagnóstico de 30 min por membro, entrada pequena, apresentação num encontro com os casos IOCUS, FENSOR e Via "
        "Permuta, e painel da parceria. Comissão de 10% a 20% e entradas de R$ 600 a 3.500/mês em estimativa. Não enviado.",
    },
]


def j(v):
    return "$j$" + json.dumps(v, ensure_ascii=False) + "$j$::jsonb"


def stmts():
    for r in RASCUNHOS:
        body = r["body"] + "\n\nArquivos na pasta \"02 Contratos e propostas\": [Google Doc](" + DOC + r["gdoc"] + ") · " \
            "[.docx](https://drive.google.com/file/d/" + r["docx"] + "). Modelo e método: `docs/comercial/propostas-e-contratos.md`."
        yield "select painel.upsert_client_activity(" + j({
            "client": r["client"], "key": r["key"], "kind": "proposal", "title": r["title"], "body_md": body,
            "source_url": DOC + r["gdoc"], "created_by": "panel_agent",
        }) + ");"


def sql():
    return "\n".join(["-- C4 (propostas e contratos) gerado por supabase/scripts/propostas_atividades.py em 2026-10-30", "begin;", *stmts(), "commit;"])


if __name__ == "__main__":
    import sys

    sys.stdout.reconfigure(encoding="utf-8")
    print(sql())
