<p align="center"><img src="docs/img/logo.png" width="96" alt="Logo do NTC Cloud"></p>

# NTC Cloud

[![testes](https://github.com/DeividGalindo/NTC-Cloud-Platform/actions/workflows/testes.yml/badge.svg)](https://github.com/DeividGalindo/NTC-Cloud-Platform/actions/workflows/testes.yml)

**Plataforma full stack que orquestra uma frota de contas automatizadas de Minecraft** a partir de um painel web com vários usuários, níveis de acesso e monitoramento em tempo real.

> **Sobre este repositório:** é a vitrine do projeto. O código completo é privado. Aqui estão a arquitetura, as decisões técnicas, telas do painel e amostras de código com testes. Todas as telas usam dados fictícios.

![Dashboard com totais da frota e logs em tempo real](docs/img/dashboard.png)

## O problema

Cada conta automatizada mantém uma conexão permanente, calcula rotas e reage a eventos. Com muitas contas em uma única thread, o cálculo de uma atrasa a resposta de todas, e a latência sobe. O NTC Cloud divide essa carga e mostra tudo em um só lugar.

## O que ele faz

- **Orquestração:** distribui contas entre worker threads e religa sozinho as que estavam ativas quando uma worker cai.
- **Automação modular:** cada rotina é um plugin independente, com contrato comum.
- **Tempo real:** estado, logs, inventário e chat chegam ao navegador por Server-Sent Events.
- **Vários usuários:** cadastro com aprovação, sessões revogáveis e níveis de acesso aplicados no servidor.
- **Métricas:** ritmo de evolução por conta, projeção de metas e taxa de acerto.

## Telas

**Administração da frota**

![Painel administrativo com a lista global de contas](docs/img/admin.png)

| Evolução e projeções | Estatísticas |
|---|---|
| ![Evolução das habilidades com projeção](docs/img/skills.png) | ![Estatísticas por conta](docs/img/estatisticas.png) |

## Arquitetura

```mermaid
flowchart LR
    F["Painel<br/>React + TanStack"] -->|REST| A["API<br/>Express"]
    A -->|SSE| F
    A --> D[("MariaDB")]
    A --> C["Controlador<br/>da frota"]
    C <-->|mensagens| W1["Worker 1"]
    C <-->|mensagens| W2["Worker N"]
    W1 --> M["Servidor de jogo"]
    W2 --> M
```

Detalhes em [docs/arquitetura.md](docs/arquitetura.md) e [docs/decisoes.md](docs/decisoes.md).

## Tecnologias

| Camada | Uso |
|---|---|
| Back-end | Node.js, Express 5, `worker_threads`, Mineflayer |
| Front-end | React 19, TypeScript, Vite, TanStack Router e Query, Tailwind CSS |
| Dados | MariaDB |
| Qualidade | Testes automatizados e contrato de API versionado |
| Entrega | GitHub Actions (deploy automático) |

## Em números

| | |
|---|---|
| Testes automatizados | mais de 750 casos em 70 arquivos |
| API | mais de 60 operações descritas em contrato |

## Amostras de código

| Amostra | O que mostra |
|---|---|
| [samples/auth](samples/auth) | Senhas com scrypt e sessões guardadas só como hash, adaptado do projeto |
| [samples/worker-pool](samples/worker-pool) | Versão reduzida da distribuição estável de contas entre workers |

Sem dependências externas. Com Node.js 22 ou superior:

```bash
npm test
```

## Autoria

Desenvolvido por **Deivid Galindo**, com contribuição de [@fiirezeera-rgb](https://github.com/fiirezeera-rgb) em módulos de automação.

[LinkedIn](https://www.linkedin.com/in/deividgalindo) · [GitHub](https://github.com/DeividGalindo)

Projeto independente, sem vínculo com Mojang ou Microsoft. Direitos reservados, veja [LICENSE](LICENSE).

---

### In English

NTC Cloud is a full-stack platform that orchestrates a fleet of automated Minecraft accounts from a multi-user web dashboard. It spreads long-lived connections across worker threads, recovers from worker crashes and streams live status through SSE. Stack: Node.js, Express, React, TypeScript, MariaDB, GitHub Actions. This repository is a showcase: the full source is private, and all screenshots use fictional data.
