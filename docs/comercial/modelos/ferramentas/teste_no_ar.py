"""Teste no ar da área Proposta do CRM SEM gastar crédito da API do Claude.

Passa por tudo o que é do painel (login, BFF da Vercel, painel-api no Fly, Supabase, Drive, geração do .docx) e troca só
o modelo: em vez do Vega montar o conteúdo, o script entrega um conteúdo pronto pela mesma porta interna que a
ferramenta `gerar_proposta` usa. Cada conversa real do Vega custa em média US$ 2 a 3 (medido em 30/10/2026).

Usa um cliente de teste (slug `teste-area-proposta`, pasta de teste no Drive) e o limpa no fim (`--manter` deixa).
Variáveis (só nomes; valores em ~/.sintetica/painel-prod.env): PAINEL_LOGIN_USER, PAINEL_LOGIN_SENHA,
PAINEL_DATABASE_URL, PAINEL_INTERNAL_KEY. Precisa de Node (gerador em services/agente/propostas) e de `psycopg`.

Uso (da raiz do repositório):
  python docs/comercial/modelos/ferramentas/teste_no_ar.py                 # tudo, no ar
  python docs/comercial/modelos/ferramentas/teste_no_ar.py --pasta-drive ID # pasta "02" de teste já existente
  python docs/comercial/modelos/ferramentas/teste_no_ar.py --manter         # não apaga o cliente de teste
"""
import argparse, base64, json, os, subprocess, sys, tempfile, time, urllib.error, urllib.request

SITE = os.environ.get("PAINEL_SITE", "https://sintetica-painel-olive.vercel.app")
API = os.environ.get("PAINEL_API", "https://sintetica-painel.fly.dev")
SLUG = "teste-area-proposta"
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..", ".."))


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


def gerar_docx(tipo, dados):
    """Gera o .docx com o mesmo gerador do Vega (Node)."""
    alvo = os.path.join(RAIZ, "services", "agente", "propostas", "gerar.mjs")
    js = "import('node:url').then(u=>import(u.pathToFileURL(process.argv[3]).href)).then(async m=>{const d=JSON.parse(process.argv[1]);process.stdout.write((await m.gerarDocx(process.argv[2],d)).toString('base64'))})"
    r = subprocess.run(["node", "-e", js, json.dumps(dados), tipo, alvo], capture_output=True, text=True, check=True)
    return r.stdout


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

    print("3. versão pelo banco + entrega pela porta interna (o que o Vega faria, sem modelo)")
    with psycopg.connect(E["PAINEL_DATABASE_URL"]) as c:
        v = c.execute("select painel.start_crm_proposal_version(%s::jsonb)", (json.dumps({"deal_id": deal, "created_by": "teste-no-ar"}),)).fetchone()[0]
    confere(v["status"] == "generating" and v["number"].startswith("SIN-P-"), f"versão aberta: {v['number']} v{v['version']}")
    s, ctx, _ = interno("GET", f"crm/proposals/{v['id']}")
    confere(s == 200 and ctx["current"]["fields"]["titulo"] == "Agente de teste" and ctx["client"]["slug"] == SLUG, "ver_proposta (porta interna) traz campos e cliente")
    dados = {"numero": v["number"], "rascunho": True, "titulo": "Agente de teste", "frentes": [{"nome": "Agente", "itens": ["Responde 24 h"]}, {"nome": "Relatório", "itens": ["Quinzenal"]}],
             "precos": [["Mensalidade", "Operação e ajustes", "~~R$ 1.000/mês~~"]], "total": None, "docTitle": f"TESTE {v['number']}"}
    docx = gerar_docx("proposta", dados)
    confere(base64.b64decode(docx)[:2] == b"PK", f".docx gerado pelo gerador do agente ({len(docx) * 3 // 4 // 1024} KB)")
    s, r, _ = interno("POST", f"crm/proposals/{v['id']}/document", {"docx_base64": docx, "title": "Agente de teste", "summary": "Teste sem modelo.", "content": {"titulo": "Agente de teste"}})
    confere(s == 200 and r["status"] == "ready" and r["gdoc_url"] and r["docx_url"], "documento entregue: .docx e Google Doc no Drive")
    print("     Google Doc:", r["gdoc_url"])

    print("4. conferência final pela tela")
    time.sleep(1)
    s, p, _ = http("GET", f"{SITE}/api/crm/deals/{deal}/proposal", cookie=cookie)
    confere(s == 200 and p["versions"][0]["status"] == "ready" and p["versions"][0]["number"] == v["number"], "GET: versão pronta com número e links")
    s, cl, _ = http("GET", f"{SITE}/api/clients/{SLUG}", cookie=cookie)
    atividades = [x for x in (cl.get("activities") or []) if x.get("kind") == "proposal"]
    confere(len(atividades) >= 1, "atividade 'proposal' registrada no cliente")


if __name__ == "__main__":
    principal()
