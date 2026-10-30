# base — BASE cacheável, versionada e congelada

| Arquivo | O que é |
|---|---|
| `BASE.txt` | a BASE do Vega (regras, contexto, contratos, integrações, guias e índice do repositório, em três camadas de cache). **Versionada.** |
| `BASE.meta.json` | sha256 e tamanho da BASE e de cada arquivo que entrou. **Versionado.** |
| `DISTILLA_BASE.txt` | a BASE do Distilla. **Versionada.** |
| `DISTILLA_CONHECIMENTO.json` | o índice de busca do Distilla (não vai ao cache). Gerado no build, **não** versionado. |

## Por que congelada (2026-10-30)
A BASE é o começo de toda chamada ao Claude e fica no cache de 1 h. Antes, o deploy remontava a BASE a partir dos MDs atuais. Qualquer ajuste de documentação de qualquer sessão mudava o prefixo, e a próxima conversa regravava ~190 mil tokens (US$ 1,50). Isso foi 65% do gasto do dia 30/10.

Agora o deploy usa os arquivos versionados daqui (`base:build -- --manter-congelada` no `infra/Dockerfile` só monta o índice do Distilla).

## Atualizar a BASE (de propósito)
`npm run cache:atualizar` (índice do repositório + BASEs) e commit dos três arquivos. Faça quando um documento importante para o Vega mudar, não a cada deploy. Cada atualização custa uma regravação do cache na primeira conversa seguinte.

Entre uma atualização e outra, o Vega lê o que mudou com as ferramentas do repositório.

## Conexões
`src/main.ts` lê `BASE.txt` (variável `AGENTE_BASE_FILE`). `src/cache.ts` (renovador) mantém o prefixo vivo e retoma depois de reiniciar, com o estado em `/work/cache-do-vega.json`. Ver `docs/integracoes/agente.md` §16.
