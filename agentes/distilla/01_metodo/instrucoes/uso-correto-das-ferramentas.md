---
name: distilla-uso-correto-das-ferramentas
description: Como usar de verdade, no navegador interno, o ChatGPT (imagens), o Gemini (crítica) e o Grok (variação) no método Distilla — anexar arquivos, enviar, baixar o original, registrar. Use em TODO polimento, peça visual, mockup ou geração, ANTES de dizer que algo "não dá", de pedir ao Gabriel para arrastar/anexar/logar ou de parar por bloqueio de ferramenta. Nasceu da leitura do chat "Franco Leilões | Polimento | Execução" (03/12/2026), que seguiu o método sem travar.
---

# Distilla — uso correto das ferramentas (nunca mais "não consigo")

## A regra
**Nunca** escreva "não consigo anexar", "o seletor do Windows abre", "a ponte foi negada", "o Gabriel precisa arrastar", "não consigo baixar". Todas as vezes que isso foi escrito, existia caminho técnico (o Gabriel provou 4 vezes em 23/11 e de novo em 03/12: "NÃO SOU EU QUE ARRASTO PORRA NENHUMA"). Bloqueio só vale com o **erro exato**, depois de esgotar os caminhos abaixo, e só o **login** (senha) é dele.

Só navegador interno (`mcp__Claude_Browser__*`). **Chrome proibido.** Nunca clicar no "+" de anexar (abre o seletor do Windows e trava). Nunca digitar senha.

## O que o chat "Polimento | Execução" fez de diferente (e o que ele errou no começo)
| | Chat que seguiu o método | Chats que travaram |
|---|---|---|
| Anexos | Serviu os arquivos por http local e anexou sozinho, por JavaScript | Parou "esperando o Gabriel arrastar" por horas |
| Erro de envio | Achou a causa (hash grande estoura 100 KB de cabeçalho) e trocou o canal | Repassou "limitação" sem o erro exato |
| Download | Link público do ChatGPT/Grok + `baixar_gerado.sh` (original, sem clique de download) | Botão de download, arquivo caindo em pasta errada |
| Crítica | Gemini, 5 lentes, notas por lente, escolha registrada | Escolheu pelo gosto |
| Leitura | Etapa 1 (46 docs) refeita com `verificar_leitura.py` OK antes de qualquer peça; Etapa 2 por peça | Pulou ou reaproveitou leitura de outro chat |
| Registro | POL--RODADAS, REFERENCIAS, crítica em MD, a cada rodada | Rodadas só na cabeça |
| Login caído | Parou **só** nisso, na 1ª linha, com o que ficou parado | Enterrou o bloqueio no meio do relato |

Ele também começou travado (pediu os anexos ao Gabriel e aceitou "ponte negada") até ser cobrado; a lição é **fazer o caminho abaixo sem ser cobrado**.

## 1. Levar arquivos locais ao navegador (3 canais; tente na ordem)
Prepare: copie os anexos para uma pasta do scratchpad e sirva: `python -m http.server <porta> --bind 127.0.0.1` em segundo plano (confira antes de cada navigate; o servidor morre sozinho). `fetch`, `<img>` e WebSocket de 127.0.0.1 a partir de chatgpt.com/gemini.google.com são **bloqueados (CSP)**. Por isso os arquivos têm de ir **dentro da navegação**, nunca por chamada feita de dentro do site.

Uma página `loader.html` em `http://127.0.0.1:<porta>` faz `fetch` (mesma origem) dos arquivos, converte para base64 e entrega:
1. **`window.name` na mesma aba** (funcionou em 03/12 para ChatGPT, Gemini e Grok): o loader grava `window.name = "ANX" + JSON.stringify({files:[{n,d}], P:{prompts}})` e o agente faz `navigate` **na mesma aba** para o site. No site: `JSON.parse(window.name.slice(3))`. Se vier vazio (`Unexpected end of JSON input`), volte ao loader e repita; se persistir, use o canal 2.
2. **`#hash` + `localStorage`** (receita de 23/11): o loader navega para `https://site/#ANX=<json>`; no site leia `location.hash`, grave em `localStorage` e `location.replace` para a **URL limpa**. **Nunca envie o formulário com o hash na URL**: o app põe a URL em cabeçalho e estoura "Exceeded maximum HTTP header buffer size of 100KB" (aparece como `ERR_CONNECTION_RESET` / "Sem resposta do ChatGPT"). Limite ~1,4 MB por lote.
3. **Popup limpo + `postMessage`** quando o hash ficou preso no estado interno do app.

Guarde prompts longos no `localStorage` do site (ex.: `__gp3`) para as rodadas seguintes sem recarregar o loader. Conferir nomes de arquivo (um loader que soma ".jpg" duas vezes já quebrou uma rodada).

## 2. ChatGPT — imagens (`https://chatgpt.com/images`)
- Esforço **Alta** (conferir ao lado do envio). Texto final do prompt: "One image, aspect ratio 16:9, the largest…" (ver `04_recursos/toolkits/geracao-de-imagens/navegador.md`).
- Anexar: montar `File` de bytes (`atob` → `Uint8Array`), `DataTransfer`, setar em `input[type=file]` e `dispatchEvent(new Event('change',{bubbles:true}))`. Conferir as miniaturas (`img[src^=blob]` ou captura), não só o retorno do script.
- Prompt: `[contenteditable]`.focus() → `document.execCommand('selectAll')` → `insertText`. Enviar: `find "Enviar"` e clicar pelo `ref`.
- Esperar: `wait` + checar `[data-testid=stop-button]` e `img` com `naturalWidth==1672` (16:9). Várias direções em abas paralelas.
- Se o envio com anexo falhar (`ERR_CONNECTION_*`), **antes de dizer que falhou** leia `main img`; "Tentar novamente" + reanexar costuma completar.
- Pergunta de preferência do ChatGPT: pule e pegue a imagem.

## 3. Baixar o ORIGINAL (sem clique de download)
ChatGPT: abrir a imagem (clique) → "Compartilhar" → "Apenas a imagem" → "Copiar link"; ler o permalink em `read_network_requests` (`share/post/link` → `permalink`: `https://chatgpt.com/s/m_…`). Depois:

```
bash C:/dev/Sintetica/agentes/distilla/toolkits/geracao-de-imagens/baixar_gerado.sh gpt <link s/m_...> <saida.png>
bash C:/dev/Sintetica/agentes/distilla/toolkits/geracao-de-imagens/baixar_gerado.sh grok <id-do-post> <saida.jpg>
```

Confira dimensões (1672×941 desktop, 941×1672 celular). Apague peças fora do método.

## 4. Gemini — crítica pelas 5 lentes (`https://gemini.google.com/app`)
- Anexar: `ed=document.querySelector('[contenteditable=true]'); ed.focus(); ed.dispatchEvent(new ClipboardEvent('paste',{clipboardData:dt,bubbles:true,cancelable:true}))` com um `DataTransfer` de `File`s. Esperar as miniaturas; depois inserir o texto e clicar em enviar.
- Painel oculto trava o `javascript_tool`: `tabs_select` na aba e/ou `mcp__ccd_view__show_pane`. Nunca pergunte ao Gabriel se o painel está visível.
- Pedir notas 0–10 por lente (estrutura, responsivo 375 px, status/etiquetas, estados, acessibilidade/números) e a escolha. Ler a resposta em `message-content`. Gravar em MD com o link da conversa.

## 5. Grok — variação (`https://grok.com/imagine`)
- Anexar por **evento de arrastar**: `DragEvent('dragenter'|'dragover'|'drop', {dataTransfer:dt})` no `form` do campo; texto no `contenteditable`/`textarea`; enviar. Uma variação por vez, com UMA mudança declarada.
- Baixar com `baixar_gerado.sh grok <id>`. Se o arquivo não vier, registre o link e diga **o erro exato**.

## 6. Sempre, em toda peça
1. Etapa 1 do `distilla-leitura-integral` com `verificar_leitura.py` OK; Etapa 2 dos arquivos da peça. Sem isso, nenhum prompt.
2. Referência real anexada + elemento do brandbook; 3 direções (A/B/C) × desktop e celular; crítica no Gemini; Grok varia; **escolha com os motivos** no RODADAS.
3. Código primeiro quando dá (portão do `navegador.md`): se a peça pode ser código, não gere imagem.
4. Registrar cada rodada (prompt, anexos, esforço, links, notas, escolha, o que mudou).
5. Ver a tela real nos dois temas antes de ligar qualquer arte gerada no produto.

## 7. Quando parar (único caso permitido)
Só se o site mostrar a tela **"Entrar"** (sessão caiu). Escreva na **primeira linha**: `PRECISO DE VOCÊ: logar no <site> na aba do navegador interno; parado: <o que>`. Não digite senha, não vá ao Chrome. Todo o resto: faça.
