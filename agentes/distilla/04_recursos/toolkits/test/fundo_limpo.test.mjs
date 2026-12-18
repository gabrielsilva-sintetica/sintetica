import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { listarKits, RAIZ_DO_REPO, resolver } from '../bin/kits.mjs';

test('kit pecas expõe fundo_limpo.sh e limpar_fundo.py', () => {
  const k = listarKits();
  assert.ok(k.pecas.scripts.includes('fundo_limpo.sh'));
  assert.ok(k.pecas.scripts.includes('limpar_fundo.py'));
  assert.equal(resolver('pecas/fundo_limpo').comando[0], 'bash');
  assert.deepEqual(resolver('pecas/limpar_fundo').comando.slice(0, 2), ['python', '-I']);
});

test('fundo_limpo zera ruído colorido fora de <peca>-corpo.png sem escurecer o metal da peça', () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'wan-fundo-limpo-'));
  try {
    const scriptSh = path.join(RAIZ_DO_REPO, 'scripts/pecas/fundo_limpo.sh');
    const scriptAlfa = path.join(RAIZ_DO_REPO, 'scripts/pecas/alfa.sh');
    const fonte = path.join(RAIZ_DO_REPO, 'apps/painel/public/painel/galaxia/fontes/fundicao.jpg');
    const corpoPng = path.join(dir, 'fundicao-corpo.png');
    const entradaPng = path.join(dir, 'quadro-ruido.png');
    const saidaPng = path.join(dir, 'quadro-limpo.png');
    const entradaMp4 = path.join(dir, 'wan-ruido.mp4');
    const saidaMp4 = path.join(dir, 'wan-limpo.mp4');
    const saidaWebm = path.join(dir, 'wan-loop.webm');

    // 1. Monta quadro e vídeo sintético com:
    //    - a peça real (fundicao.jpg) com metal grafite escuro dentro de fundicao-corpo.png
    //    - blocos de ruído colorido estilo Wan 5B nos últimos quadros fora do corpo (luminância Rec.709 < 20)
    //    - faísca âmbar brilhante fora do corpo (luminância > 150, deve ser preservada)
    execFileSync('python3', [
      '-B',
      '-c',
      `
import subprocess, sys
import numpy as np
from PIL import Image
sys.path.insert(0, ${JSON.stringify(path.join(RAIZ_DO_REPO, 'scripts/pecas'))})
import limpar_fundo as lf

fonte = Image.open(${JSON.stringify(fonte)}).convert('RGB').resize((384, 384), Image.LANCZOS)
corpo = lf.calcular_corpo(fonte, encolhe=0.015)
corpo.save(${JSON.stringify(corpoPng)})

arr_base = np.asarray(fonte).copy()
masc = np.asarray(corpo)
# Garante pixel de metal escuro (RGB 12, 12, 16 -> lum ~12.3 < 20) bem no centro do casco (masc == 255)
ys_in, xs_in = np.where(masc == 255)
cy, cx = int(ys_in[len(ys_in)//2]), int(xs_in[len(xs_in)//2])
arr_base[cy-4:cy+4, cx-4:cx+4] = [12, 12, 16]

# Quadro final com blocos de ruído colorido no canto (fora do corpo, masc == 0) + faísca brilhante fora do corpo
arr_ruido = arr_base.copy()
arr_ruido[8:32, 8:32] = [42, 6, 52]    # ruído violeta do Wan 5B (lum = 17.0 < 20, mas max=52 >= 10 no alfa.sh)
arr_ruido[8:32, 340:368] = [6, 20, 44] # ruído azul/ciano no fundo (lum = 18.8 < 20)
arr_ruido[348:360, 180:192] = [245, 158, 11] # faísca âmbar forte fora do corpo (lum = 165.9 > 20)
Image.fromarray(arr_ruido, 'RGB').save(${JSON.stringify(entradaPng)})

# Grava MP4 de 6 quadros (primeiros limpos, últimos com ruído colorido no fundo)
quadros = np.stack([arr_base, arr_base, arr_base, arr_ruido, arr_ruido, arr_ruido], axis=0)
subprocess.run([
    'ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '384x384', '-r', '24',
    '-i', '-', '-c:v', 'libx264', '-crf', '10', '-pix_fmt', 'yuv420p', ${JSON.stringify(entradaMp4)}
], input=quadros.tobytes(), check=True)
`,
    ]);

    // 2. Limpa o quadro sem perda (PNG) e confere preservação exata do metal e limpeza total do ruído
    execFileSync('bash', [scriptSh, entradaPng, saidaPng, corpoPng, '20']);
    const verifPng = JSON.parse(
      execFileSync(
        'python3',
        [
          '-c',
          `
import json, numpy as np
from PIL import Image
antes = np.asarray(Image.open(${JSON.stringify(entradaPng)}))
depois = np.asarray(Image.open(${JSON.stringify(saidaPng)}))
masc = np.asarray(Image.open(${JSON.stringify(corpoPng)}))
dentro = masc >= 8
diff_dentro = int(np.abs(antes[dentro].astype(int) - depois[dentro].astype(int)).max())
ruido_violeta_max = int(depois[8:32, 8:32].max())
ruido_ciano_max = int(depois[8:32, 340:368].max())
faisca_media = float(depois[348:360, 180:192, 0].mean())
print(json.dumps({
  "diff_dentro": diff_dentro,
  "ruido_violeta_max": ruido_violeta_max,
  "ruido_ciano_max": ruido_ciano_max,
  "faisca_media": faisca_media,
}))
`,
        ],
        { encoding: 'utf8' },
      ),
    );
    assert.equal(verifPng.diff_dentro, 0, 'Nenhum pixel do metal dentro da máscara do corpo pode ser escurecido');
    assert.equal(verifPng.ruido_violeta_max, 0, 'Bloco de ruído violeta fora do corpo deve ser zerado');
    assert.equal(verifPng.ruido_ciano_max, 0, 'Bloco de ruído ciano fora do corpo deve ser zerado');
    assert.ok(verifPng.faisca_media > 240, 'Faísca brilhante acima do limiar fora do corpo deve ser preservada');

    // 3. Limpa o vídeo MP4 e passa pelo alfa.sh com <peca>-corpo.png
    const outMp4 = execFileSync('bash', [scriptSh, entradaMp4, saidaMp4, corpoPng, '20'], { encoding: 'utf8' });
    assert.match(outMp4, /quadros=6/);
    assert.ok(statSync(saidaMp4).size > 1000);

    const outAlfa = execFileSync('bash', [scriptAlfa, saidaMp4, saidaWebm, '384', '-', corpoPng], { encoding: 'utf8' });
    assert.match(outAlfa, /alfa:\s*1/);

    const verifWebm = JSON.parse(
      execFileSync(
        'python3',
        [
          '-c',
          `
import json, subprocess, numpy as np
raw = subprocess.check_output([
    'ffmpeg', '-v', 'error', '-c:v', 'libvpx-vp9', '-i', ${JSON.stringify(saidaWebm)},
    '-f', 'rawvideo', '-pix_fmt', 'rgba', '-'
])
q = np.frombuffer(raw, dtype=np.uint8).reshape((-1, 384, 384, 4))[-1]
masc = np.asarray(__import__('PIL.Image').Image.open(${JSON.stringify(corpoPng)}))
alfa_ruido = int(q[10:30, 10:30, 3].max())
alfa_casco = int(q[masc == 255, 3].min())
print(json.dumps({"alfa_ruido": alfa_ruido, "alfa_casco": alfa_casco}))
`,
        ],
        { encoding: 'utf8' },
      ),
    );
    assert.equal(verifWebm.alfa_ruido, 0, 'Região de ruído colorido no fundo fica 100% transparente após o alfa.sh');
    assert.ok(verifWebm.alfa_casco >= 250, 'Casco metálico permanece sólido (opaco) após o alfa.sh');

    // 4. Aceita também o slug da peça (ex.: "fundicao") e grava <peca>-corpo.png com --salvar-corpo
    const corpoGerado = path.join(dir, 'corpo-salvo.png');
    const saidaSlug = path.join(dir, 'quadro-slug.png');
    execFileSync('bash', [scriptSh, entradaPng, saidaSlug, 'fundicao', '20', '--salvar-corpo', corpoGerado]);
    assert.ok(statSync(corpoGerado).size > 500, 'Deve gravar a máscara <peca>-corpo.png com --salvar-corpo');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
