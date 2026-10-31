-- Pesquisa de fontes e de cadastro (CNPJ, porte, concorrentes, ferramentas) pela frota, não pelo Vega.
-- Pedido do Gabriel em 2026-10-30: a API do Claude executa algo no painel ou delega, nunca pesquisa sozinha.
-- A rotina clientes-diario trocava o passo 4 (o Vega relia as fontes com curl e gravava o cadastro); agora ele
-- só entrega o pedido ao Task Giver (Diretor), que abre Workers gratuitos e grava o resultado pela CLI a2a.
-- Aditiva: só atualiza o texto da rotina; nenhuma assinatura de função muda.
update painel.vega_routines set
  prompt = regexp_replace(prompt, '4\. Fontes:.*?\n5\. Atualize', $p$4. Fontes: NÃO pesquise nem releia páginas você mesmo. Para os clientes (Carteira e CRM) com `sources` ou com cadastro incompleto (`cnpj`, `size`, `competitors`, `tools` vazios, ou `researched_at` com mais de 30 dias), faça UM pedido ao Task Giver com `falar_com_agente` (agent "grok-task-giver", intent "create_bot", até 12.000 caracteres): lista dos clientes com slug, `website`, `sources` e o que falta; o bot abre Workers (DeepSeek e Gemini no navegador), lê as fontes e grava cada cliente com `a2a cliente gravar --json` (campos `legal_name`, `cnpj`, `city`, `region`, `size` com fonte, `competitors`, `tools`, `sources`, `researched_at` = "now", fato com a fonte entre parênteses, nada inventado) e uma atividade kind "research" (key "fontes:<data de hoje>"). Dúvida de CNPJ anotada em `metadata.cnpj_duvida` não se troca: o bot acrescenta a fonte nova e deixa a decisão para o Gabriel. Se não há o que pedir, pule.
5. Atualize$p$, 's')
where slug = 'clientes-diario' and prompt like '%4. Fontes:%';
