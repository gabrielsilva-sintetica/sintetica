#!/usr/bin/env bash
# "Ignored Build Step" da Vercel (apps/painel/vercel.json): devolve 0 para PULAR o deploy e 1 para CONSTRUIR.
# Pula só quando prova que nada de apps/, packages/ e dos package*.json mudou desde o último deploy bem-sucedido
# (VERCEL_GIT_PREVIOUS_SHA). Na dúvida (sem deploy anterior, commit fora do clone raso), constrói. Nunca devolve
# outro código: a Vercel trata qualquer código diferente de 0 e 1 como erro do deploy.
P="${VERCEL_GIT_PREVIOUS_SHA:-}"
if [ -n "$P" ] \
  && { git cat-file -e "$P^{commit}" 2>/dev/null || git fetch -q --depth=500 origin "$P" 2>/dev/null; } \
  && git cat-file -e "$P^{commit}" 2>/dev/null \
  && git diff --quiet "$P" HEAD -- :/apps ':(exclude,top)apps/desktop' :/packages :/package.json :/package-lock.json; then
  echo "Nada de código mudou desde $P: deploy pulado."
  exit 0
fi
echo "Código mudou (ou sem deploy anterior comparável): construindo."
exit 1
