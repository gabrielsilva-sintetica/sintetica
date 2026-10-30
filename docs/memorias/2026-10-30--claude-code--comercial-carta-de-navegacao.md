# Comercial: carta de navegação, importação de WhatsApp e voz — memória do agente

- **Data:** 2026-10-30 · **Agente:** claude-code · **Projeto/branch:** painel · `claude/comercial-visualizacao-71c445` (publicada na main)

## 1. Estado em uma tela
- `/clientes/comercial` (**Comercial**) é a primeira tela da seção Clientes e o início do perfil comercial (Bruno): carta de navegação comercial (portais = etapas, sede da Sintetica = porto com a carteira em órbita, cargueiros = negócios), HUD de jogo com dado real, canal comercial (rádio) e atrasados.
- Importar conversa do WhatsApp: botão e lista na página do cliente e no modal do projeto (`ImportarWhatsApp.tsx`), no contrato do backend (`docs/integracoes/painel-whatsapp.md`).
- "Conversar com o Vega" por voz: no herói do cliente, no cartão da nave e nos atrasados (`conversarPorVoz` em `lib/foco-do-vega.ts`).
- MD de execução: `docs/diario/execucoes/C3-comercial-visualizacao--MD_EXECUCAO.md`.

## 2. Decisões e o porquê
- Tamanho da nave = valor de 12 meses; brilho = último contato (conversa, não trabalho interno do Vega); alerta = passo vencido, tarefa vencida ou cliente esperando a nossa resposta no WhatsApp há mais de 1 dia — tudo é dado que já existe.
- Perdido conta só como "entrada" na passagem pelos portais (não se sabe onde caiu).
- O zip do WhatsApp abre no navegador sem biblioteca (`DecompressionStream('deflate-raw')`), porque o BFF lê o corpo como texto e a Vercel corta em 4,5 MB; conversa grande vai em partes com o mesmo `title`.
- Conversa por voz: o Vega fala a resposta, o microfone reabre ao terminar e fecha no silêncio (`useDitado({ fimPorSilencioMs })`); a mensagem pede fala curta.

## 3. O que aprendi (armadilhas, comandos, caminhos)
- **Duas sessões no mesmo contrato:** propus um contrato à whatsapp-backend, mas ela publicou o dela antes de ler; o front seguiu o publicado. Ao combinar contrato com sessão que já está rodando, conferir a main antes de escrever o front.
- **ChatGPT no navegador do app:** o upload do anexo falhou uma vez por rede (`ERR_HTTP2_PING_FAILED`); tirar o anexo e anexar de novo resolveu. A folha da máscara é desenhada num canvas (Path2D do `vega-mascara.svg`) e entra pelo `HTMLInputElement.prototype.click` interceptado.
- **Grok Imagine:** se o último quadro entra antes do texto, o enviar fica desligado. Ordem que funciona: anexar a fonte no `input[type=file][multiple]`, escrever com `execCommand('insertText')` no campo, depois "Adicionar último quadro" com o clique interceptado; aí `button[aria-label="submeter"]`.
- **Heredoc com `\\n` no Bash do app quebra** ("unexpected EOF"): escrever o script Python com a ferramenta de arquivo e rodar.
- `fonte_quadrada.py --pasta comercial` grava em `public/painel/comercial/`; originais em `C:\dev\_painel_assets_originais\comercial\`.

## 4. Como continuar (próximos passos exatos)
1. Visualizações das outras seções (Trabalho, Operação) no mesmo método (peças GPT + Grok, dado real, HUD).
2. Com conversas importadas de verdade, conferir na carta o brilho, o rádio (última mensagem de cada cliente) e o alerta de espera.

## 5. Pendências e riscos
- O resumo da importação depende do Gemini no backend; se demorar mais que o prazo do BFF (20 s até os cabeçalhos), a importação aparece como erro de prazo mesmo tendo gravado (reimportar é seguro).

## 6. Ligações
[[galaxia-pagina-inicial]], [[painel-clientes-crm-c2]], [[geradores-em-tres-faixas]], `docs/memorias/2026-10-30--claude-code--whatsapp-comercial.md`, `docs/integracoes/pecas-visuais.md`.
