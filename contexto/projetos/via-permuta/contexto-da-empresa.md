# contexto-da-empresa.md — Via Permuta

```
Projeto:        via-permuta
Empresa:        Via Permuta (rede de permuta multilateral)
Atualizado em:  2026-11-03
Atualizado por: claude-code (sessão "dois MDs base por projeto")
Fontes:         painel.clients (slug via-permuta), contexto/00_a_sintetica_em_uma_pagina.md, contexto/site/03_cases_e_clientes.md §4, contexto/projetos/zombee-agente.md, docs/memorias/2026-10-28--claude-code--drive-clientes.md, docs/comercial/inventario-propostas-e-contratos.md
```

## 1. Quem é a empresa
Rede de **permuta** (troca de produtos e serviços entre empresas associadas) com cerca de **4.700 associados**. A moeda interna aparece como **VP$** nas conversas de teste. Antes do agente, os associados compravam e vendiam por grupos de WhatsApp (o site da Sintetica resume: "o grupo do WhatsApp venceu o aplicativo"). Há equipe de CS (cliente/sucesso) e financeiro que recebem os dados das operações.
- Quem decide e contatos: **a confirmar** (não constam no Drive nem no repositório).

## 2. Serviços que a Sintetica faz para ela
| Serviço | O que entregamos | Estado | Quem toca |
|---|---|---|---|
| Agente Zombee de WhatsApp (MVP-4, "controlador de operação") | compra, oferta e cadastro por grupos de WhatsApp e privado, 23 guardas nomeadas, idempotência, 13 Functions, 9 blocos Google Sheets, 5 Memory, aviso à equipe de CS; coleta de 27 campos PJ → contrato em PDF → D4Sign → cadastro → link por WhatsApp | em produção (última versão exportada: v13, 21/10) | Gabriel |
| Termos de Associação | Termo de Associação e Termos de Adesão PF/PJ (documentos do cliente, não nossos) | existentes no Drive | — |

## 3. Objetivos dela com o serviço
- Fazer as compras, ofertas e cadastros de novos associados acontecerem **no WhatsApp**, sem exigir sistema novo do associado, com contrato pronto e dados enviados a CS e financeiro.
- Metas numéricas e resultado mensurado: **a confirmar** (o site da Sintetica mostra o case sem número).
- Cuidado de comunicação: o site afirma integração com "controle financeiro e de compras" e "estoque", mas o que os fluxos comprovam é leitura e escrita em planilhas e envio de ficha ao CS; não repetir a promessa maior sem lastro.

## 4. Marca, linguagem e regras do cliente
- Linguagem do cliente: **permuta**, **associado**, **VP$**. Marca e brandbook da Via Permuta: **a confirmar** (pasta 03 Produto e design do Drive).
- Dados de associados e telefones reais não saem do Drive/Sim Studio para MDs, prompts ou repositório; nomes de pessoas em exemplos são fictícios (`[SLOT]`).

## 5. Ponteiros exatos
| O quê | Onde |
|---|---|
| Pasta da empresa no Drive | `1LWQ1s1gSt2AttzEhkLzCgPIzNZQr61-O` (Clientes › VIA PERMUTA); subpasta 05 `1uwARnHL0ldvHhpI96700ggkYT_cPJ6lm`; Doc "00 Contexto" `1AGyaBferITQOE4N1GjW4dOozIr4SQG0ABITzzNGP2hU`; raiz antiga (escopo prático e planilhas do MVP): `18m-AOvS74zLEJLkbUpymGy_vwGYKeF37` |
| Cliente no CRM | `painel.clients` slug `via-permuta` |
| Termo de Associação | Google Doc `1DddNRGZDLpHZvdDbj56miY4ruVMOHZc-Fh8GFWASPJg` |
| Proposta e contrato | `docs/comercial/inventario-propostas-e-contratos.md` (a procurar o item da Via Permuta) |

## 6. A confirmar
- [ ] Contato, decisor e contrato vigente — Gabriel.
- [ ] Métricas de uso do agente (volume de compras, cadastros) — Gabriel/Sim Studio.
- [ ] Brandbook — Gabriel.
