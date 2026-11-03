# contexto-da-empresa.md — Áurea Custódia (Real Olímpico)

```
Projeto:        aurea-custodia
Empresa:        AUREA CUSTODIA LTDA, nome fantasia Real Olímpico
Atualizado em:  2026-11-03
Atualizado por: claude-code (sessão "dois MDs base por projeto"), a partir das fontes abaixo; nada de fora delas
Fontes:         contexto/projetos/aurea-custodia.md (levantamento de 2026-10-20 do repositório), contexto/06_respostas_do_gabriel_2026-10-27.md, contexto/MESTRE_CONTEXTO_SINTETICA.md §3, contexto/site/03_cases_e_clientes.md §5, painel.clients (slug aurea-custodia), docs/memorias/2026-10-28--claude-code--drive-clientes.md
```

## 1. Quem é a empresa
Plataforma de **custódia física de moedas comemorativas olímpicas** (cofre, recibo digital), com **marketplace** de negociação entre clientes e, no futuro, crédito com garantia. Domínio oficial `realolimpico.com.br`, no ar desde 2026-09-20; opera com clientes reais e dinheiro real (cobranças por Pix e cartão, saques, faturas de custódia). Nasceu como MVP de teste entre sócios.
- **Gabriel** é sócio com 16% e cuida do marketing; há um sócio não técnico (Rogério, segundo o levantamento de 20/10) para quem "toda decisão precisa ser explicável". O papel exato de cada sócio não está num documento só: a confirmar.
- Segmento no CRM: custódia e negociação de moedas comemorativas. Tags: produção, fintech, marca Real Olímpico.

## 2. Serviços que a Sintetica faz para ela
| Serviço | O que entregamos | Estado | Quem toca |
|---|---|---|---|
| Plataforma (Next.js + Supabase + Mercado Pago) | marketplace, custódia, admin com papéis, ledger, DRE | em produção desde 2026-09-20 | Gabriel (agentes de código) |
| Marketing | contrato de Marketing do Gabriel; anúncios e cadastro de usuários externos começaram após o repositório virar privado; Test-Run 3 do Prompt-Lens (`ugc` e `animacao` são da Áurea) | em andamento (a confirmar o escopo vigente) | Gabriel |
| Padrões de front-end (tópicos 31 e 32 do aprendizado-frontend: UX de colecionáveis e simulador de taxas) | insumo da landing | entregue como método | Distilla |

O contrato é do Gabriel; o repositório da Áurea diz que a Sintetica "não aparece" nele (coerente, segundo `06_respostas`).

## 3. Objetivos dela com o serviço
- Operar o marketplace e a custódia com segurança e regra explicável, com dinheiro real.
- Crescer a base de clientes por anúncios (campanha começando em 2026-10; a confirmar metas e orçamento).
- Evoluir para um produto de crédito com garantia (decisão estratégica registrada: migrar o domínio para Java + Spring no longo prazo; a confirmar prazo).
- Metas numéricas de sucesso: **a confirmar** com o Gabriel.

## 4. Marca, linguagem e regras do cliente
- Marca pública **Real Olímpico** (o site da Sintetica não cita "Áurea Custódia"); razão social AUREA CUSTODIA LTDA continua em CNPJ, contrato e descritor de fatura.
- **Sem anéis olímpicos** em arte de moeda (risco de propriedade intelectual do COB). Rótulo "código simulado" no QR do recibo não sai.
- **Sem blockchain, NFT ou tokenização** (fora do enquadramento VASP).
- Regras de produto que a comunicação deve respeitar: custódia mensal por moeda, comissão dos dois lados, saque aprovado pela equipe; valores exatos em `contexto/projetos/aurea-custodia.md` §Negócio. Brandbook da Real Olímpico: **a confirmar onde está** (pasta 03 Produto e design do Drive).
- Alerta de comunicação: o site da Sintetica mostra tarifa de saque (R$ 3,50) diferente da do repositório (R$ 5,00): usar a do repositório até o Gabriel decidir.

## 5. Ponteiros exatos
| O quê | Onde |
|---|---|
| Pasta da empresa no Drive | `1eiz7KOZgni_7_eqbQKK62TkGd8vM6EMA` (Clientes › ÁUREA CUSTÓDIA); subpasta 05 (estes MDs e cópias locais) `1oBgW_3ZUC0bTu0sbVBt5kn6kgNgdJ3ug`; Doc "00 Contexto" `16UhoZ6tA5hkZmSi62Wtufk-Nrj-YjX0wPQyjO5LZVjM` |
| Cliente no CRM | `painel.clients` slug `aurea-custodia`; tela /clientes |
| Repositório (só leitura; fechado) | `gabrielsilva-aureacustodia/AureaCustodiaMVP` (fork `gabrielsilva-sintetica/AureaCustodiaMVP`) |
| Levantamento completo | `contexto/projetos/aurea-custodia.md` (18 KB) |
| Atas do Gemini | Drive: 24/06, 02/09, 02/10 e 16/10 (índice na pasta 01) |

## 6. A confirmar
- [ ] Escopo e orçamento do contrato de Marketing vigente — Gabriel.
- [ ] Brandbook oficial da Real Olímpico — Gabriel.
- [ ] Regime tributário (contador ainda não definiu; não codificar imposto) — contador/Gabriel.
- [ ] Papel de cada sócio — Gabriel.
