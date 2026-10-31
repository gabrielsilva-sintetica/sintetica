# Propostas e contratos da SINTETICA — memória do agente

- **Data:** 2026-10-30 · **Agente:** claude-code (chat "Painel | Propostas e contratos da Sintetica") · **Projeto/branch:** `claude/propostas-sintetica-6d31c3` → main

## 1. Estado em uma tela
- **Método** em `docs/comercial/propostas-e-contratos.md` (cópia em Google Doc `1kvap5O6TSBrXyUqvHnPdoJolU6u3VRw_pxXOXOAvkmg`) e **inventário** de tudo o que já foi proposto ou contratado em `docs/comercial/inventario-propostas-e-contratos.md`.
- **Dois modelos novos** (proposta facilitada e contrato de serviços), em .docx com fontes embutidas e em Google Doc, na pasta `SINTETICA SOLUTIONS › Modelos comerciais (propostas e contratos)` (`1SHwfLngsuMcJpI-g7HFj9n9KP2LwBehH`). O modelo de junho ficou intocado.
- **Gerador** em `docs/comercial/modelos/` (Node + `docx`): `npm install`, `python ferramentas/baixar_fontes.py`, `node gerar.js saida`.
- **Rascunhos** DOIZ (`SIN-P-2026-001`), Piemonte (`-002`), All Hands (`-003`) e FAENOL (contrato `SIN-C-2026-001`) nas pastas `02 Contratos e propostas`, com linha no `01 Índice` e atividade `proposal` no painel. Nada enviado.

## 2. Decisões e o porquê
- Dois jeitos de fechar: **facilitada** quando o dono decide sozinho e o serviço é recorrente; **contrato** quando há diretoria, conselho ou jurídico, dado sensível, permanência mínima, implantação alta ou NDA. É o critério observado nos documentos, não regra antiga.
- Marca d'água = **símbolo de quatro traços** (o Doc de identidade manda); logo = **SVG oficial do site** (E de três barras).
- Paleta 80/15/5 do Doc "SINTETICA Solutions — Identidade Visual da Marca": preto `#0D0F12`, grafite `#1A1D21`, off-white `#F3F1EC`, lavanda `#B8B1E8` e `#60549C`, champagne `#A7833C`.
- Itens marcados **[novo]** no método (reajuste IPCA, multa 2% + juros 1%, teto de responsabilidade, numeração `SIN-P/C-AAAA-NNN`, validade 15/30 dias) esperam o OK do Gabriel.
- Estimativa em itálico dourado nos documentos e nunca em `ticket_cents`.

## 3. O que aprendi (armadilhas, comandos, caminhos)
- **Prévia de .docx nesta máquina:** LibreOffice instalado em `C:\Program Files\LibreOffice` (winget). `ferramentas/render.py` converte e gera PNG. Se travar, `taskkill //F //IM soffice.bin`.
- **Fontes no Word:** o Word do Gabriel não tem Montserrat nem Inter; embutir no .docx (`ferramentas/embed_fonts.py`, ofuscação ECMA-376). O `docx` grava `<w:fonts …/>` vazio: abrir a tag antes de inserir.
- **Google Docs na conversão do .docx:** mantém fontes, marca d'água atrás do texto, capa de página inteira e numeração automática; perde tabulação à direita (usar tabela sem borda) e espaçamento entre letras; o texto da numeração em caixa alta precisa estar escrito em caixa alta.
- **Atualizar Google Doc existente** com novo .docx: `PATCH upload?uploadType=media` com o mimetype do .docx reconverte o Doc.
- **"01 Índice" no Drive:** o HTML exportado pelo Google tem `<thead>` sem fechar; ao inserir linhas, filtrar a tabela da seção pelo texto e conferir o texto exportado depois.
- **Banco:** `psycopg` (instalado) com `PAINEL_DATABASE_URL` de `~/.sintetica/painel-prod.env`; leitura e escrita em produção funcionaram sem bloqueio nesta sessão.
- Sintetica: CNPJ 25.551.205/0001-72; endereço da sede nunca foi preenchido nos contratos.

## 4. Como continuar (próximos passos exatos)
1. Nova proposta: copiar um objeto em `docs/comercial/modelos/rascunhos.js`, rodar `node gerar.js saida rascunhos`, subir .docx e Google Doc na pasta `02` da empresa, acrescentar a key em `supabase/scripts/propostas_atividades.py` e rodar.
2. Quando o Gabriel decidir os itens **[novo]**, ajustar `modelos.js` e o método, regenerar e atualizar os arquivos da pasta Modelos comerciais pelos ids da seção 5 do método (mesmo id, `update_media`).

## 5. Pendências e riscos
- Campos dos rascunhos: CNPJ, sede e representante da FAENOL; responsável e razão social da DOIZ e do Piemonte; comissão e exclusividade da All Hands.
- A tela do cliente no painel não foi aberta para ver as atividades (gravação conferida no banco).

## 6. Ligações
`[[2026-10-28--claude-code--drive-clientes]]`, `[[2026-10-28--claude-code--clientes-pesquisa]]`, `docs/diario/execucoes/C4-propostas-e-contratos--MD_EXECUCAO.md`, `docs/comercial/README.md`.

## 7. Área Proposta no CRM (fase 2, no ar em 30/10)
- **O que existe:** gaveta do negócio do CRM com a área Proposta (`apps/painel/features/clientes/proposta/`), API `services/painel-api/src/rotas/propostas.rs`, migration `20261030261000`, ferramentas do Vega `ver_proposta` e `gerar_proposta`, gerador em `services/agente/propostas/`, guia do Vega §14, método em `docs/comercial/propostas-e-contratos.md` (seções 3b e 3c).
- **Custo da API:** conversa do Vega = US$ 2 a 3 (medido). Teste no ar sem modelo: `docs/comercial/modelos/ferramentas/teste_no_ar.py`. Nunca gerar proposta real só para testar.
- **Armadilhas:** (1) o `infra/Dockerfile` tem um `sed` que tirava CR; qualquer editor que trate CR literal como quebra de linha (Python em modo texto) parte a linha e o deploy do Fly falha; hoje é `s/$//`. (2) O estágio de compilação do agente precisa de `services/agente/propostas` (o `tsc` importa o gerador). (3) Antes de um deploy, `docker build --check -f infra/Dockerfile .` e `docker build --target agente` pegam o erro em segundos, não em 4 minutos de Rust. (4) A `main` anda a cada poucos minutos (Edwin, frota, cofre): `scripts/painel/publicar.sh` junta e regenera a BASE sozinho. (5) `chat.rs`: `abrir_conversa_do_vega_com_anexos` recebe `options` e anexos. (6) O teste de chat mede tempo entre eventos e oscila com a máquina ocupada.
- **Próximo ato:** o Gabriel decide se faz uma geração real da DOIZ no ar; preenche razão social e CNPJ da DOIZ no cadastro.

## 8. Correção: a geração vai pela frota (L6), não pelo Vega (30/10, noite)
- **Pedido do Gabriel:** "Por que caralhos iria gastar 3 dólares só pra isso ??? Tem que terceirizar tudo isso com as Grok Machines e etc uai, seja inteligente! Coloca isso como parte do método sempre". Medido: conversa do Vega = US$ 2 a 3. Virou **L6** e **L7** em `processo/05` e linha no `CLAUDE.md`.
- **Como é agora:** gerar → pedido ao Task Giver → Diretor lê com `a2a proposta ver`, redige com DeepSeek e entrega com `a2a proposta entregar` (CLI 1.12.0) → o agendador do painel monta o .docx por código e salva no Drive. Custo de API: zero. Vega só se o Gabriel pedir.
- **Lição para o próximo agente:** antes de usar o Vega ou a API do Claude para produzir conteúdo, abra `processo/05` (escada de decisão) e `docs/integracoes/edwin.md` (o desenho a copiar). O padrão: pedido à frota (`talk_to_agent`, até 12.000 caracteres, só instruções e formato; o contexto o Diretor busca por `a2a`), entrega por RPC, passo por código no agendador (`rotinas.rs`), estados na tela, prazo para erro.
- **Armadilhas:** o Python lê CR literal como quebra de linha (já quebrou o `sed` do Dockerfile); `painel_telas` falha depois das 21h de Brasília (relógio); `docker build --check` antes do deploy.

## 9. No ar (30/10, noite)
- Migration `20261030301000` aplicada, `main` em `f4da3a1`, **Fly v53**; `teste_no_ar.py` com 13 conferências ok (custo zero).
- DOIZ pedida pela frota às ~21h45 (SIN-P-2026-004 v1, bot `proposta-94c92c28` criado pelo Task Giver); depois de 35+ min a versão seguia em "lendo o contexto" com a frota ocupada. Retomar olhando a versão `94c92c28-fc20-4641-8c07-97e4a6a52b81` na gaveta do negócio DOIZ: se entregou, o agendador já montou o documento; se virou erro (90 min), clicar Gerar de novo ou ver o bot na frota.
- Pool de sessão do Supabase (15) satura com muitos chats; acompanhar pela tela (BFF) em vez de abrir conexão.
