# Logos das ferramentas (frota do Grok, D1)

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../../../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../../../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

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
