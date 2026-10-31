"""Teste no ar da área Proposta do CRM SEM gastar crédito da API do Claude.

Passa por tudo o que é do painel (login, BFF da Vercel, painel-api no Fly, Supabase, agendador, rota de código do agente que
monta o .docx, Drive) e troca só quem redige: em vez do Diretor da frota (Task Giver, Workers gratuitos) entregar o conteúdo
com `a2a proposta entregar`, o script faz a mesma entrega por RPC. Nenhuma chamada à API do Claude. (Uma conversa do Vega custa
US$ 2 a 3; a geração real vai pela frota, método L6 em processo/05.)

Usa um cliente de teste (slug `teste-area-proposta`, pasta de teste no Drive) e o limpa no fim (`--manter` deixa).
Variáveis (só nomes; valores em ~/.sintetica/painel-prod.env): PAINEL_LOGIN_USER, PAINEL_LOGIN_SENHA,
PAINEL_DATABASE_URL, PAINEL_INTERNAL_KEY. Precisa de `psycopg`. Leva até ~2 min (espera o agendador).

Uso (da raiz do repositório):
  python docs/comercial/modelos/ferramentas/teste_no_ar.py                 # tudo, no ar
  python docs/comercial/modelos/ferramentas/teste_no_ar.py --pasta-drive ID # pasta "02" de teste já existente
  python docs/comercial/modelos/ferramentas/teste_no_ar.py --manter         # não apaga o cliente de teste
"""
import argparse, json, os, sys, time, urllib.error, urllib.request

SITE = os.environ.get("PAINEL_SITE", "https://sintetica-painel-olive.vercel.app")
API = os.environ.get("PAINEL_API", "https://sintetica-painel.fly.dev")
SLUG = "teste-area-proposta"


def env():
    e = {}
    for l in open(os.path.expanduser("~/.sintetica/painel-prod.env"), encoding="utf-8"):
        l = l.strip()
        if "=" in l and not l.startswith("#"):
            k, v = l.split("=", 1)
            e[k] = v.strip().strip('"')
    return e


E = env()
ok_n = 0


def confere(cond, msg):
    global ok_n
    print(("  ok  " if cond else "FALHA ") + msg)
    if not cond:
        sys.exit(1)
    ok_n += 1


def http(metodo, url, corpo=None, cab=None, cookie=None):
    h = {"Accept": "application/json", **(cab or {})}
    if cookie:
        h["Cookie"] = cookie
    d = None
    if corpo is not None:
        d = json.dumps(corpo).encode()
        h["Content-Type"] = "application/json"
    rq = urllib.request.Request(url, data=d, headers=h, method=metodo)
    try:
        with urllib.request.urlopen(rq, timeout=120) as r:
            return r.status, json.loads(r.read() or b"null"), r.headers
    except urllib.error.HTTPError as e:
        try:
            return e.code, json.loads(e.read() or b"null"), e.headers
        except Exception:
            return e.code, None, e.headers


def login():
    s, c, h = http("POST", f"{SITE}/api/auth/login", {"username": E["PAINEL_LOGIN_USER"], "password": E["PAINEL_LOGIN_SENHA"]})
    confere(s == 200, f"login no painel ({SITE})")
    cookies = h.get_all("Set-Cookie") or []
    return "; ".join(x.split(";")[0] for x in cookies)


def interno(metodo, rota, corpo=None):
    return http(metodo, f"{API}/v1/interno/{rota}", corpo, {"Authorization": f"Bearer {E['PAINEL_INTERNAL_KEY']}", "X-Painel-Session": "teste-no-ar-propostas-0001"})


def limpar(contadores):
    """Apaga o cliente de teste (cascata: negócio, proposta, versões, atividades) e devolve os contadores dos números."""
    import psycopg

    with psycopg.connect(E["PAINEL_DATABASE_URL"]) as c:
        c.execute("delete from painel.clients where slug = %s", (SLUG,))
        for prefixo, ultimo in contadores.items():
            c.execute("update painel.crm_proposal_counters set last = %s where prefix = %s", (ultimo, prefixo))
        return c.execute("select count(*) from painel.clients where slug = %s", (SLUG,)).fetchone()[0]


def principal():
    ap = argparse.ArgumentParser()
    ap.add_argument("--pasta-drive", default="")
    ap.add_argument("--manter", action="store_true")
    a = ap.parse_args()
    import psycopg

    # contadores antes do teste: o teste consome um número SIN-P e a limpeza o devolve (não pula numeração real)
    with psycopg.connect(E["PAINEL_DATABASE_URL"]) as c:
        antes = dict(c.execute("select prefix, last from painel.crm_proposal_counters").fetchall())
        c.execute("delete from painel.clients where slug = %s", (SLUG,))  # sobra de uma rodada que abortou
    try:
        corpo(a)
    finally:
        if not a.manter:
            n = limpar(antes)
            print(("  ok  " if n == 0 else "FALHA ") + "limpeza: cliente de teste apagado e contadores devolvidos (os arquivos do Drive ficam na pasta de teste)")
    print()
    if a.manter:
        print(f"{ok_n} conferências ok. Cliente de teste mantido ({SLUG}).")
    else:
        print(f"{ok_n} conferências ok, custo de API: zero.")


def corpo(a):
    import psycopg

    cookie = login()
    pasta = a.pasta_drive
    if not pasta:
        sys.path.insert(0, os.path.dirname(__file__))
        print("  (sem --pasta-drive: o cliente de teste fica sem pasta; o .docx vai para a pasta padrão do Drive)")

    print("1. cliente e negócio de teste")
    s, c, _ = http("POST", f"{SITE}/api/clients", {"slug": SLUG, "name": "TESTE área Proposta (apagar)", "status": "prospect", "legal_name": "Teste Proposta Ltda", "cnpj": "00.000.000/0001-00", **({"drive_folder_id": pasta} if pasta else {})}, cookie=cookie)
    confere(s == 200, "cliente de teste criado")
    s, d, _ = http("POST", f"{SITE}/api/crm/deals", {"client": SLUG, "slug": SLUG, "title": "Teste do fluxo da proposta", "stage": "follow_up", "decision_maker": "Teste, sócia"}, cookie=cookie)
    confere(s == 200, "negócio de teste em Follow-up")
    deal = d["id"]

    print("2. campos, execuções e entradas pela tela (BFF)")
    s, p, _ = http("GET", f"{SITE}/api/crm/deals/{deal}/proposal", cookie=cookie)
    confere(s == 200 and p["proposal"]["kind"] == "facilitada" and p["versions"] == [], "GET: padrão facilitada, sem versões")
    campos = {"titulo": "Agente de teste", "mensalidade": "~~R$ 1.000/mês~~", "execucoes": [{"nome": "Agente", "descricao": "responde 24 h", "fase": "Semana 1"}, {"nome": "Relatório", "descricao": "quinzenal", "valor": "R$ 300/mês"}]}
    s, p, _ = http("PATCH", f"{SITE}/api/crm/deals/{deal}/proposal", {"fields": campos, "add_input": {"kind": "text", "text": "Recado de teste."}}, cookie=cookie)
    confere(s == 200 and len(p["proposal"]["fields"]["execucoes"]) == 2 and len(p["proposal"]["inputs"]) == 1, "PATCH: 2 execuções e 1 entrada gravadas")
    s, _, _ = http("PATCH", f"{SITE}/api/crm/deals/{deal}/proposal", {"kind": "orcamento"}, cookie=cookie)
    confere(s in (400, 422), "tipo inválido é recusado")

    print("3. versão pelo banco + entrega do Diretor por RPC (o que `a2a proposta entregar` faz), sem modelo")
    with psycopg.connect(E["PAINEL_DATABASE_URL"]) as c:
        v = c.execute("select painel.start_crm_proposal_version(%s::jsonb)", (json.dumps({"deal_id": deal, "created_by": "teste-no-ar"}),)).fetchone()[0]
    confere(v["status"] == "generating" and v["number"].startswith("SIN-P-"), f"versão aberta: {v['number']} v{v['version']}")
    s, ctx, _ = interno("GET", f"crm/proposals/{v['id']}")
    confere(s == 200 and ctx["current"]["fields"]["titulo"] == "Agente de teste" and ctx["client"]["slug"] == SLUG, "get_crm_proposal_version (o `a2a proposta ver`) traz campos e cliente")
    conteudo = {"titulo": "Agente de teste", "frentes": [{"nome": "Agente", "itens": ["Responde 24 h"]}, {"nome": "Relatório", "itens": ["Quinzenal"]}],
                "precos": [{"item": "Mensalidade", "cobre": "Operação e ajustes", "valor": "~~R$ 1.000/mês~~"}], "chave_a_mais": "ignorada"}
    with psycopg.connect(E["PAINEL_DATABASE_URL"]) as c:
        c.execute("select painel.step_crm_proposal_version(%s::jsonb)", (json.dumps({"id": v["id"], "step": "redigindo", "by": "teste-no-ar"}),))
        r = c.execute("select painel.deliver_crm_proposal_content(%s::jsonb)", (json.dumps({"id": v["id"], "content": conteudo, "summary": "Teste sem modelo.", "by": "teste-no-ar"}),)).fetchone()[0]
    confere(r["status"] == "drafted", "conteúdo entregue (a versão aguarda o agendador, que roda a cada minuto)")
    print("     esperando o agendador montar o .docx e salvar no Drive (até 3 min)...")
    estado = None
    for _ in range(36):
        time.sleep(5)
        s, p, _ = http("GET", f"{SITE}/api/crm/deals/{deal}/proposal", cookie=cookie)
        estado = p["versions"][0] if s == 200 and p["versions"] else None
        if estado and estado["status"] in ("ready", "error"):
            break
    confere(bool(estado) and estado["status"] == "ready", f"agendador montou o documento ({estado and estado['status']}: {estado and estado.get('error')})")
    confere(bool(estado["gdoc_url"]) and bool(estado["docx_url"]), ".docx e Google Doc no Drive")
    print("     Google Doc:", estado["gdoc_url"])

    print("4. conferência final pela tela")
    time.sleep(1)
    s, p, _ = http("GET", f"{SITE}/api/crm/deals/{deal}/proposal", cookie=cookie)
    confere(s == 200 and p["versions"][0]["status"] == "ready" and p["versions"][0]["number"] == v["number"], "GET: versão pronta com número e links")
    s, cl, _ = http("GET", f"{SITE}/api/clients/{SLUG}", cookie=cookie)
    atividades = [x for x in (cl.get("activities") or []) if x.get("kind") == "proposal"]
    confere(len(atividades) >= 1, "atividade 'proposal' registrada no cliente")


if __name__ == "__main__":
    principal()
