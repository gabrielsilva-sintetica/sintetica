# Integração de Ativos Visuais — Painel A2A Sintetica

Este documento orienta os agentes das branches de interface (`A5_feat-painel-ui-base`, `B1_feat-painel-chat-ui`, `B2`, `B3`) sobre como consumir e integrar os ativos estáticos e dinâmicos compilados pela branch `A6`.

## 1. Localização dos Arquivos
Todos os arquivos finais de produção estão em:
```
apps/painel/public/painel/
├── login/          # Vídeos e posters da tela de autenticação (desktop 16:9 e mobile 9:16)
├── agent/          # Núcleo interativo do agente com transparência (idle, thinking, dispatching)
├── textures/       # Grão, ruído, grades SVG e gradientes de luz
├── icons/          # Ícones SVG geométricos de agentes, estados e rotas (viewBox 0 0 24 24)
├── illustrations/  # Ilustrações de estados vazios (viewBox 0 0 200 200)
└── brand/          # Favicons, apple-touch-icon e og-image oficial
```

## 2. Como usar cada peça no Next.js

### 2.1 Cena de Entrada (Login)
```tsx
<div className="relative w-full h-full overflow-hidden bg-black">
  <picture className="absolute inset-0 z-0">
    <source media="(max-width: 768px)" srcSet="/painel/login/login-lattice-mobile-poster.webp" type="image/webp" />
    <img src="/painel/login/login-lattice-poster.webp" alt="" className="w-full h-full object-cover" />
  </picture>
  <video
    autoPlay
    loop
    muted
    playsInline
    poster="/painel/login/login-lattice-poster.webp"
    className="absolute inset-0 w-full h-full object-cover z-0 hidden md:block"
  >
    <source src="/painel/login/login-lattice-loop.webm" type="video/webm" />
    <source src="/painel/login/login-lattice-loop.mp4" type="video/mp4" />
  </video>
  {/* Mobile Video */}
  <video
    autoPlay
    loop
    muted
    playsInline
    poster="/painel/login/login-lattice-mobile-poster.webp"
    className="absolute inset-0 w-full h-full object-cover z-0 block md:hidden"
  >
    <source src="/painel/login/login-lattice-loop-mobile.webm" type="video/webm" />
    <source src="/painel/login/login-lattice-loop-mobile.mp4" type="video/mp4" />
  </video>
</div>
```

### 2.2 Núcleo do Agente (Chat / Topbar)
Para exibir os 3 estados do agente (`idle`, `thinking`, `dispatching`):
```tsx
type AgentState = 'idle' | 'thinking' | 'dispatching';

export function AgentCoreDisplay({ state }: { state: AgentState }) {
  return (
    <div className="relative w-24 h-24 flex items-center justify-center">
      <video
        key={state}
        autoPlay
        loop
        muted
        playsInline
        className="w-full h-full object-contain pointer-events-none"
      >
        <source src={`/painel/agent/agent-core-${state}.webm`} type="video/webm" />
      </video>
    </div>
  );
}
```

### 2.3 Ícones SVG
Todos os ícones são baseados em traço (`stroke="currentColor"`, traço 1.5) e herdando a cor do CSS (`text-zinc-400`, `text-purple-400`, etc.):
```tsx
// Exemplo de importação direta ou uso via <img> / <svg>
<img src="/painel/icons/grok-bot.svg" className="w-6 h-6 text-purple-400" alt="Grok Bot" />
```

## 3. Repositório dos Originais 4K
Os arquivos renderizados em resolução 4K ou sequências brutas estão arquivados em:
- Local: `C:\dev\_painel_assets_originais\`
- Destino final de nuvem: Google Drive da Sintetica (pasta `Painel A2A / Ativos 4K`).