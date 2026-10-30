# Logos das ferramentas (frota do Grok, D1)

Marcas de cada agente na tela Agentes (por projeto e constelação) e na conversa do Vega focada num agente. Fonte: pacote `@lobehub/icons-static-svg@1.99.0` (licença MIT), baixado do jsDelivr em 2026-10-29; SVG puro, sem script nem link externo.

| Arquivo | Usado para | Como pinta |
|---|---|---|
| `claudecode-color.svg` | Claude Code (`claude_code`) | cor própria (`<img>`) |
| `claude-color.svg` | Claude no navegador (`claude_web`) | cor própria |
| `openai.svg` | GPT e ChatGPT no navegador (`gpt`, `chatgpt_web`) | máscara, cor do texto |
| `gemini-color.svg` | Gemini no navegador (`gemini_web`) | cor própria |
| `grok.svg` | Grok Bots e Grok no navegador (`grok_bot`, `grok_web`) | máscara |
| `cursor.svg` | Cloud Agents do Cursor (`cursor_cloud`) | máscara |
| `colab-color.svg` | VM do Colab (`colab`) | cor própria |
| `antigravity-color.svg` | Antigravity (`antigravity`) | cor própria |
| `googlecloud-color.svg` | VM na nuvem do Google (`cloud_vm` com provedor google) | cor própria |
| `xai.svg` | reserva (marca da xAI) | máscara |
| `deepseek-color.svg` | DeepSeek no navegador (`deepseek_web`, provedor `deepseek`): worker gratuito e sem limite, primeiro destino de texto da frota | cor própria |
| `vega-mascara.svg` | a máscara do Vega com o corte: gravada na placa do satélite do agente sem marca de ferramenta (galáxia) | só a forma (filtro de gravação) |

Tipos sem marca (terminal, VM de outro provedor, Vega, Sim Studio) usam os ícones desenhados de `../icons/`. Quem escolhe: `components/vega/LogoDoAgente.tsx`.

## Candidatos do Manual de Bordo (2026-10-30)
`kimi-color`, `qwen-color`, `zhipu-color` (GLM / Z.ai), `doubao-color` e `github` (Codespaces) do `@lobehub/icons-static-svg@1.99.0`; `kaggle` e `modal` do `simple-icons@13.21.0` (CC0). `lightningai.svg` é **glifo provisório** (raio na cor da marca, #792EE5): os pacotes abertos não têm a marca da Lightning AI; trocar pela oficial quando o Grok Machine homologar a conta. Ligação por provedor em `components/vega/LogoDoAgente.tsx` (`POR_PROVEDOR`).
