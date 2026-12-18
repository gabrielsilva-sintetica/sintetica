-- A VPS na página de VMs com a família própria ("VPS · na VPS"): sem `via`, toda cloud_vm caía em "Máquinas do Grok".
-- Aditiva e idempotente.
update painel.agents set metadata = metadata || '{"via": "vps"}'::jsonb
 where slug = 'vps-sintetica' and coalesce(metadata->>'via', '') <> 'vps';
