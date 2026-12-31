# Arquitetura

| Parte | Responsabilidade |
|---|---|
| Painel | Interface em React. Consulta a API e recebe mudanças por SSE. |
| API | Autenticação, permissões, contas e transmissão de eventos. |
| Controlador | Vive na thread principal. Decide qual worker cuida de cada conta e reúne os números da frota. |
| Workers | Threads que mantêm as conexões e executam as automações. Não acessam o banco. |
| Plugins | Uma automação por pasta, todas com o mesmo contrato. |

## Por que worker threads

O servidor mede a latência pelo tempo de resposta a um sinal periódico. O cálculo de rotas é síncrono: enquanto uma conta calcula, as outras da mesma thread não respondem. Separar a frota em threads limita esse efeito a um grupo pequeno.

A distribuição segue cinco regras: estabilidade, isolamento por tipo, equilíbrio, teto de threads e limpeza. Uma versão reduzida e testada está em [samples/worker-pool](../samples/worker-pool).

## Queda de uma worker

```mermaid
sequenceDiagram
    participant W as Worker
    participant C as Controlador
    participant P as Painel
    W--xC: encerra de forma inesperada
    C-->>P: contas em reconexão
    C->>W: recria a thread
    C->>W: reenvia as contas dela
    C->>W: religa as que estavam ativas, em fila
    W-->>P: contas online
```

Se as quedas se repetem em pouco tempo, o controlador aumenta o intervalo antes de tentar de novo. As contas das outras workers continuam funcionando.

## Tempo real

O navegador recebe um retrato da frota e depois só as mudanças. Uma consulta periódica fica como rede de segurança. O chat é filtrado na origem: a worker só envia o que alguém está vendo ou o que alimenta as métricas.

## Identidade e acesso

- Senhas com scrypt e salt por usuário.
- Token de sessão aleatório em cookie HttpOnly. O banco guarda só o hash.
- Novos cadastros esperam aprovação.
- Permissões verificadas no servidor, não apenas escondidas na tela.

Amostra em [samples/auth](../samples/auth).
