# docs/diario/

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

Diário de trabalho do painel A2A: o que cada branch fez, em que ponto parou e qual é o próximo ato.

| Pasta | O que tem |
|---|---|
| `execucoes/` | **um MD de execução por branch**, nomeado `<ID>-<slug>--MD_EXECUCAO.md` (ex.: `A1-painel-fundacao--MD_EXECUCAO.md`), mais o relatório de cada merge de onda (`MERGE-onda-<X>--RELATORIO.md`). Índice em `execucoes/README.md`. |

## O que vai em um MD de execução
Criado no ato 1 e atualizado a cada tópico concluído. Contém:
1. **Retomada** no topo: estado, próximo ato e estado do Git.
2. **Aceite** com a marca de cada item.
3. **Ler / Touch / Do not touch** da branch.
4. **Tópicos** T1…Tn com marca de estado.
5. **Sessões**: o que foi feito, o que não foi e por quê, o teste rodado, o próximo ato.

Acessos e segredos ficam no cofre do painel. Dependências novas ganham uma linha de justificativa (versão fixa, publicada há pelo menos duas semanas).

## Conexões
- Regras de execução e fechamento: `processo/` e `painel/branches/_REGRAS_COMUNS.md`.
- Depois do merge da onda, os MDs de execução viram log (decisão do Gabriel e do agente de merge).
- O Grok Bot salva a versão estruturada destes MDs no painel (contrato de continuidade, `packages/contracts`).
