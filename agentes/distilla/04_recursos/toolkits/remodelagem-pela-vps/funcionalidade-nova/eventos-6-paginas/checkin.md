# Chat "IOCUS Eventos · Check-in com busca por nome" (onda 1, porta 3113)
Leia antes `/home/sintetica/build/iocus-admin/eventos2/briefs/_comum.md` e siga tudo.

## 1. Papel
Você melhora o **Check-in do evento** (`/parties/checkin`), que vira a primeira página de Eventos, e acrescenta a **busca pelo nome do convidado**.

## 2. Tarefas
- Leia como o check-in de festa funciona hoje (QR Code, token, `checkinGuest`, `listGuests`, `PartyGuest`, categorias) e como o **PDV/check-in geral** faz a busca por nome (`admin/src/components/customer-checkin/`, `checkins/`, `pos/`). Faça a busca de festa **do mesmo jeito** (mesmo padrão de campo, resultados e confirmação), para a equipe não depender sempre de QR Code ou token.
- A busca procura o nome do convidado nas festas do dia (e, se a equipe escolher, de outra data), mostrando festa, horário, salão, categoria (atração, só buffet, bebê) e se já entrou; o check-in pelo resultado chama o mesmo endpoint de check-in que já existe. Se a API não tiver busca de convidado por nome, monte a busca no front com as chamadas que existem (reservas do dia + convidados de cada reserva), com cache e debounce, e registre "pedido ao backend" no MD.
- O QR Code e o token continuam como estão, lado a lado com a busca.
- Página de balcão: rápida, grande no tablet e no celular (é usada no Android), foco no campo de busca ao abrir, teclado e leitor de tela; contadores do dia (convidados esperados, já entraram) com os dados que já existem.

## 3. Fronteira
Seus arquivos: `admin/src/app/(dashboard)/parties/checkin/**` e `admin/src/components/parties/checkin/**` (novo ou existente); pode **reaproveitar** (importar) componentes do check-in geral sem editá-los.

Slug: `checkin`.
