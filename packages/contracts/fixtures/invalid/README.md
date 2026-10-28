# fixtures/invalid/

Documentos que **não passam**, cada um por um motivo só (campo ausente, enum fora da lista, formato errado, campo extra, limite de tamanho). O motivo esperado de cada um está em `../erros_esperados.json`; `test/fixtures.test.ts` confere que o erro veio da regra certa, não de outra.
