const { chromium } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const BASE_URL = 'http://localhost:3033';
const CAPTURAS_DIR = path.join(__dirname, 'docs', 'diario', 'execucoes', 'capturas');

if (!fs.existsSync(CAPTURAS_DIR)) {
  fs.mkdirSync(CAPTURAS_DIR, { recursive: true });
}

async function runQA() {
  console.log('=== Iniciando Verificação de QA da Branch B1 (Chat UI) ===\n');

  const browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
  });

  const sessionToken = Buffer.from(
    JSON.stringify({
      userId: 'usr-operador-1',
      email: 'operador@sintetica.ai',
      role: 'operator',
      createdAt: Date.now(),
      expiresAt: Date.now() + 12 * 3600 * 1000,
    })
  ).toString('base64url');

  const report = {
    viewportsTested: [],
    tests: {},
    axeResults: {
      totalViolations: 0,
      seriousViolations: 0,
      criticalViolations: 0,
      details: [],
    },
    captures: [],
  };

  try {
    // 1. Teste Desktop (1440px)
    console.log('1. Testando Viewport Desktop (1440x900)...');
    const contextDesktop = await browser.newContext({
      viewport: { width: 1440, height: 900 },
    });
    await contextDesktop.addCookies([
      {
        name: 'sintetica_session',
        value: sessionToken,
        domain: 'localhost',
        path: '/',
      },
    ]);

    const page = await contextDesktop.newPage();
    await page.goto(`${BASE_URL}/chat`, { waitUntil: 'networkidle' });

    // Salva captura Desktop inicial
    const cap1440 = path.join(CAPTURAS_DIR, 'chat-1440.png');
    await page.screenshot({ path: cap1440, fullPage: false });
    report.captures.push('chat-1440.png');
    report.viewportsTested.push('Desktop 1440px');
    console.log('✓ Captura salva:', cap1440);

    // 2. Teste de Streaming e Roteamento (Cenário 1: Leitura + Despacho)
    console.log('\n2. Testando Cenário 1: Streaming, Linha do Tempo e Grafo de Roteamento...');
    await page.click('[data-testid="run-scenario-approve-btn"]');

    // Aguarda término do streaming
    await page.waitForFunction(
      () => {
        const stopBtn = document.querySelector('[data-testid="chat-composer-stop-btn"]');
        return !stopBtn;
      },
      { timeout: 15000 }
    );

    // Confere se as ferramentas apareceram na timeline
    const readTool = await page.$('[data-testid="tool-item-listar_projetos"]');
    const packetTool = await page.$('[data-testid="tool-item-rascunhar_packet"]');
    const confirmTool = await page.$('[data-testid="tool-item-despachar_packet"]');

    report.tests.toolTimeline = !!(readTool && packetTool && confirmTool);
    console.log(
      report.tests.toolTimeline
        ? '✓ Ferramentas (leitura, escrita interna, confirmação) registradas na timeline'
        : '✗ Falha na timeline de ferramentas'
    );

    // Confere se o grafo acendeu o Cursor Cloud
    const cursorNode = await page.$('[data-testid="routing-node-cursor"]');
    const cursorStyle = await cursorNode?.getAttribute('style');
    const isCursorGlow = cursorStyle && cursorStyle.includes('rgba(168, 85, 247');
    report.tests.routingGraph = !!isCursorGlow;
    console.log(
      report.tests.routingGraph
        ? '✓ Grafo de roteamento acendeu nó do Cursor Cloud'
        : '✗ Nó do Cursor Cloud não acendeu'
    );

    // Salva captura do Grafo Animado
    const capRouting = path.join(CAPTURAS_DIR, 'chat-routing-animated.png');
    await page.screenshot({ path: capRouting, fullPage: false });
    report.captures.push('chat-routing-animated.png');
    console.log('✓ Captura do roteamento salva:', capRouting);

    // 3. Teste de Confirmação Aprovada
    console.log('\n3. Testando Confirmação Aprovada (Aprovar Ação)...');
    const approveBtn = await page.waitForSelector('[data-testid="confirmation-approve-btn"]', {
      timeout: 5000,
    });
    await approveBtn.click();
    await page.waitForTimeout(600);

    // Verifica se badge mudou para Aprovado e turno retomou
    const approvedBadge = await page.waitForSelector('text=Aprovado', { timeout: 4000 });
    const resumeText = await page.waitForSelector('text=start_task', { timeout: 4000 });
    report.tests.approveConfirmation = !!(approvedBadge && resumeText);
    console.log(
      report.tests.approveConfirmation
        ? '✓ Ação aprovada com sucesso e turno retomado com start_task'
        : '✗ Falha ao aprovar confirmação'
    );

    // 4. Teste de Confirmação Recusada
    console.log('\n4. Testando Cenário 2: Confirmação Recusada...');
    await page.click('[data-testid="run-scenario-reject-btn"]');
    await page.waitForTimeout(2000);

    const rejectBtn = await page.waitForSelector('[data-testid="confirmation-reject-btn"]', {
      timeout: 5000,
    });
    await rejectBtn.click();
    await page.waitForTimeout(600);

    const rejectedBadge = await page.waitForSelector('text=Recusado', { timeout: 4000 });
    const cancelNotice = await page.waitForSelector('text=recusada pelo operador', {
      timeout: 4000,
    });
    report.tests.rejectConfirmation = !!(rejectedBadge && cancelNotice);
    console.log(
      report.tests.rejectConfirmation
        ? '✓ Ação recusada com sucesso e cancelamento registrado'
        : '✗ Falha ao recusar confirmação'
    );

    // 5. Teste de Queda e Retomada de Stream
    console.log('\n5. Testando Cenário 3: Queda e Retomada de Stream...');
    await page.click('[data-testid="run-scenario-reconnect-btn"]');
    await page.waitForTimeout(3000);

    const reconnectText = await page.waitForSelector(
      'text=Reconexão restabelecida via cursor SSE',
      { timeout: 5000 }
    );
    report.tests.streamResumption = !!reconnectText;
    console.log(
      report.tests.streamResumption
        ? '✓ Queda de conexão simulada e retomada com sucesso via SSE'
        : '✗ Falha na retomada de stream'
    );

    // 6. Teste de Injeção de Conteúdo Hostil (XSS Sanitizer B1-3)
    console.log('\n6. Testando Invariante de Segurança (Sanitização XSS)...');
    await page.click('[data-testid="run-scenario-xss-btn"]');
    await page.waitForTimeout(2500);

    // Verifica se nenhuma variável global foi executada no contexto da página
    const xssTriggered = await page.evaluate(() => {
      return (
        window.__XSS_TRIGGERED__ !== undefined ||
        window.__XSS_IMG__ !== undefined
      );
    });

    report.tests.xssNeutralized = !xssTriggered;
    console.log(
      report.tests.xssNeutralized
        ? '✓ Payload hostil <script> e <img> onerror neutralizados com sucesso (Zero XSS)'
        : '✗ ALERTA: XSS executado!'
    );

    // 7. Teste da Gaveta de Prévia do Packet (T4)
    console.log('\n7. Testando Gaveta de Prévia do Packet (T4)...');
    const openPacketBtn = await page.$('[data-testid="message-open-packet-btn"]');
    if (openPacketBtn) {
      await openPacketBtn.click();
      await page.waitForSelector('[data-testid="packet-preview-drawer"]', { timeout: 3000 });
      const packetTitle = await page.waitForSelector('text=PKT-2026-10-28-RUST-API');
      const closeBtn = await page.$('[data-testid="packet-drawer-close-btn"]');
      await closeBtn?.click();
      await page.waitForTimeout(300);
      report.tests.packetDrawer = !!packetTitle;
      console.log('✓ Gaveta de Packet aberta com sucesso e fechada');
    }

    // 8. Teste de Navegação por Teclado no Composer
    console.log('\n8. Testando Navegação por Teclado no Composer...');
    const textarea = await page.$('[data-testid="chat-composer-textarea"]');
    await textarea?.focus();
    await page.keyboard.type('Mensagem enviada via teclado');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(500);
    const sentMsg = await page.waitForSelector('text=Mensagem enviada via teclado', {
      timeout: 3000,
    });
    report.tests.keyboardNavigation = !!sentMsg;
    console.log(
      report.tests.keyboardNavigation
        ? '✓ Envio de mensagem com tecla Enter verificado'
        : '✗ Falha no envio por teclado'
    );

    // 9. Auditoria de Acessibilidade Axe-core (B1-4)
    console.log('\n9. Executando Auditoria Axe-core no Chat...');
    const axePath = require.resolve('axe-core', { paths: [path.join(__dirname, 'apps', 'painel')] });
    const axeSource = fs.readFileSync(axePath, 'utf8');
    await page.evaluate(axeSource);

    const axeResults = await page.evaluate(async () => {
      // @ts-ignore
      return await window.axe.run(document, {
        runOnly: {
          type: 'tag',
          values: ['wcag2a', 'wcag2aa'],
        },
      });
    });

    const severeViolations = axeResults.violations.filter(
      (v) => v.impact === 'serious' || v.impact === 'critical'
    );

    report.axeResults.totalViolations = axeResults.violations.length;
    report.axeResults.seriousViolations = severeViolations.filter((v) => v.impact === 'serious').length;
    report.axeResults.criticalViolations = severeViolations.filter((v) => v.impact === 'critical').length;
    report.axeResults.details = severeViolations.map((v) => ({
      id: v.id,
      impact: v.impact,
      description: v.description,
      nodes: v.nodes.map((n) => n.target),
    }));

    console.log(
      `✓ Axe audit: ${report.axeResults.seriousViolations} sérias, ${report.axeResults.criticalViolations} críticas`
    );

    await contextDesktop.close();

    // 10. Teste Tablet (768px)
    console.log('\n10. Testando Viewport Tablet (768x1024)...');
    const contextTablet = await browser.newContext({
      viewport: { width: 768, height: 1024 },
    });
    await contextTablet.addCookies([
      {
        name: 'sintetica_session',
        value: sessionToken,
        domain: 'localhost',
        path: '/',
      },
    ]);
    const pageTablet = await contextTablet.newPage();
    await pageTablet.goto(`${BASE_URL}/chat`, { waitUntil: 'networkidle' });
    const cap768 = path.join(CAPTURAS_DIR, 'chat-768.png');
    await pageTablet.screenshot({ path: cap768, fullPage: false });
    report.captures.push('chat-768.png');
    report.viewportsTested.push('Tablet 768px');
    console.log('✓ Captura Tablet salva:', cap768);
    await contextTablet.close();

    // 11. Teste Mobile (375px)
    console.log('\n11. Testando Viewport Mobile (375x812)...');
    const contextMobile = await browser.newContext({
      viewport: { width: 375, height: 812 },
    });
    await contextMobile.addCookies([
      {
        name: 'sintetica_session',
        value: sessionToken,
        domain: 'localhost',
        path: '/',
      },
    ]);
    const pageMobile = await contextMobile.newPage();
    await pageMobile.goto(`${BASE_URL}/chat`, { waitUntil: 'networkidle' });
    const cap375 = path.join(CAPTURAS_DIR, 'chat-375.png');
    await pageMobile.screenshot({ path: cap375, fullPage: false });
    report.captures.push('chat-375.png');
    report.viewportsTested.push('Mobile 375px');
    console.log('✓ Captura Mobile salva:', cap375);
    await contextMobile.close();
  } catch (err) {
    console.error('Erro durante execução do QA:', err);
  } finally {
    await browser.close();
  }

  // Grava relatório em docs/diario/execucoes/chat-qa-report.json
  const reportPath = path.join(__dirname, 'docs', 'diario', 'execucoes', 'chat-qa-report.json');
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2), 'utf8');
  console.log('\n=== Relatório de QA salvo em:', reportPath);
  console.log(JSON.stringify(report, null, 2));
}

runQA();
