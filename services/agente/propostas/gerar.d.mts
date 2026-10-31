// Tipos do gerador (gerar.mjs) para o TypeScript do agente. `dados` segue o formato de modelos.mjs.
export declare function gerarDocx(tipo: "proposta" | "contrato", dados?: Record<string, unknown>): Promise<Buffer>;
