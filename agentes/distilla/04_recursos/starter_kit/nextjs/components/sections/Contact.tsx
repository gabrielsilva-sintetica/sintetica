import { ContactForm } from '@/components/ui/ContactForm';
import { Reveal } from '@/components/ui/Reveal';
import { site } from '@/lib/site';

/* ---- DADOS ---- */
const contact = {
  title: 'Vamos conversar',
  intro: 'Conte rapidamente o que você precisa. Respondemos por e-mail.',
};

export function Contact() {
  return (
    <section id="contato" className="section section--accent" aria-labelledby="contato-title">
      <div className="container switcher">
        <Reveal className="stack">
          <h2 id="contato-title">{contact.title}</h2>
          <p className="lead">{contact.intro}</p>
          <p>
            Prefere e-mail? <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>
          </p>
        </Reveal>
        <Reveal delay={1}>
          <ContactForm />
          <noscript>
            <p>
              O formulário precisa de JavaScript. Escreva para <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>.
            </p>
          </noscript>
        </Reveal>
      </div>
    </section>
  );
}
