# Diretores e equipe exibidos no site

> Base: leitura de 2026-10-27. **Telefones, e-mails pessoais e links de WhatsApp dos diretores foram omitidos de propósito** (o site os publica; não os copiamos). Situação societária vem de `06_respostas_do_gabriel_2026-10-27.md`.

## O que o site mostra sobre pessoas
O site tem **só duas pessoas nomeadas**, ambas na dobra "07 / CONEXÃO" da home, no cabeçalho, no menu móvel, no rodapé e na FAQ:

| Pessoa | Cargo exibido | Onde aparece | Para que serve o contato |
|---|---|---|---|
| **Gabriel Silva** | **Diretor Técnico** | Cartão na dobra 07 (iniciais "GS"), botão "Chamar no WhatsApp: Gabriel Silva" no cabeçalho, no menu móvel e no rodapé; FAQ nº 4; JSON-LD (`telephone` da organização é o dele) | Contato principal: é o destino dos botões de WhatsApp das páginas `/zombee` ("Conheça nossa solução") e `/sistemas` ("Crie o que você precisa") |
| **Bruno Sabino** | **Diretor Comercial** | Cartão na dobra 07 (iniciais "BS"), cabeçalho, menu móvel, rodapé; FAQ nº 4 | Destino do botão "Falar direto no WhatsApp" de `/seu-site-novo`, com mensagem pré-preenchida sobre proposta de novo site |

- Apresentação do bloco: "Se você tem uma grande ambição, converse agora com os diretores e veja o que é possível." / "LET HUMANS BE HUMAN."
- **Sem foto, sem biografia, sem formação, sem LinkedIn, sem anos de experiência, sem logos de empresas anteriores.** O site não conta quem são, nem a história da marca, nem a Sintetica como empresa (CNPJ, sede em endereço, ano de fundação).
- Autoria coletiva: "SINTETICA Solutions foi criada por **empreendedores com bagagem e expertise de mercado**"; "equipe de **hyper performers**"; "direção de arte humana sênior" (em `/seu-site-novo`). Nenhum membro é nomeado nessas frases.

## Quem **não** aparece
| Pessoa | Papel segundo o 06 | No site? |
|---|---|---|
| **Guilherme** | colaborador, front-end do site e do app | Não aparece (constrói o site; o `ARQUITETURA_FRONTEND_ANALISE.md` o credita como autor da base). O código do formulário de briefing manda por padrão a proposta para **dois e-mails Gmail pessoais** embutidos no código (valor-padrão quando a variável `BRIEFING_RECIPIENTS` não existe); um deles parece ser de colaborador de front-end — **inferência, a confirmar** |
| **Anderson** | colaborador, backend e pagamentos do IOCUS | Não aparece |
| **Adriano (Laks)** | parceiro, não sócio | Não aparece |
| Rogério e demais sócios da Áurea | sócios da Áurea Custódia (não da Sintetica) | Não aparecem |
| Dra. Rosana Amato | cliente (landing no ar) | Aparece em `/drarosana`, fora da identidade Sintetica; CRM-MG exibido |

## Consistência com o 06
- O 06 diz: sócios Gabriel Silva e Bruno Sabino. O site os chama de **diretores** (Técnico e Comercial), nunca de "sócios" nem de "fundadores". Os dois enquadramentos convivem: o 06 registra o vínculo societário; o site registra o cargo funcional. Não há divergência a corrigir.
- O 06 diz que Gabriel e Bruno "se posicionam como sócios" nos contratos do Gabriel. Isso é consistente com a página de contato, que os apresenta juntos para qualquer cliente.
- No JSON-LD, `telephone` e e-mail da organização são o telefone de Gabriel e `contato@sinteticasolutions.com.br`; o e-mail institucional não é exibido na tela.

## Observações para a estratégia
1. **Prova humana inexistente:** o site tem cases e números, mas nenhuma cara, voz ou trajetória; para um serviço de "visão de dono" e "presença física no cliente" (IOCUS), é o ponto mais frágil de confiança.
2. **Gargalo no contato:** todo CTA cai no WhatsApp pessoal de um dos dois diretores. Não há formulário geral, e-mail visível, agenda nem CRM de entrada; o único formulário (briefing de site) cai em e-mails pessoais. Sem registro, não há como medir origem, conversão nem tempo de resposta (o que o próprio site vende para os clientes).
3. **Papéis claros e úteis:** "Técnico" (Gabriel) e "Comercial" (Bruno) já organizam o roteamento; o site poderia usar isso (Zombee e Sistemas → Gabriel, propostas de site → Bruno já é o que acontece).
4. **Equipe real maior que a exibida:** Guilherme (front) e Anderson (backend/pagamentos) são o motor das entregas que o site chama de "equipe de hyper performers"; não há como o visitante saber disso.
