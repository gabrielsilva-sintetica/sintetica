# design/ — a malha que liga design gráfico ao código deste repositório

> Criado em 2026-10-24 (rodada 7, doc 34). Fontes de base: duas apostilas lidas por inteiro nos capítulos úteis
> ([fontes.md](fontes.md)). Cada conceito aponta para os tópicos, docs, repositórios clonados, ferramentas, toolkits e
> sites observados que o realizam ou o violam. O mapa e o índice reverso são **gerados** por
> `node ferramentas/gerar-mapa-de-design.mjs` a partir do cabeçalho YAML de cada conceito.

## Para que serve
> Este é o **índice de conceitos** do [MANIFESTO.md](../MANIFESTO.md) (Pilar 1). Hoje cobre a família **design gráfico**;
> as famílias layout de página, UX, qualidade e performance, branding, copywriting e conversão estão por criar
> (tarefa nº 1 do manifesto). Ao criar, use o mesmo formato e o campo `familia` no YAML.


Um agente (ou uma pessoa) chega aqui por dois caminhos:

1. **Pelo conceito** — "a página está sem hierarquia": abra [conceitos/14-hierarquia.md](conceitos/14-hierarquia.md) e
   siga até o CSS, os componentes, a medição e o treino.
2. **Pelo artefato** — "vou usar o carrossel do Embla" ou "estou no tópico 07": abra [indice-reverso.md](indice-reverso.md)
   e veja quais conceitos aquele artefato serve e o que ele exige de design.

Nada aqui é resumo solto de livro. Cada conceito responde: **o que é**, **como vira HTML/CSS**, **qual token e qual
componente o carregam**, **onde está no repositório**, **como medir**, **como treinar** e **onde aplicar num projeto**.

## Os 17 conceitos

| # | Conceito | Família | Pergunta que ele responde |
|---|---|---|---|
| 01 | [Elementos de forma: ponto, linha, plano](conceitos/01-elementos-de-forma.md) | elemento | de que a tela é feita? |
| 02 | [Cor](conceitos/02-cor.md) | elemento | que cor, com que papel, em que espaço de cor? |
| 03 | [Espaço negativo e figura/fundo](conceitos/03-espaco-negativo.md) | elemento | o que respira e o que se destaca? |
| 04 | [Textura e padrão](conceitos/04-textura-e-padrao.md) | elemento | que superfície dá clima sem pesar? |
| 05 | [Tipografia](conceitos/05-tipografia.md) | elemento | que voz o texto tem e como ele se lê? |
| 06 | [Alinhamento](conceitos/06-alinhamento.md) | composição | o que se relaciona com o quê? |
| 07 | [Contraste](conceitos/07-contraste.md) | composição | o que é diferente precisa parecer diferente |
| 08 | [Ênfase e ponto focal](conceitos/08-enfase-e-ponto-focal.md) | composição | onde o olho entra? |
| 09 | [Movimento](conceitos/09-movimento.md) | composição | para onde o olho (e a tela) vai? |
| 10 | [Escala e proporção](conceitos/10-escala-e-proporcao.md) | composição | quanto maior, e por quê? |
| 11 | [Gestalt](conceitos/11-gestalt.md) | percepção | o que o cérebro agrupa sozinho? |
| 12 | [Ritmo e repetição](conceitos/12-ritmo-e-repeticao.md) | composição | o que se repete vira sistema |
| 13 | [Equilíbrio, simetria e assimetria](conceitos/13-equilibrio.md) | composição | estável ou tenso, de propósito? |
| 14 | [Hierarquia](conceitos/14-hierarquia.md) | composição | o que se lê primeiro, segundo, terceiro? |
| 15 | [Grid e sistemas de organização](conceitos/15-grid-e-sistemas.md) | organização | qual estrutura sustenta a página? |
| 16 | [Processo de design e brief](conceitos/16-processo-e-brief.md) | processo | qual problema, para quem, com que critério? |
| 17 | [História e direção estética](conceitos/17-historia-e-direcao-estetica.md) | repertório | de onde vem este visual e o que ele comunica? |

## Como os arquivos se ligam

```
conceito (design/conceitos/NN-*.md, cabeçalho YAML)
  ├── fontes ........ apostilas (fontes.md) → capítulo/seção
  ├── topicos ....... topicos/NN-*.md  (guias de implementação)
  ├── docs .......... NN_*.md na raiz  (estudos de rodada: sites, repos, vídeos)
  ├── repos ......... repos_ref/<nome> (clone local) ou vm:<dono/nome> (estudado na VM, doc 33)
  ├── ferramentas ... ferramentas/<script>
  ├── toolkits ...... toolkits/<pasta>
  └── conceitos ..... outros conceitos (vizinhos)
        ↓ node ferramentas/gerar-mapa-de-design.mjs
  mapa.md (conceito × artefato) · indice-reverso.md (artefato → conceitos) · grafo.json (para agentes)
  + bloco "Conceitos de design" no fim de cada topicos/NN-*.md (entre marcadores, regravável)
```

- [trilha-de-treino.md](trilha-de-treino.md): exercícios em ordem, do olhar ao código, cada um ligado a um conceito.
- [glossario.md](glossario.md): termos de design gráfico em PT-BR ↔ EN ↔ CSS.
- [fontes.md](fontes.md): as duas apostilas, licença, o que foi lido, capítulo → conceito, o que ficou de fora.

## Regras para quem acrescenta

1. Conceito novo só se não couber em nenhum dos 17. Prefira acrescentar ligação no cabeçalho do conceito existente.
2. Toda ligação nova vai no **cabeçalho YAML** (é ele que o script lê); o texto do conceito explica o porquê.
3. Rode `node ferramentas/gerar-mapa-de-design.mjs --conferir` antes de commitar: ele falha se um caminho ligado não
   existir ou se um tópico ficar sem conceito.
4. Marcas de evidência como no resto do repositório: [LIDO], [MEDIDO], [OBSERVADO], [INFERÊNCIA], [NÃO CONFIRMADO].
5. Direitos: palavras próprias. Das apostilas, no máximo uma citação curta por fonte em todo o repositório (hoje: nenhuma).
