# Receita Federal por código (BrasilAPI) nos clientes — memória do agente

- **Data:** 2026-10-30 · **Agente:** claude-code (chat "Painel | Clientes: cadastro, CRM agêntico e polimento") · **Branch:** `feat/edwin` (main)

## 1. Estado em uma tela
- A API do painel consulta a Receita (BrasilAPI, grátis, sem chave) sozinha: ao gravar cliente com `cnpj` e a cada 10 minutos (só se houver quem consultar) para quem nunca foi consultado ou passou de 7 dias. Resumo em `clients.metadata.receita`; `legal_name` e `city` só se vazios; o CNPJ digitado nunca é trocado. Ficha da empresa mostra situação, natureza, capital, atividade, endereço e sócios. Sem página nem módulo novo.
- A rotina `clientes-diario` deixou de mandar o Vega reler fontes com `curl`: o passo 4 pede à frota (Task Giver). Migration `20261030310000` aplicada em produção.
- MD explicativo: `docs/integracoes/brasilapi.md`. No ar e conferido (Fly v62, ficha da Azzas com Receita: `docs/diario/execucoes/capturas/receita-no-ar/azzas-ficha.jpg`). Azzas, Áurea e Via Permuta já consultadas; os outros entram nas rodadas de 10 min.

## 2. Decisões e o porquê
- **Vega, Edwin, Distilla e Spider planejam e delegam; a API do Claude nunca pesquisa sozinha** (ordem do Gabriel). Dado público que o código resolve vai para o painel (aqui, a Receita); busca por nome vai para a frota; o agente recebe o dado pronto.
- O Gabriel não quer página ou módulo para isso: tem de rodar natural dentro de Clientes e CRM.

## 3. O que aprendi
- A BrasilAPI só consulta por número de CNPJ; achar o número pelo nome é busca na web (pouco confiável: as buscas por DOIZ, IOCUS, K2CON, Piemonte e All Hands não acharam). Rodapé de site pode mostrar CNPJ de outra empresa (o da K2CON apontou para uma corretora de seguros): conferir razão social antes de gravar.
- FAENOL tem dois CNPJs na Receita (Serviço Social Autônomo ativo e a Fundação suspensa); a decisão é do Gabriel.

## 4. Como continuar
Os 7 clientes sem CNPJ (All Hands, DOIZ, IOCUS, K2CON, Mercure, Piemonte; Azzas foi achado e confere: 16.590.234/0001-76) dependem do número vir do Doc 00, de um contrato ou da frota; ao gravar o `cnpj`, a Receita entra sozinha.

## 5. Pendências e riscos
- Limite de uso da BrasilAPI não medido; o painel espaça 10 s, trata o 429 (visto de verdade em 30/10, mesmo com retentativa) e a rodada de 10 em 10 minutos completa o resto.

## 6. Ligações
`[[2026-10-30--claude-code--clientes-campos]]`, `[[feedback-terceirizar-com-a-frota]]`, `docs/integracoes/brasilapi.md`.
