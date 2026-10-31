# BrasilAPI: dados públicos do Brasil por código (grátis, sem chave)

> **Para que serve aqui:** dado público que não precisa de IA. Dado o **número do CNPJ**, a BrasilAPI devolve o que a Receita Federal publica: razão social, nome fantasia, situação cadastral, data de abertura, natureza jurídica, atividade (CNAE), capital social, endereço, telefone, e-mail e os sócios. É o degrau 1 da escada do `processo/05` (código antes de IA): o painel consulta sozinho e o agente já encontra tudo pronto no cadastro.

## O que a API faz e o que não faz
- **Faz:** CNPJ (14 dígitos) → ficha da Receita. É uma consulta; não cadastra nada na Receita.
- **Não faz:** achar o CNPJ a partir do nome da empresa. Para descobrir o número é preciso olhar o rodapé do site, o contrato, a nota fiscal ou o Doc 00 do cliente, ou pedir à frota (Workers) uma busca na web. Achado o número, a conferência é por código.
- **Não vale por si só como decisão:** o dado pode atrasar em relação à Receita, e quem diz se um CNPJ é "da empresa certa" é o Gabriel (R13). Exemplo real (30/10/2026): a FAENOL tem dois CNPJs na Receita, um ativo e outro suspenso; a API mostra os dois, a escolha é do Gabriel.

## Como usar à mão
```bash
curl -s https://brasilapi.com.br/api/cnpj/v1/16590234000176
```
Só os 14 dígitos, sem pontos nem barra (`18.191.419/0001-33` vira `18191419000133`). Sem chave, sem cadastro, sem conta. Resposta em JSON; `404` quando o CNPJ não existe na base. Os campos que mais importam:

| Campo | O que é |
|---|---|
| `razao_social`, `nome_fantasia` | nome oficial e o de mercado |
| `descricao_situacao_cadastral`, `data_situacao_cadastral` | ATIVA, SUSPENSA, BAIXADA, INAPTA e desde quando |
| `data_inicio_atividade` | abertura |
| `natureza_juridica`, `porte` | tipo de empresa e porte da Receita (MEI, ME, EPP, DEMAIS) |
| `cnae_fiscal_descricao`, `cnaes_secundarios` | o que a empresa faz, segundo a Receita |
| `capital_social` | capital declarado (em reais) |
| `logradouro`, `numero`, `bairro`, `municipio`, `uf`, `cep` | endereço |
| `ddd_telefone_1`, `email` | contato publicado |
| `qsa` | quadro de sócios e administradores (`nome_socio`, `qualificacao_socio`) |
| `descricao_identificador_matriz_filial` | MATRIZ ou FILIAL |

Em Python (para scripts e bots): `requests.get(f"https://brasilapi.com.br/api/cnpj/v1/{cnpj}", timeout=20).json()`.

## Como o painel usa (sem tela nova)
Roda **dentro de Clientes e CRM**, em `services/painel-api/src/receita.rs`:
1. **Ao gravar um cliente com `cnpj`** (pela ficha, pelo Vega com `gravar_cliente`, pelo Edwin ou por script), a API consulta a Receita em segundo plano e guarda o resumo em `clients.metadata.receita` (com `receita_em`).
2. **A cada 10 minutos**, o agendador pega até 20 clientes com CNPJ cuja Receita nunca foi consultada ou tem mais de 7 dias (10 segundos entre um e outro; se a API responder 429, espera e tenta de novo, e se insistir a rodada para e o resto fica para daqui a 10 minutos).
3. **Preenche só o que está vazio:** `legal_name` (razão social) e `city`. O CNPJ digitado nunca é trocado, e a dúvida de CNPJ (`metadata.cnpj_duvida`) continua com o Gabriel. CNPJ com dois números ("A ou B") não é consultado.
4. **Mostra na ficha da empresa** (página do cliente): situação com cor, natureza, abertura, capital, atividade, endereço e sócios, logo abaixo do CNPJ.
5. **O agente aproveita:** `ver_cliente` já devolve `metadata.receita`; o Vega e os bots partem desse dado pronto e só pesquisam a fundo (notícias, concorrentes, ferramentas, porte real) o que a Receita não diz.
6. Falha de rede ou da BrasilAPI vira aviso no log; nunca derruba a gravação do cliente.

## Conta, variáveis, teste, limites e custo
- **Conta e variáveis:** nenhuma. Não há segredo para guardar nem revogar.
- **Testar:** o `curl` acima; no painel, gravar um cliente com `cnpj` e abrir a ficha (a Receita aparece em segundos).
- **Custo:** zero. **Se cair:** a ficha fica sem o bloco da Receita e o cadastro segue como está; a rodada seguinte tenta de novo.

## Mais endpoints da mesma API (para usos futuros)
Mesma base `https://brasilapi.com.br/api`, sem chave: `cep/v2/<cep>` (endereço), `banks/v1` (bancos), `feriados/v1/<ano>` (feriados nacionais), `ddd/v1/<ddd>` (cidades do DDD), `ibge/municipios/v1/<uf>` (municípios), `registrobr/v1/<dominio>` (disponibilidade de domínio .br). Documentação: https://brasilapi.com.br/docs. O limite de uso não está fixado na documentação; medido em 30/10/2026: uma rajada de 4 consultas em 1 segundo a partir do Fly levou 429 (Too Many Requests), e uma consulta isolada logo depois passou. Por isso o painel espaça as consultas e trata o 429.

## Conferido em produção em 30/10/2026
Azzas 2154 S.A. (16.590.234/0001-76, ativa, Belo Horizonte); FAENOL: Serviço Social Autônomo (64.269.898/0001-80, ativa) e a Fundação (12.924.456/0001-27, suspensa); Colabor Consultoria e Treinamento Ltda (18.191.419/0001-33, ativa, Nova Lima).

## Arquivos e conexões
- `services/painel-api/src/receita.rs`: consulta, resumo, gancho de gravação e rodada do agendador (testes no próprio arquivo).
- `services/painel-api/src/rotinas.rs`: chama `atualizar_vencidos` no agendador; `src/rotas/clientes.rs` e `rotas/edwin.rs`: chamam `depois_de_gravar`.
- `apps/painel/features/clientes/FichaDaEmpresa.tsx` (`ReceitaDaEmpresa`), `api.ts` (`mapearReceita`), `types.ts` (`Receita`).
- Ver também: `processo/05_METODO_DE_EFICIENCIA.md`, `docs/integracoes/clientes-crm.md`.
