# Piloto das camadas: VEGA gerenciado + Atlas (02/11/2026)

Pedido do Gabriel: camada 1 = o "pseudo agente" hospedado por nós (executa ferramentas, lê repositório pela CLI do Cursor, consulta banco, escolhe agente); camada 2 = agentes gerenciados da Claude Platform, com skills, memória e regras travadas. Montado e testado na conta do Fernando (Console logado no navegador, workspace Default).

- Código, ids e resultados: `agentes/camadas-piloto/README.md`.
- O que funcionou de fato: memória fixa só leitura, skills sob demanda, contrato com o Atlas, regras mantidas sob pressão, conselheiro Opus, cache (5 min) dentro e entre sessões, teto de gasto por sessão, versões.
- Custo medido: sessão de 3 turnos ≈ US$0,0035 contra ≈ US$0,036 por chamada do VEGA de produção (que carrega a BASE de ~100 mil tokens).
- Não testado: webhooks, implantações agendadas, outcomes, cofres, MCP, qualidade em conversa longa.
- O VEGA de produção não foi alterado.
