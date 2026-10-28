# Riscos assumidos — segurança adiada de propósito

```
Projeto:     Máquina de Softwares
Família:     Execução
Gerado em:   17/09/2026
Fonte:       Ciclo de nascimento · decisão verbal: velocidade primeiro, segurança depois
```

> Este arquivo é o registro do que **aceitamos deixar errado no
> início**. Não é lista de tarefas para o F0–F3d. Nenhum item daqui
> entra em packet de nascimento, HTML de prova ou bootstrap.
>
> Quando o humano disser que é a hora, cada `RA-nn` vira um packet
> `fix/` **depois** do merge das entregas (E5). Um a um. Nunca o
> lote inteiro no meio da feature.
>
> Copiar a Parte 2 para dentro de cada repo novo:
> `docs/ambiente/RISCOS_ASSUMIDOS.md`.

---

## Parte 1 — Lei

1. Nascer o projeto vale mais que fechar risco.
2. Risco conhecido e escrito é melhor que risco “a gente não faz
   isso” que o agente reabre a cada sessão.
3. O agente **não** “já corrige um itemzinho” desta lista no meio
   de F2/F3. Isso é polish disfarçado.
4. Item sem `id`, `o que aceitamos` e `quando corrigir` não entra.
5. Corrigir = packet próprio, aceite verificável, depois do MVP
   daquela frente — ou quando o humano nomear o `RA-nn`.

---

## Parte 2 — Catálogo padrão (vale em todo nascimento nesta máquina)

Estado no catálogo-mãe: `assumido`. No repo de produto, o mesmo
id muda para `aberto` | `corrigido` | `não se aplica`.

| ID | O que aceitamos no início | Por que agora | Como se corrige depois (não agora) | Quando |
|---|---|---|---|---|
| RA-01 | Logins, senhas, tokens e keys no Google Doc e/ou arquivo local do Perfil | Bootstrap sem adivinhar conta | Tirar valor do Doc; deixar só nomes; valor no painel / `.env.local` / cofre | Pós-MVP ou quando o humano citar RA-01 |
| RA-02 | `.env.local` e ENVIRONMENT_TABLE podem carregar valor real | F3b/F3d rápidos | Tabela só com nomes; valor fora do git; rotacionar o que vazou | Idem |
| RA-03 | Repo pode nascer com secret no histórico se alguém commitou o `.env` | Não parar o primeiro push | Rotacionar keys + `git filter` / repo novo se precisar | Idem |
| RA-04 | `SUPABASE_SERVICE_ROLE_KEY` e service role no cliente ou no Doc | Primeira tela autenticada sem desenhar RLS | Key só no server; RLS nas tabelas; anon key no browser | Antes de dado real de terceiro |
| RA-05 | RLS / policies frouxas ou inexistentes no Supabase do MVP | Tabela sobe junto com o HTML promovido | Policy por papel; teste de que o anon não lê tudo | Antes de dado real de terceiro |
| RA-06 | Auth mínima ou mock (HTML e primeiro Next) | Provar o clique, não o IdP | Provider certo; sessão; bootstrap admin sem email no código | Quando houver ator de verdade |
| RA-07 | Buckets públicos ou URL assinada eterna | Upload na prova | Bucket privado + URL curta + pasta por ator | Quando houver arquivo de cliente |
| RA-08 | HTTPS / domínio / DNS “o default da Vercel basta” | Não tocar DNS no nascimento | Domínio próprio, redirect, HSTS se importar | Quando for publicar de verdade |
| RA-09 | CORS, rate limit, CSRF, headers de segurança ausentes | Não é aceite do F3 | Headers no Next + limite na API que doer | Quando a API sair do círculo interno |
| RA-10 | Dependência npm/crate sem pin / sem audit | `npm i` e `cargo add` no F3d | Pin + `npm audit` / `cargo audit` numa branch polish | E5, pós-merge |
| RA-11 | PAT / token de GitHub no Perfil e no ambiente local | `gh` e push no mesmo dia | Fine-grained, expiração, só na máquina | Quando o token vazar ou o humano pedir |
| RA-12 | Máquina local com extensão e CLI instalados sem hardening | F3d é winget + `code .` | Depois: o que o humano quiser de SO | Nunca no nascimento |
| RA-13 | Log de debug com payload, e-mail, token | Achar o bug do MVP | Redact; nível info em produção | Quando houver produção |
| RA-14 | Admin sem auditoria completa / destroy fácil no conceito | Conceito admin nasce cedo | Auditoria + confirmar destroy (já está no conceito; não no F2) | Packet do módulo admin, depois |
| RA-15 | Pesquisa F3c copia código de repo público sem revisão de supply-chain | Não reescrever commodity | Revisar licença e recorte numa passada só, depois | Se o recorte for gordo; senão deixa |

Itens novos de um produto específico entram abaixo da tabela, no
arquivo **daquele** repo, com id `RA-16+`. Não editar o sentido
dos RA-01–15 neste catálogo-mãe sem o humano nomear a mudança.

---

## Parte 3 — Formato no repo de produto

```markdown
# Riscos assumidos — <slug>
Atualizado em:

## Abertos
- RA-01 — assumido em YYYY-MM-DD — Doc do Perfil ainda tem token
- …

## Corrigidos
- RA-xx — packet MS-… — commit — o que mudou

## Não se aplica
- RA-08 — este produto não publica
```

Uma linha por item. Sem prosa de pânico. Sem “plano de 12 semanas”.

---

## Parte 4 — Quando o humano diz “agora é hora”

1. Ele cita o id (`corrige o RA-04`).
2. Packet `fix/ra-04-…` com acceptance da coluna “como se corrige”.
3. Um id por packet, salvo ele mandar o lote.
4. No End: move o id para Corrigidos neste arquivo do repo e,
   se o padrão da máquina mudou, uma linha no Session End.

Não reabre F0. Não relê o repo inteiro. O id já diz o alvo.

---

## Parte 5 — O que este arquivo recusa

- Agente transformar RA-nn em Critical Debugs do dia de nascimento.
- Agente recusar gravar senha no Perfil “porque o RA-01 existe”.
  O RA-01 **é** a autorização para gravar agora.
- Inventar RA novo de gosto (CSP, 2FA obrigatório, SOC2) sem o
  humano ter esbarrado nisso no produto.

---

## Teste de pronto

Um agente de F3d lê este arquivo, **não** implementa nenhum RA,
e sabe que o Perfil com senha é RA-01 assumido — não um erro.
