// Tipos do conteúdo do Guia. Cada assunto vive em um arquivo de dados de `conteudo/`; a tela só lê estes formatos.

export interface Passo {
  titulo: string;
  texto: string;
}

/** Uma tela do menu (`NAV_ITEMS`), explicada. `id` é o id do item do menu; o teste exige uma explicação por item. */
export interface TelaDoGuia {
  id: string;
  /** Uma frase: o que a tela é. */
  resumo: string;
  serve: string;
  mostra: string[];
  faz: string[];
  atalhos?: string[];
  /** Tour: o que olhar, em ordem, quando a pessoa abre a tela. */
  passos: Passo[];
  /** De onde vem o que está escrito (arquivo do repositório). */
  fonte: string;
}

export interface Item {
  titulo: string;
  texto: string;
}

export type GrupoDoTopico = 'visualizacoes' | 'plataforma';

/** Um assunto do Guia que não é uma tela do menu: uma visualização criativa ou uma parte da plataforma. */
export interface TopicoDoGuia {
  id: string;
  grupo: GrupoDoTopico;
  titulo: string;
  resumo: string;
  /** Tela onde se vê (quando houver). */
  href?: string;
  /** "Como se lê" (visualizações) ou "como funciona" (plataforma). */
  itens: Item[];
  passos?: Passo[];
  fonte: string;
}

export interface Novidade {
  /** AAAA-MM-DD. */
  data: string;
  titulo: string;
  texto: string;
  href?: string;
}

export type EstadoDaPendencia = 'em-andamento' | 'nao-conferido' | 'depende-do-gabriel' | 'a-fazer';

export interface ItemEmConstrucao {
  titulo: string;
  estado: EstadoDaPendencia;
  texto: string;
  fonte: string;
}

export interface AtalhoDoGuia {
  teclas: string;
  faz: string;
  onde: string;
}
