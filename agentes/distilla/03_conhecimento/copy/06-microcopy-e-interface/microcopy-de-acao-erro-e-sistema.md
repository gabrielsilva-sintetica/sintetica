# Microcopy de ação, erro e sistema — modelos prontos

> Sobe para: [06-microcopy-e-interface/README.md](README.md) · Pasta: [03_conhecimento/copy/README.md](../README.md)
> Conceitos: [51 Microcopy de ação](../../design/conceitos/51-microcopy-de-acao.md) · [52 Erros e sistema](../../design/conceitos/52-mensagens-de-erro-e-sistema.md) ·
> [59 Atrito](../../design/conceitos/59-atrito.md) · [56 CTA](../../design/conceitos/56-chamada-para-acao.md)
> Fontes: doc 24 Y01, Y04, Y08–Y10; doc 26 C01, C03, C04, C19; doc 31 R01; doc 30 M29; tópicos 35 e 36. As 4 fontes
> novas contribuem pouco aqui (são de venda); entram só economia de palavras e "uma ação" (T4D passos 3–4). Ver
> [FONTES.md](../FONTES.md).

## Sumário
1. Lista de palavras (modelo)
2. Botões: fórmula e tabela de trocas
3. Rótulos, dicas e motivo do dado
4. Mensagens de erro: rubrica e modelos
5. Mensagens adaptativas (por sub-regra)
6. Sucesso, aviso, vazio, carregando
7. Confirmações destrutivas
8. Notificações e e-mail transacional
9. Permissões
10. Checklist rápido

## 1. Lista de palavras [TRANSCRIÇÃO OFICIAL 2026-10-24: doc 24 Y01; LEGENDA AUTOMÁTICA: doc 31 R01]
| Termo que usamos | Termos que evitamos | Definição | Onde aparece |
|---|---|---|---|
| Agendar | Marcar, Reservar, Criar agendamento | criar um horário para um paciente | botão, menu, e-mail |
| Paciente | Cliente, Usuário | pessoa atendida | todo o produto |
| Cancelar consulta | Excluir, Remover | desmarcar com aviso ao paciente | botão, confirmação |
Fica junto do sistema de design (conceito 46, frente A); rótulos traduzidos usam a mesma chave.

## 2. Botões
**Fórmula:** verbo + objeto (+ valor quando decide). 1–4 palavras. [tópico 35 passo 1; tópico 36 passo 2]
| Evite | Use | Por quê |
|---|---|---|
| OK | Salvar alterações | diz o resultado |
| Enviar | Enviar proposta / Pedir orçamento | objeto claro |
| Continuar (no pagamento) | Continuar para a revisão / Finalizar pedido — R$ 189 | revisão × definitivo (doc 24 Y04) |
| Clique aqui | Ver política de devolução | link diz o destino (WCAG 2.4.4) |
| Saiba mais | Ver como funciona a conciliação | específico |
| Sim / Não | Excluir 3 notas / Manter notas | a consequência no botão |
| Botão desabilitado | Escolha um tamanho | o passo que falta (Allbirds, doc 25 §5.5) |
| Continuar com seu e-mail (conta) | Comprar como visitante | palavra que as pessoas procuram (doc 26 C01) |
Linha de segurança ao lado quando há medo: "Seu cartão ainda não será cobrado." / "Sem cartão. Cancela quando quiser."

## 3. Rótulos, dicas e motivo do dado [doc 26 C03; tópico 35 passos 3b–3c; tópico 36 passo 6]
- Ordem: **rótulo → dica → erro → controle**; rótulo sempre visível; "(opcional)" escrito.
- Motivo do dado ao lado: "Telefone — para avisar se a entrega atrasar." / "Data de nascimento — para confirmar que você
  tem mais de 18." Sem motivo bom, o campo vira opcional ou sai.
- Começar pelo porquê: "Para receber o lembrete da consulta, informe seu WhatsApp." (doc 24 Y01)
- Enchimento fora: "simplesmente", "facilmente", "por favor", exclamação.

## 4. Erros: rubrica e modelos [SEM TRANSCRIÇÃO 2026-10-24: doc 24 Y08; LEGENDA AUTOMÁTICA: doc 31 R01]
**Rubrica (13 itens, 1 ponto cada; meta ≥ 11):**
- Visibilidade (4): perto da origem · indicadores redundantes (cor + ícone + texto) · peso conforme a gravidade · nunca
  prematura.
- Comunicação (5): linguagem humana · descrição precisa · conselho de como resolver · sem culpa · sem humor repetitivo.
- Eficiência (4): previne o provável · preserva o que foi digitado · oferece a correção provável · ensina o sistema.

**Modelo:** [o que aconteceu] + [como resolver] (+ [por quê], se ajudar).
| Ruim | Bom |
|---|---|
| Ocorreu um erro. | Não conseguimos salvar porque a conexão caiu. Suas alterações estão guardadas neste aparelho; tente de novo. |
| E-mail inválido. | Falta o @ no e-mail (ex.: nome@empresa.com.br). |
| Senha incorreta. (sem limite de tentativas) | E-mail ou senha não conferem. (genérica até haver limite por minuto e por IP — doc 24 Y09) |
| Pagamento recusado. | O número do cartão parece ter um dígito trocado. Confira os 16 números. (Luhn antes do envio — doc 26 C04) |
| Erro 500 | Algo falhou do nosso lado. Já fomos avisados. Tente em alguns minutos. Código para o suporte: 4812. |
| Campo obrigatório. | Informe o CEP para calcular o frete. (genérico: "Enter your postcode to calculate delivery") |

**Referências de marca lidas na fonte (2026-10-28):**
- GOV.UK Design System (Error message, Error summary, Validation): instrução para campo vazio ("Informe…"), descrição do
  aceito para formato errado, resumo no topo com foco e links, `<title>` com "Erro:", nada de "por favor", "desculpe",
  "inválido", "ops"; validar no envio e reexibir o que foi preenchido.
- Baymard (inline validation): validar ao sair do campo; campos de tamanho fixo ao completar; tirar o erro quando
  corrigido; 31% (título e corpo; o resumo em vídeo diz 32%; Baymard, 2024-01-09) dos sites sem validação em linha.
- Stripe (códigos de recusa): cada recusa tem um próximo passo; recusa por fraude, cartão perdido ou roubado aparece
  como recusa genérica.
- NN/g (2023-05-14) e Vercel Web Interface Guidelines: perto da origem, nunca só cor, sem culpa, sem humor, preservar o
  que foi digitado, foco no primeiro erro, nenhuma tela sem saída.
- Polaris, Atlassian e Material 3 não puderam ser lidos em 2026-10-28 (redirecionamento ou página montada por JS) e não
  são citados.

**Quando validar (decida e registre):** serviço longo para público amplo → no envio, com resumo (GOV.UK); checkout e
campos de tamanho fixo → ao sair do campo (Baymard). Nunca antes de a pessoa digitar. Detalhe e tensão no
[conceito 52](../../design/conceitos/52-mensagens-de-erro-e-sistema.md).

**Pagamento recusado (modelo Stripe, palavras nossas):** "O pagamento não foi aprovado. Use outro cartão ou fale com o
banco emissor." — sem revelar suspeita de fraude.

## 5. Mensagens adaptativas [SEM TRANSCRIÇÃO 2026-10-23: doc 24 Y09]
4 a 7 mensagens por campo complexo, uma por sub-regra que o servidor já conhece. Exemplo (e-mail):
1. vazio → "Informe seu e-mail para receber o recibo."
2. sem @ → "Falta o @ no e-mail."
3. sem domínio → "Falta o final do e-mail, como .com ou .com.br."
4. domínio com erro comum → "Você quis dizer gmail.com?" [corrigir]
5. espaço → "Tire o espaço do e-mail."
6. já cadastrado → "Este e-mail já tem conta. Entrar ou recuperar a senha?"
Priorize pelos erros mais frequentes e pelos que mais levam a abandono.

## 6. Sucesso, aviso, vazio, carregando
- **Sucesso:** o fato e o próximo passo, sem festa. "Nota 4812 emitida. Enviamos o PDF para o cliente."
- **Aviso:** o que pode acontecer e o que fazer. "Faltam 3 dias para o fim do teste. Escolha um plano para não perder os
  dados."
- **Vazio:** o motivo + uma ação (tópico 36 passo 12). "Nenhuma consulta hoje. Agendar consulta."
- **Carregando longo:** o que está acontecendo e quanto falta. "Importando 1.240 pacientes — cerca de 2 minutos."
- Sem "Ops", "Eba", "Desculpe", "Obrigado" automáticos (doc 24 Y01); humor só em sucesso raro (doc 30 M29).

## 7. Confirmações destrutivas
Título com objeto e consequência; botões com o verbo:
- "Excluir 3 notas? Elas saem do relatório de outubro. Não dá para desfazer." [Excluir 3 notas] [Manter]
- Se der para desfazer, prefira desfazer a confirmar: "3 notas excluídas. [Desfazer]".

## 8. Notificações e transacional [doc 24 Y10; doc 26 C17]
- Informativa por si só (quem não abre entende): "Pedido 4812 sai hoje às 15h."
- Relevante, no momento certo, sem repetir.
- E-mail transacional: número do pedido em todo e-mail, nome da loja no corpo, uma ação (02/sequencias-de-email §8).

## 9. Permissões
- Pedir no momento do uso, com o porquê antes: "Para avisar quando o pedido sair, permita notificações." [Permitir]
  [Agora não]
- Nunca pedir tudo no primeiro acesso (pirâmide de confiança, doc 26 C20).

## 10. Checklist rápido
- [ ] Nenhum botão "OK", "Enviar", "Continuar" sem objeto; nenhum link "clique aqui".
- [ ] Mesma ação, mesmo verbo (lista de palavras).
- [ ] Todo dado pessoal obrigatório com motivo.
- [ ] Erro: o que aconteceu + como resolver; sem culpa; valores preservados.
- [ ] Mensagens adaptativas nos campos complexos.
- [ ] Sem "Ops", exclamação ou humor em erro.
- [ ] Destrutiva: objeto e consequência no botão; desfazer quando possível.
- Verificação automática: `node 03_conhecimento/copy/ferramentas/revisar-copy.mjs <arquivo>` (botões genéricos, culpa, enchimento).
