# Regras de Delegação para o Cursor — Sintetica A2A

> Este documento estabelece o critério operacional objetivo para terceirização e delegação de tarefas de código para o **Cursor** (Cloud Agents ou Cursor App via Grok Bot), conforme definido no **Contrato 07 (§5)** e nos rituais de processo da Sintetica.

---

## 1. Princípio Fundamental

O Cursor atua como o **executor de código básico, esqueleto e tarefas repetitivas/estruturais**. Ele existe para poupar tempo e cota dos modelos e agentes analíticos e reflexivos de alta camada (Claude Code Sonnet/Opus, Google Antigravity).

- **O que vai para o Cursor:** Tarefas fechadas, com especificação completa de entrada, escopo de arquivos estrito (`touch`), aceite opcional (`acceptance`, só dado) e esqueleto pré-definido.
- **O que NÃO vai para o Cursor:** Decisões de arquitetura, projeto de banco de dados do zero, front-end com refinamento estético, infraestrutura viva, manipulação de segredos e integração de alto nível de múltiplos serviços.

---

## 2. Critérios Objetivos: O que é "Escrita Básica e Estrutural"

Uma tarefa cabe no Cursor quando se parece com o seguinte (orientação, não condição: nada aqui recusa uma delegação):
1. **Escopo de arquivos fechado:** de preferência uma lista `touch` explícita (opcional), sem tocar na raiz e sem tocar em arquivos gerais compartilhados.
2. **Critérios de aceite verificáveis:** `acceptance` composto por comandos de teste, checagens de existência de arquivo ou `grep` automatizável. Sem aceite verificável (decisão do Gabriel, 2026-10-28), a delegação **não é recusada**: vira **aviso** no log e segue; critérios `manual` ficam registrados como pendentes de conferência humana e não reprovam a execução.
3. **Padrões de design pré-estabelecidos:** O contrato, as interfaces ou os schemas JSON já foram desenhados na etapa de planejamento.
4. **Isolamento de branch:** O trabalho deve ser realizado em branch dedicada (`feat/...`, `fix/...`), **nunca diretamente na `main`**.

---

## 3. Tabela Comparativa: Exemplos e Contraexemplos

| Categoria | DELEGAR AO CURSOR (Exemplos) | NÃO DELEGAR AO CURSOR (Contraexemplos — Manter em Claude/Antigravity) |
|---|---|---|
| **APIs e Endpoints** | Implementar rotas CRUD repetitivas seguindo schema OpenAPI/JSON pré-definido; criar handlers de requisição padrão com validação de payload. | Definir o contrato da API; escolher se a arquitetura é REST, GraphQL ou gRPC; projetar autenticação/autorização multi-tenant. |
| **Modelos e DTOs** | Escrever structs, classes DTO, interfaces TypeScript ou serializadores Pydantic a partir de um schema JSON ou DDL de banco. | Decidir modelo relacional de dados, índices complexos, particionamento de tabelas ou regras de negócio em triggers SQL. |
| **Boilerplate e Config** | Configurar scripts de build (`Makefile`, `package.json`, scripts npm), setup de linter/formatter (`eslint`, `biome`, `cargo fmt`), dockerfiles básicos. | Modificar pipelines de CI/CD em produção, editar DNS, provisionar clusters ou alterar variáveis de ambiente de produção. |
| **Testes** | Escrever baterias de testes unitários de casos de borda para funções puras já implementadas; montar fixtures e mocks a partir de dados de exemplo. | Definir a suíte de testes de ponta a ponta que valida o modelo de negócio; auditoria de segurança e testes de penetração. |
| **Refatoração Mecânica** | Renomear métodos/variáveis em múltiplos arquivos seguindo convenção (ex: camelCase para snake_case); atualizar imports após movimentação de pastas. | Refatoração de arquitetura de sistema, substituição de bibliotecas centrais de runtime ou reengenharia de concorrência. |
| **Front-end** | Criar componentes visuais burros (dumb components), tipagens de props e montagem de formulários simples a partir de contratos. | Telas com design system autoral da Sintetica (4K, LatticeCanvas, AgentOrbit, animações cinemáticas, polimento responsivo) — responsabilidade exclusiva do **Antigravity**. |

---

## 4. Situações em que é ESTRITAMENTE PROIBIDO Delegar

Nunca despache um Task Packet para o Cursor se ocorrer qualquer uma das seguintes situações:
1. **Decisão de Arquitetura:** Seleção de stacks, desenho de contratos, definições de schemas do banco Supabase ou modelo de persistência.
2. **Presença de Segredos:** Qualquer tarefa que envolva chaves de API, senhas, tokens de serviço ou certificados (Contrato 08).
3. **Infraestrutura Viva:** Alterações diretas em servidores, migrações de banco em produção, deploy em Fly/Vercel ou configurações de DNS.
4. **Violação de `touch`:** Se o trabalho exigir editar arquivos na raiz do repositório, documentação central de processo (`processo/`) ou contratos (`painel/contratos/`).
5. **Front-End de Alto Nível:** Qualquer elemento com shaders, Canvas, Framer Motion avançado ou identidade visual proprietária (repassar para Antigravity).
6. **Ausência de `acceptance` Verificável:** Packets sem comandos de teste automatizados ou validações mecânicas.

---

## 5. Fluxo de Vida de uma Delegação

```mermaid
flowchart TD
    P[Task Packet rascunhado] --> V{Validação de Regras e Acceptance}
    V -- Formato quebrado --> R[Erro imediato: campo obrigatório ausente]
    V -- Ok ou só avisos --> C[packet2cursor: Gera prompt padronizado]
    C --> D[Comando delegate_cursor despachado]
    D --> E[Execução: Cloud Agent via API ou Grok Bot no Cursor App]
    E --> EV[Eventos cursor_run emitidos a cada 5 min]
    EV --> T[Conclusão do código em branch dedicada]
    T --> A{Verificação mecânica de acceptance}
    A -- Falhou --> F[Evento packet_failed com logs e evidências]
    A -- Passou --> OK[Evento packet_completed com branch/PR e testes]
```

---

## 6. Checklist de Validação Pré-Delegação (Grok Bot & Painel)

Antes de gerar o prompt ou disparar a API, o sistema ou o Grok Bot deve marcar SIM para todos os itens:
- [ ] O packet possui `acceptance` com pelo menos um teste verificável (`verify: command`, `file_exists` ou `grep`).
- [ ] Todos os arquivos em `touch` estão restritos a pastas de implementação permitidas (ex: `agentes/`, `services/`, `apps/`).
- [ ] `do_not_touch` proíbe explicitamente a raiz, contratos e arquivos gerais.
- [ ] O branch alvo está configurado (nunca `main`).
- [ ] Nenhuma credencial ou segredo foi inserido no prompt.
