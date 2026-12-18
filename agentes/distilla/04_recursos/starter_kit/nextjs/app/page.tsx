import { Hero } from '@/components/sections/Hero';
import { Proof } from '@/components/sections/Proof';
import { Services } from '@/components/sections/Services';
import { Process } from '@/components/sections/Process';
import { Faq } from '@/components/sections/Faq';
import { Contact } from '@/components/sections/Contact';

// Página estática (SSG): todo o conteúdo está no HTML. Ordem de seções: ver guia 28, passo 1.
export default function Home() {
  return (
    <main id="main-content" tabIndex={-1}>
      <Hero />
      <Proof />
      <Services />
      <Process />
      <Faq />
      <Contact />
    </main>
  );
}
