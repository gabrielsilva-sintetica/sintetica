# Chat "IOCUS Eventos · Parâmetros" (onda 1, porta 3112)
Leia antes `/home/sintetica/build/iocus-admin/eventos2/briefs/_comum.md` e siga tudo.

## 1. Papel
Você cria **Parâmetros** (`/parties/parametros`): toda a configuração de eventos numa página só.

## 2. Seções (navegação lateral ou abas, com `?secao=` na URL)
1. **Salões**: o cadastro e a configuração que estavam em `/parties/halls` na visão Lista (criar, editar, ativar/desativar, excluir, capacidade, montagem, limpeza, posição na planta, tudo o que houver). Mova o componente da lista de `parties/halls/page.tsx` para `admin/src/components/parties/parametros/saloes/` e deixe `halls/page.tsx` renderizando só a planta (ele vira redirecionamento na Integração).
2. **Adicionais** (tudo de `/parties/addons`).
3. **Preços** (tudo de `/parties/pricing`, permissão `parties.pricing`: versões, publicar, prévia).
4. **Horários e regras** (tudo de `/parties/schedule`).
5. **Cardápio** e suas configurações (tudo de `/parties/menu`, inclusive grupos, itens e a correção do "Novo grupo" de hoje).
- Um cabeçalho com resumo útil (quantos salões ativos, adicionais, versão de preço publicada, horários) e busca entre as seções. Mantenha cada seção com o mesmo comportamento de hoje; o ganho é organização e acabamento, não lógica nova.
- Ao final, troque `addons/page.tsx`, `pricing/page.tsx`, `schedule/page.tsx` e `menu/page.tsx` por redirecionamentos para a seção certa (preservando a query).

## 3. Fronteira
Seus arquivos: `admin/src/app/(dashboard)/parties/parametros/**` (novo), `parties/addons/**`, `parties/pricing/**`, `parties/schedule/**`, `parties/menu/**`, `parties/halls/page.tsx` (só para tirar a lista de lá), `admin/src/components/parties/parametros/**` (novo) e os componentes que essas páginas já usam, se precisar movê-los.

Slug: `parametros`.
