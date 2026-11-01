# docs/comercial/modelos/ — rascunhos à mão e prévia

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

O gerador dos documentos (proposta facilitada e contrato de serviços) mora no agente: `services/agente/propostas/` (ver o README de lá). Esta pasta guarda só o que é de uso manual.

| Arquivo | O que faz |
|---|---|
| `rascunhos.mjs` | Os rascunhos de 30/10 (DOIZ, Piemonte, All Hands, FAENOL), um objeto por negócio no formato de `services/agente/propostas/modelos.mjs`. `~~texto~~` = estimativa, `[[campo]]` = falta preencher. |
| `gerar.mjs` | Gera os dois modelos em branco e os rascunhos: `node docs/comercial/modelos/gerar.mjs saida [modelos\|rascunhos\|tudo]` (da raiz, depois de `npm install`). A saída fica fora do Git. |
| `ferramentas/render.py` | Prévia: `python docs/comercial/modelos/ferramentas/render.py saida/x.docx saida/prev 70` (PDF pelo LibreOffice e um PNG por página). |

O caminho normal desde 30/10 é a **área Proposta do CRM** (método, seção 3c): o Vega gera e salva na pasta 02 do cliente.
