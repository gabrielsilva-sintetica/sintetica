# Checklist de revisão — copy e conversão (com limiares)

> Sobe para: [07-checklists-e-revisao/README.md](README.md) · Pasta: [03_conhecimento/copy/README.md](../README.md)
> Conceitos: 49–61 (cada bloco cita o seu). Fontes: as dos conceitos + LC p44–45 (revisão, início forte e fraco) + T4D
> passos 4 e 6 (erros recorrentes em revisões). Ver [FONTES.md](../FONTES.md).
> Automático: `node 03_conhecimento/copy/ferramentas/revisar-copy.mjs <arquivo>` cobre os itens marcados com ⚙.

## Como usar
Passe na ordem. Item que falha = reescreva antes do próximo bloco. Limiares marcados [INFERÊNCIA 2026-10-27] são desta base.

## A. Antes de escrever (brief)
- [ ] Público e temperatura definidos (frio, morno, quente). — 55
- [ ] Uma ação principal escolhida. — 56
- [ ] Mapa de objeções com ≥ 5 objeções reais e as 3 principais marcadas. — 53
- [ ] Ficha da oferta preenchida (quadro, furadeira, decorados, garantia, preço). — 58
- [ ] Provas listadas com fonte e data. — 57

## B. Começo — 49, 60
- [ ] `h1` diz o trabalho em ≤ 12 palavras; sem visão vaga.
- [ ] Sobrancelha chama um público real (ou não existe); deck tira um medo concreto.
- [ ] Teste dos 5 segundos: ≥ 4 de 5 acertam o que é.
- [ ] ⚙ Primeira frase de e-mail/bloco ≤ 14 palavras; assunto ≤ 40 caracteres.
- [ ] Início não é técnico, imperativo, pretensioso nem promessa solta (LC p44).
- [ ] Gancho de canal é resolvido na 1ª tela do destino; mesma frase e imagem.
- [ ] `h1`, title, meta, JSON-LD e `llms.txt` com a mesma frase.

## C. Especificidade — 50
- [ ] ⚙ Zero adjetivos de valor sem número nas frases de valor ("rápido", "fácil", "melhor", "completo").
- [ ] Todo número com base e data; nenhuma precisão falsa.
- [ ] Datas no lugar de prazos quando o sistema sabe.
- [ ] Benefício abstrato tem cena concreta.

## D. Argumento — 55, 53
- [ ] Estrutura nomeada (PPAS, CJN, HSO, premissas) e cada seção com a pergunta que responde.
- [ ] "O que ganho" na 1ª dobra; agitação ≤ 1 bloco curto.
- [ ] Prova antes do preço; garantia colada no preço e na ação.
- [ ] Uma ideia por peça.
- [ ] Coesão: cada parágrafo amarra com o anterior (LC p44).
- [ ] As 3 objeções principais respondidas antes do primeiro botão.

## E. Prova e honestidade — 57, 58
- [ ] Depoimentos com nome, contexto, resultado e fonte.
- [ ] Distribuição de notas (> 5 avaliações); negativas respondidas.
- [ ] ⚙ Nenhuma urgência/escassez sem fato ("só hoje", "últimas vagas") — cada ocorrência justificada.
- [ ] "De/por" e pilha de valor só com valores reais; "custa", nunca "custaria".
- [ ] Nenhum link ou botão esconde o destino.

## F. Leitura — 54
- [ ] ⚙ Frase média ≤ 20 palavras; nenhuma frase > 35 em título, lead e bullets.
- [ ] ⚙ Parágrafos ≤ 4 linhas no celular (~60 palavras).
- [ ] ⚙ Sem intensificadores e enchimento ("muito", "realmente", "simplesmente").
- [ ] Teste do esqueleto: títulos e negritos contam a página.
- [ ] Negrito ≤ 30%; nada de texto longo centralizado.
- [ ] ⚙ Nível de leitura adequado (Flesch PT ≥ 50 para público geral) [INFERÊNCIA 2026-10-27].
- [ ] Lido em voz alta, sem tropeço.

## G. Ação — 56, 51, 59
- [ ] Um primário por tela/peça; mesma ação ≤ 3 vezes na página.
- [ ] ⚙ Rótulo com verbo + objeto; nenhum "OK", "Enviar", "Clique aqui", "Saiba mais" sozinho.
- [ ] Linha de segurança ao lado do botão.
- [ ] Funciona sem JS.
- [ ] Campos: lead ≤ 3, checkout ≤ 8; dado pessoal com motivo.

## H. Sistema — 52
- [ ] Erros: o que aconteceu + como resolver; rubrica ≥ 11/13.
- [ ] ⚙ Sem culpa ("inválido", "incorreto", "ilegal"); sem "Ops"; sem exclamação em erro.
- [ ] Mensagens adaptativas nos campos complexos.

## I. Depois de publicar — 61
**Ficha de teste (preencha antes de rodar):**
```
Hipótese: Para [público], mudar [X] para [Y] aumenta [métrica] porque [motivo].
Métrica primária:            Secundárias:
Efeito mínimo (MDE):         Amostra por variação:        Duração (≥ 1 semana):
Divisão no servidor? (s/n)   Data de leitura:             SRM conferido? (p ≥ 0,01)
Resultado: ganhou / perdeu / inconclusivo     Decisão:     Registro (linha do par de treino):
```
- [ ] Com < 10 mil usuários/mês na página: decidir por pesquisa e antes × depois, não por A/B.

## Erros recorrentes nas revisões das fontes (para olhar primeiro) [LIDO 2026-10-27: T4D passos 4 e 6]
1. Lead longo e cheio de rodeio. 2. Ambiguidade no assunto ou no título. 3. Duas ideias numa peça. 4. Falar de si em
vez do ganho do leitor. 5. Agitar antes de prometer. 6. Linhas todas longas (ritmo). 7. "Muito/very" e redundâncias.
8. Lição antes da história. 9. Ação longa ou várias ações. 10. Tom que não é o do público ou da marca.
