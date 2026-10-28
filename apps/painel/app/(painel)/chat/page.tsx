'use client';

import dynamic from 'next/dynamic';
import { useEmDemonstracao } from '@/lib/use-demo';

// Chat real (API + agente) por padrão. A demonstração roteirizada é um módulo separado, carregado só quando a chave
// explícita (NEXT_PUBLIC_PAINEL_DEMO=1 ou ?demo=1 em desenvolvimento) está ligada.
const ChatReal = dynamic(() => import('@/features/chat/ChatReal'), { ssr: false });
const ChatDemo = dynamic(() => import('@/features/chat/demo/ChatDemo'), { ssr: false });

export default function ChatPage() {
  const demonstracao = useEmDemonstracao();
  return demonstracao ? <ChatDemo /> : <ChatReal />;
}
