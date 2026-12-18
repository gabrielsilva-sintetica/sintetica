# Ritmo e escaneabilidade — texto que se lê rápido

> Sobe para: [03-titulos-e-ganchos/README.md](README.md) · Pasta: [03_conhecimento/copy/README.md](../README.md)
> Conceitos: [54 Texto escaneável](../../design/conceitos/54-texto-escaneavel.md) · [52 Erros](../../design/conceitos/52-mensagens-de-erro-e-sistema.md)
> Fontes: T4D passos 3, 4, 6; LC p13–17, p28–29; doc 24 Y01–Y03; doc 26 C06; doc 31 R04. Ver [FONTES.md](../FONTES.md).
> Ferramenta: [`03_conhecimento/copy/ferramentas/revisar-copy.mjs`](../ferramentas/README.md) (frases longas, enchimento, nível de leitura).

## Sumário
1. A regra: valor por minuto
2. Ritmo: alternar devagar e rápido
3. Economia de palavras (lista de cortes)
4. Bullets e listas
5. Formato na tela
6. Texto longo bem feito
7. Ler em voz alta
8. Exercícios

## 1. Valor por minuto [LIDO 2026-10-27: T4D passo 3]
- Atenção curta (a fonte chama de "cérebro de TikTok"): vale mais um texto curto, denso e útil do que um longo "cheio
  de valor" que ninguém termina.
- Simplificar não é escrever para leigos: ajuda quem lê mal e acelera quem lê bem. Vale para público técnico e B2B.
  [LIDO 2026-10-27: T4D passo 6] Converge com doc 24 Y02 (leem ~20% do texto).

## 2. Ritmo [LIDO 2026-10-27: T4D passo 3]
- Só frases curtas = telegrama; só longas = livro. Alterne: **devagar** (frase mais longa) para explicar o que importa;
  **rápido** (curtas) para empolgar e recapitular ("Comece leve. Suba aos poucos. Registre.").
- **Transições** ligam velocidades ("Agora que você sabe o básico, vamos ao que muda o jogo").
- Olhe o texto "de longe": as linhas devem ter comprimentos variados; uma linha curta isolada funciona como freio
  ("Vamos ser francos.") — o leitor que escaneia para nela. [LIDO 2026-10-27: T4D passo 7]

## 3. Economia de palavras [LIDO 2026-10-27: T4D passos 4 e 6; doc 24 Y01]
| Corte | Exemplo | Troca |
|---|---|---|
| intensificadores | "muito importante", "realmente rápido" | "importante", "em 2 minutos" |
| enchimento de UI | "simplesmente", "facilmente", "rapidamente" | (corte) |
| abertura vazia | "Espero que esteja bem", "Neste e-mail vou…" | comece pelo ponto |
| repetição | título e corpo dizendo o mesmo | junte |
| redundância | "SMMA agency", "planejamento prévio" | uma palavra |
| aproximações vagas | "quase 200 seguidores" | "190 seguidores" ou "menos de 200" |
| "travessão de IA" em excesso | frases cheias de — | ponto final |
Teste: "dá para dizer isto em 7 palavras?" — lição principal de um e-mail cabe numa frase "tuitável". [LIDO 2026-10-27: T4D passo 4]

## 4. Bullets e listas [LIDO 2026-10-27: T4D passos 3, 8; LC p53]
- Bullets são o jeito mais denso de entregar valor: curtos, paralelos, cada um com uma ideia.
- Bullet longo demais anula o motivo de ser bullet. [LIDO 2026-10-27: T4D passo 4]
- Em venda: recurso + benefício (02/anatomia-da-landing §6); em ajuda: passos numerados.

## 5. Formato na tela [LIDO 2026-10-27: T4D passos 4 e 6; doc 24 Y03; doc 31 R04]
- Parágrafos de 1–3 linhas no celular; espaço entre blocos.
- **Nunca centralizar texto longo e pequeno**; centralizar só títulos curtos. (A crítica do T4D passos 4 e 6 é sobre
  páginas mostradas em vídeo [SEM VISUAL 2026-10-28: não confirmado nos quadros]; a regra se sustenta na legibilidade de texto alinhado à esquerda, conceito 54.)
- Negrito ≤ 30% e só no que decide; emoji com parcimônia (e nunca no lugar de palavra; leitor de tela lê o nome).
- Títulos de seção dizem o benefício; resposta primeiro (pirâmide invertida).

## 6. Texto longo bem feito [LIDO 2026-10-27: doc 24 Y03; doc 26 C06; LC p28–29]
- Longo quando o assunto é complexo, envolve dinheiro/regra, ou serve a busca. Antes de formatar, edite.
- Resumo no topo e por seção; sumário com âncoras; `details` para a segunda camada; tópicos + parágrafo.
- No texto narrativo (crônica), o que prende é o **detalhe do detalhe** — frases concretas, não abstrações.

## 7. Ler em voz alta [LIDO 2026-10-27: doc 24 Y01; T4D passo 4]
- Leia em voz alta: onde tropeça, há enchimento ou frase torta. Se você não diria assim a um amigo, reescreva.
- Durma sobre o texto e releia no dia seguinte (07/processo-de-escrita).

## 8. Exercícios
1. Marque o ritmo (C/M/L) de um e-mail de 300 palavras; reequilibre e corte 25% sem perder ideia.
2. Rode `node 03_conhecimento/copy/ferramentas/revisar-copy.mjs` num texto seu; corrija tudo o que for marcado e rode de novo.
3. Transforme um parágrafo de 8 linhas em: 1 frase-resposta + 4 bullets + 1 frase de transição.
