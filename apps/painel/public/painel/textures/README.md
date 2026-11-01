# Texturas e Iluminação

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../../../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../../../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

Camadas de granulação de filme, ruído sutil, grades geométricas e auras de iluminação para aplicação em cartões e fundos escuros (`#000000`, `#0a0a0c`, `#111114`).

## Arquivos
- `grain.webp`, `grain.png`: Granulação cinematográfica padrão (~7% alfa efetivo, repetível).
- `grain-subtle.webp`, `grain-subtle.png`: Granulação suave (~3.5% alfa efetivo).
- `noise.webp`, `noise.png`: Ruído procedural fino para profundidade de superfície.
- `grid.svg`: Grade vetorial de 64px com cruzetas nas interseções.
- `grid-dense.svg`: Grade vetorial densa de 32px com nós discretos.
- `glow-radial-purple.webp`, `glow-radial-purple.png`: Aura radial roxa atmosférica (#a855f7).
- `glow-linear-top.webp`, `glow-linear-top.png`: Brilho linear superior para cabeçalhos e modais.

## Conexões
- Utilizado nos estilos globais e componentes base do design system (`packages/ui`, `apps/painel`).
