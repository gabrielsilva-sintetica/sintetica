# contexto-da-empresa.md — Distilla / aprendizado-frontend (projeto interno)

```
Projeto:        aprendizado-frontend (no painel, nome "Distilla")
Empresa:        a própria Sintetica Solutions (a Distilla serve todos os projetos e clientes)
Atualizado em:  2026-11-03
Atualizado por: claude-code (sessão "dois MDs base por projeto")
Fontes:         contexto/projetos/aprendizado-frontend.md, docs/integracoes/distilla.md, docs/integracoes/frontend.md, docs/memorias/distilla-gerenciada.md, painel.projects (summary)
```

## 1. Quem é a empresa
A Sintetica Solutions (resumo em `contexto/projetos/painel-a2a/contexto-da-empresa.md`). Aqui o "cliente" é o time (humano e agentes): quem cria sites, landings e telas para clientes e para as marcas da Sintetica.

## 2. Serviços que a Sintetica faz para ela mesma
| Serviço | O que entrega | Estado | Quem toca |
|---|---|---|---|
| Base de conhecimento de front-end | 15 análises, 33 guias por tópico, dois kits de partida (vanilla e Next) | consolidada em 2026-10-01 | — |
| **Distilla**, subagente de front-end do Vega | design, geração de mídia e componentes, com a base de conhecimento | no ar; também como agente gerenciado (03/11) | Distilla |

## 3. Objetivos dela com o serviço
- Criar landings e telas rápidas, acessíveis e animadas **em alto nível**, com evidência (MEDIDO / LIDO / INFERIDO / NÃO CONFIRMADO), sem reinventar a cada cliente.
- Consumidores: Áurea (tópicos 31 e 32), Veluna-Plataforma, IOCUS (admin web e remodelagem), site da Sintetica e landings de clientes (DOIZ/Zombee).

## 4. Marca e regras
- Marca da Sintetica (lilás, preto técnico) e brandbook do cliente de cada trabalho. Peças geradas passam por PromptLens e por upscaling no Gemini antes da tela. Nenhum `select` nativo; identidade em tudo.
- Código de terceiros em `webstar_raw/` e `repos_ref/` é só estudo: não reutilizar literalmente nem commitar em repositório de cliente (licenças).

## 5. Ponteiros exatos
| O quê | Onde |
|---|---|
| Porta de entrada da Distilla | `agentes/distilla/DISTILLA.md` |
| Base de conhecimento | `agentes/distilla/` (análises `01`–`20`, `topicos/` com índice no 30 e receita de landing nova no 28, `toolkits/`) |
| Repositório de origem | `gabrielsilva-sintetica/aprendizado-frontend` (histórico entrou em `agentes/distilla/` por `git subtree`) |
| Contrato de geração de mídia e front | `painel/contratos/11_geracao_de_midia_e_frontend.md` |

## 6. A confirmar
- [ ] Validação dos kits em Safari, Firefox e iOS e medição de Web Vitals em produção (limites declarados no material).
