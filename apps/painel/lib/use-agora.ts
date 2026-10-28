'use client';

import { useEffect, useState } from 'react';

/**
 * Hora atual só no navegador. No servidor e na primeira renderização devolve `null`: texto que depende do relógio
 * (duração, "há 5 min") não pode sair no HTML do servidor, senão não bate com o do cliente e a hidratação quebra
 * (erro #418 do React). Com `intervaloMs`, atualiza nesse ritmo enquanto `ativo` for verdadeiro.
 */
export function useAgora(intervaloMs?: number, ativo = true): number | null {
  const [agora, setAgora] = useState<number | null>(null);
  useEffect(() => {
    setAgora(Date.now());
    if (!intervaloMs || !ativo) return;
    const t = setInterval(() => setAgora(Date.now()), intervaloMs);
    return () => clearInterval(t);
  }, [intervaloMs, ativo]);
  return agora;
}
