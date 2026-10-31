# Extrai a imagem ou o vídeo (data URL base64) que a ferramenta do navegador salvou num arquivo de resultado e grava em disco.
# Uso: python scripts/pecas/salvar_do_navegador.py <arquivo do resultado> <destino.webp|.mp4>   (ver docs/integracoes/pecas-visuais.md)
import base64, json, pathlib, re, sys

origem, nome = pathlib.Path(sys.argv[1]), sys.argv[2]
bruto = origem.read_text(encoding='utf-8')
try:
    dados = json.loads(bruto)
    texto = ''.join(p.get('text', '') for p in dados) if isinstance(dados, list) else str(dados)
except json.JSONDecodeError:
    texto = bruto
m = re.search(r'data:(?:image|video)/([\w+-]+);base64,([A-Za-z0-9+/=]+)', texto)
if not m:
    sys.exit('sem data URL no resultado')
destino = pathlib.Path(nome)
destino.parent.mkdir(parents=True, exist_ok=True)
destino.write_bytes(base64.b64decode(m.group(2)))
print(f'{destino.name}: {destino.stat().st_size} bytes ({m.group(1)})')
