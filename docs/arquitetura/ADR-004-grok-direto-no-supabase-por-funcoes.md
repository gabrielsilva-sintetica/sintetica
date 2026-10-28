# ADR-004 — O Grok Bot escreve e lê direto no Supabase, por funções (RPC)

**Status:** decidida pelo Gabriel em 2026-10-28 (substitui a proposta "tudo pela API com token próprio"). **Origem:** D4 e contrato de segurança, seção 2.

## Contexto
O Grok Bot roda num computador **compartilhado entre bots**. O Gabriel quer o caminho mais simples e barato, com tudo no Supabase como centro. Colab e agentes em nuvem não devem guardar uma chave tão forte.

## Decisão
- O Grok envia eventos e continuidade e lê comandos e packets **direto no Supabase**, com a chave de serviço, por **funções (RPC)** do contrato `painel/contratos/01b_funcoes_ingestao_v1.sql`. A API do painel não fica no caminho dele.
- O papel de serviço **não tem permissão nas tabelas** do schema `painel`: só executa essas funções. Ele não lê hash de senha, sessões nem tokens.
- Variáveis: `A2A_SUPABASE_URL` e `A2A_SUPABASE_KEY` (ambiente do computador do Grok).
- Agentes **sem** a chave de serviço (VM do Colab, agentes em nuvem) usam a **porta secundária**, opcional, da API: `A2A_API_URL` e `A2A_AGENT_TOKEN`, um token por agente, escopo mínimo, hash no banco, valor mostrado uma vez, revogável.
- O Supabase CLI continua para migrations e deploy, na máquina de quem faz deploy.

## Consequências
- **Risco registrado:** a chave de serviço fica num computador compartilhado. Mitigações: o papel só executa funções; a chave vive só em variável de ambiente ou em arquivo local com permissão restrita, nunca no kit, em MD ou em log; se o computador for comprometido, a chave é trocada no Supabase e a troca registrada em `a2a/api-claude/REGISTRO_DE_CHAVES.md`.
- A chave da Anthropic, a do Fly e a da Vercel nunca vão para o Grok.
- Texto vindo de qualquer agente é dado não confiável: validado pelo CLI `a2a` antes de enviar e mostrado como texto puro na interface.
- As funções são o contrato de entrada do banco: A2 as cria, A3 as testa e A7 as usa no CLI.
