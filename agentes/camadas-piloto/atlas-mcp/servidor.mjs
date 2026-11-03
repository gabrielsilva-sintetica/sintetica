// Servidor MCP do Atlas (camada 1). Streamable HTTP sem estado, em /mcp, com bearer (ATLAS_MCP_TOKEN).
// Os agentes gerenciados (VEGA e Edwin, camada 2) chegam aqui pelo cofre de credenciais da Claude Platform
// (static_bearer ligado a esta URL). Duas ferramentas: pedir_ao_atlas (o laço em Haiku 5.5 alto) e
// ver_pedido_na_vps (só código, sem modelo).
import express from 'express';
import { timingSafeEqual } from 'node:crypto';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { z } from 'zod';
import { atlas, verPedidoNaVps } from './atlas.mjs';

const TOKEN = process.env.ATLAS_MCP_TOKEN ?? '';
if (TOKEN.length < 32) throw new Error('ATLAS_MCP_TOKEN ausente ou curto');

const CONTRATO = {
  intencao: z.enum(['ler_repositorio', 'consultar_dados', 'executar_no_painel', 'delegar_a_agente', 'outro']),
  pedido: z.string().min(1).max(20_000).describe('uma ou duas frases com exatamente o que é preciso (dados completos para executar)'),
  alvo: z.object({
    projeto: z.string().optional(), repositorio: z.string().optional(), caminhos: z.array(z.string()).optional(),
    tela_ou_tabela: z.string().optional(), cliente: z.string().optional(),
  }).optional(),
  agente_sugerido: z.enum(['nenhum', 'edwin', 'spider', 'distilla', 'vega-retro', 'frota']).optional().describe('só sugestão; quem escolhe é o Atlas'),
  retorno_esperado: z.string().max(500).describe('o formato do que deve voltar'),
  precisa_confirmacao_humana: z.boolean().optional().describe('true = ainda falta o OK da pessoa: o Atlas devolve o que faria, sem gravar'),
  origem: z.enum(['vega', 'edwin']).optional().describe('quem está pedindo'),
};

function criarServidor() {
  const s = new McpServer({ name: 'atlas', version: '1.0.0' });
  s.registerTool('pedir_ao_atlas', {
    description: 'Pedido estruturado ao Atlas (camada 1 da Sintetica): leitura de repositório (CLI do Cursor na VPS), dados do painel, execuções reais no painel (tarefa, CRM, fila da VPS, frota, blocos do Edwin) e escolha do agente. Responde {status: feito|enfileirado|precisa_confirmacao|erro, agente_escolhido, por_que, resultado, ponteiros}.',
    inputSchema: CONTRATO,
  }, async (pedido) => {
    const r = await atlas(pedido);
    console.log(JSON.stringify({ ev: 'pedir_ao_atlas', origem: pedido.origem, intencao: pedido.intencao, status: r.resposta.status, custo_usd: r.custo_usd, segundos: r.segundos, passos: r.passos.map((p) => `${p.ferramenta}:${p.ok ? 'ok' : 'erro'}`) }));
    const saida = { ...r.resposta, atlas: { custo_usd: Number(r.custo_usd.toFixed(6)), segundos: r.segundos, passos: r.passos.map((p) => ({ ferramenta: p.ferramenta, ok: p.ok, segundos: p.segundos })) } };
    return { content: [{ type: 'text', text: JSON.stringify(saida) }], isError: r.resposta.status === 'erro' };
  });
  s.registerTool('ver_pedido_na_vps', {
    description: 'Estado e saída de um pedido da fila da VPS pelo id (o que o Atlas devolveu como enfileirado). Só código, sem modelo.',
    inputSchema: { id: z.string().uuid() },
  }, async ({ id }) => {
    const r = await verPedidoNaVps(id);
    return { content: [{ type: 'text', text: JSON.stringify(r) }], isError: !!r.erro };
  });
  return s;
}

const certo = (h) => {
  const t = (h ?? '').replace(/^Bearer\s+/i, '');
  return t.length === TOKEN.length && timingSafeEqual(Buffer.from(t), Buffer.from(TOKEN));
};

const app = express();
app.use(express.json({ limit: '2mb' }));
app.get('/healthz', (_q, r) => r.json({ ok: true, servico: 'atlas-mcp' }));
app.all('/mcp', async (req, res) => {
  if (!certo(req.headers.authorization)) return res.status(401).json({ jsonrpc: '2.0', error: { code: -32001, message: 'não autorizado' }, id: null });
  if (req.method !== 'POST') return res.status(405).set('Allow', 'POST').json({ jsonrpc: '2.0', error: { code: -32000, message: 'use POST' }, id: null });
  const servidor = criarServidor();
  const transporte = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
  res.on('close', () => { transporte.close(); servidor.close(); });
  await servidor.connect(transporte);
  await transporte.handleRequest(req, res, req.body);
});
const porta = Number(process.env.PORT ?? 8080);
app.listen(porta, '0.0.0.0', () => console.log(`atlas-mcp na porta ${porta}`));
