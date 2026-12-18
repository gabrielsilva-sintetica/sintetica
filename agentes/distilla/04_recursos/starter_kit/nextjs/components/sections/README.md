# 04_recursos/starter_kit/nextjs/components/sections — seções da landing

> Sobe para: [components/](../README.md). Ordem das seções: [tópico 28](../../../../../03_conhecimento/topicos/28-receita-nova-landing-page.md).

Cada arquivo começa por um bloco "DADOS": troque os textos ali, sem mexer no markup.

| Item | O que é | Quando ler ou usar |
|---|---|---|
| [Hero.tsx](Hero.tsx) | herói: título, subtítulo, CTA | primeira dobra |
| [Proof.tsx](Proof.tsx) | prova rápida (números, logos) — troque por dados reais e verificáveis | logo depois do herói |
| [Services.tsx](Services.tsx) | o que se oferece, em cartões | meio da página |
| [Process.tsx](Process.tsx) | como funciona, em passos | antes da objeção |
| [Faq.tsx](Faq.tsx) | perguntas em `<details>` nativo (sem JS, lido por buscadores) | objeções |
| [Contact.tsx](Contact.tsx) | seção de contato com o formulário | fechamento |
| [Footer.tsx](Footer.tsx) | rodapé | fim |

**Conexões:** estilos em `../../styles/sections.css`; formulário em `../ui/ContactForm.tsx`. Conceitos: hierarquia e
ênfase em `03_conhecimento/design/conceitos/` (08, 14); as famílias de copy e conversão (frente D) vão ligar a estas seções.
