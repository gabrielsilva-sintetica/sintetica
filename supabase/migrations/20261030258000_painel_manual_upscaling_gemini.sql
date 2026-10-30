-- Manual de Bordo: o Gemini no navegador faz o upscaling de toda peça gerada (regra do Gabriel, 2026-10-30), no
-- modelo Pro, antes de a peça ir para a tela. No teste do Vega, ele dizia "nunca ampliado" porque o contrato 11 ainda
-- proibia ampliar. Idempotente.

set search_path = painel, public;

update painel.manual_de_bordo set
  para_que = array_prepend('upscaling no Gemini Pro de toda peça gerada (GPT, Grok, Antigravity) antes da tela', para_que),
  atualizado_em = now()
 where slug = 'gemini-web' and not (array_to_string(para_que, ' ') ilike '%upscaling%');
