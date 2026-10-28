# Metodologia RUST — RESUMO

**Máquina de Softwares · para executar, não para ler**
Versão 1.2 · 17/09/2026

> Versão completa: `01_METODOLOGIA_RUST.md`

---

## Classifique o pedido antes de qualquer ferramenta

| O humano pediu | Você faz | Você não faz |
|---|---|---|
| Pergunta / "me diz" / "onde está" | Responde. Para. | Ritual, leitura, lint, packet, MD novo |
| "leitura" / GIT ANALYSIS | Cinco artefatos em `docs/diario/` do alvo | Código de produto |
| "manda para o Claude" / outra IA | Task Packet completo | Parágrafo solto |
| Execução / feature / branch | Packet se faltar + MD de branch no ato 1 | Reler repo, lint por arquivo, branch de polish no meio |
| "ajustar o fluxo" | JSON + o que conferir no canvas | App grande, commit sem pedido |
| Fim de sessão / merge | Três relatórios + higiene com pergunta | Apagar pasta sem o humano dizer ok |

---

## Stack canônica (Rust = linguagem, não acrônimo)

- **Rust** + `cargo` (test / clippy / fmt) na camada nativa.
- **Next.js** (JS/TS) + **npm** na superfície web.
- **Supabase** + **Vercel** + **GitHub**.
- **Docker** e **InnoSetup** só quando o alvo pedir (isolamento / instalador Windows).
- Rituais desta pasta rodam **em cima** da stack. `cargo test` / lint / typecheck no tópico ou no fim da branch — não a cada arquivo.

## Cronologia de qualquer projeto (`16`)

```
F0 objetivos (humano + Grok) → F1 features/regras/Perfil
→ F2 poc-html/ (aprova o clique)
→ F3a árvore+rituais+GitHub → F3b Vercel+Supabase
→ F3c absorver repo público → F3d VS Code/winget/npm/cargo/auth
```

Perfil (Doc ou arquivo local) se pede **antes** de F3, completo,
inclusive login/token se o humano passar. Agente local **executa**.
Grok não finge F3d. Segurança de secret = pós-MVP.

---

## Oito proibições (Efficiency)

1. Pedido exato → não execute o resto.
2. MD já responde → não releia o repo.
3. Sem typecheck/lint/suíte a cada arquivo.
4. MD de execução nasce no ato 1 da branch e atualiza a cada tópico.
5. Branch "revisar/melhorar" só após merge de todas as entregas.
6. Commit em chunk funcional, não a cada edit.
7. Documento executivo lista exatamente o que ler. Fora da lista = fora.
8. Caminho fácil + manual não-crítico → peça ao humano. Sem turnaround.

---

## Faça ou avise

Se você consegue executar no ambiente, execute.
Se não consegue (winget, extensão, env Vercel, DNS, painel de cloud), avise
**imediatamente** com: comando, onde rodar, para quê. Não invente desvio.

---

## Nunca misturar

- ZomBee ≠ Veluna Orquestra
- Esta máquina ≠ Máquina de Vendas
- Modelo/Exemplo da Áurea ≠ execução de outro domínio
- Invariante de TF/VP/Áurea só vale no packet daquele domínio

---

## Suspender regra

Só se o humano nomear a regra e disser para não seguir.
Registre no Session End.
