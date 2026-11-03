# contexto-da-empresa.md — Painel A2A (projeto interno da Sintetica)

```
Projeto:        painel-a2a
Empresa:        a própria Sintetica Solutions (Belo Horizonte / Nova Lima); usuários do painel: Gabriel (admin), Bruno (foco CRM, com teto de gasto do Vega) e Fernando (operador)
Atualizado em:  2026-11-03
Atualizado por: claude-code (sessão "dois MDs base por projeto")
Fontes:         contexto/MESTRE_CONTEXTO_SINTETICA.md §1, §2, §8, contexto/00_a_sintetica_em_uma_pagina.md, a2a/00_LEIA_PRIMEIRO.md, memórias do Gabriel (usuarios-do-painel-e-fotos, painel-usuarios-e-auditoria), docs/integracoes/manual-de-bordo.md
```

## 1. Quem é a empresa
**Sintetica Solutions** cria **sistemas inteligentes por trás da operação real** do cliente, com IA e agentes, para transformar caos, repetição e informação perdida em venda, margem e tempo. Posicionamento **anti-SaaS e anti-agência rasa**: entra por um problema pequeno e cresce por evidência (anúncio → WhatsApp → atendimento → CRM → proposta → contrato → pagamento). Sócios: **Gabriel Silva** (Diretor Técnico) e **Bruno Sabino** (Diretor Comercial). O Gabriel é "o diretor": não digita comandos de terminal; o agente propõe, ele confirma, o agente executa.

## 2. Serviços que a Sintetica faz para ela mesma (o painel)
| Serviço | O que entrega | Estado | Quem toca |
|---|---|---|---|
| Painel de controle multiagente | ver execuções de todos os agentes ao vivo, conversar com o Vega, despachar packets e comandos, guardar rituais e métodos | no ar | Gabriel e a frota |
| Clientes e CRM | carteira, funil, WhatsApp, propostas e contratos | no ar | Bruno e Gabriel |
| Galáxia e Central de Comando | visualização da frota e dos projetos com dado real | no ar | Distilla e Gerentes |
| Agentes gerenciados (VEGA, Edwin, Spider, Distilla, Atlas) | decisão, delegação, auditoria, front-end | em produção/piloto (ver projeto) | camadas 1 e 2 |

## 3. Objetivos dela com o serviço
- **Prioridade nº 1** declarada pelo Gabriel: o painel funcionando como estrutura A2A e transformado em agente o quanto antes.
- Gastar token uma vez na absorção e só na execução recortada depois; **terceirizar tudo que for barato para a frota** (Workers gratuitos) e deixar o modelo caro para decidir e delegar.
- Nenhum contexto se perde: tudo vira MD reutilizável por qualquer agente novo.

## 4. Marca, linguagem e regras
- Identidade: preto técnico e off-white com lilás; no painel: `#030305 #7C3AED #C084FC #E9D5FF #5eead4`. Evitar clichê de IA (neon, robôs, cérebros). Nada de `select` nativo: usar o Seletor do `packages/ui`. Visualizações sem texto fixo (nome só no foco).
- Linguagem: dizer "camada inteligente que conecta atendimento, dados, vendas e operação"; evitar "agência de IA" e "chatbot".
- Regras do Gabriel na íntegra: `processo/06` e `07`; nunca criar regra que ele não falou (R13); nunca afirmar sem testar.

## 5. Ponteiros exatos
| O quê | Onde |
|---|---|
| A empresa em uma página | `contexto/00_a_sintetica_em_uma_pagina.md` e `contexto/MESTRE_CONTEXTO_SINTETICA.md` |
| Respostas oficiais do Gabriel | `contexto/06_respostas_do_gabriel_2026-10-27.md` |
| Repositório | `gabrielsilva-sintetica/sintetica` (conta Git: `gabrielsilva-sintetica`) |
| Mapa das conexões | `docs/ambiente/MAPA_DAS_CONEXOES.md` |
| Cofre de acessos | tabela `painel.acessos` (`a2a acesso`) |

## 6. A confirmar
- [ ] Pontos do documento mestre sem resposta (preços, números oficiais do case São José Viagens) — Gabriel.
