# Chat "IOCUS Admin · Telas: __NOME__" (onda 2)

Leia antes `/home/sintetica/build/iocus-admin/briefs/_comum.md` e `admin/docs/DESIGN_REMODELAGEM.md` (o contrato da Fundação, já aplicado na sua branch) e `admin/public/brand/ELEMENTOS.md` (as peças do Ateliê, também na sua branch: use-as nos vazios, cabeçalhos e momentos de sucesso). Siga tudo, inclusive o adendo de alto nível e o registro de reversão.

## 1. Papel
Você remodela as telas do grupo **__NOME__**, usando os tokens, a casca e os componentes da Fundação.

## 2. Suas rotas e componentes
__ESCOPO__

## 3. Objetivo
Cada tela mais clara, bonita e rápida de usar no balcão: hierarquia (o que importa primeiro), cartões e tabelas no padrão do contrato, filtros e ações agrupados numa barra, estados vazio/carregando/erro com os componentes da base, elementos da marca onde fizer sentido, micro-animações do contrato. Pode reorganizar o layout da página, juntar ou separar seções, mover ações, desde que tudo continue lá.

## 4. Método por tela
1. Leia a página e os componentes dela; liste as funções (ações, campos, colunas, filtros, diálogos, estados, permissões).
2. Redesenhe; aplique.
3. Confira a lista: cada função ainda existe e funciona (mesma chamada de API, mesma validação). Se houver bancada (`/home/sintetica/build/iocus-admin/bancada/LEIA.md`), rode o roteiro nas suas rotas e olhe as capturas em 1440, 768 e 375.

## 5. Fronteira
Não edite `src/components/ui/*`, `src/components/layout/*`, `globals.css` nem telas fora do seu grupo. Precisa de um componente novo genérico? Crie dentro da pasta do seu grupo e anote no MD de entrega como "candidato à base". Arquivos de `src/lib` só ganham adições.

Slug do MD de entrega: `__SLUG__`.
