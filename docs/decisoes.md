# Decisões técnicas

### Threads em vez de vários processos

**Alternativa:** um processo por grupo de contas.
**Escolha:** `worker_threads` com um controlador único.
**Motivo:** a fila de conexão e os números da frota precisam de um só dono. Com processos separados, seria preciso sincronizar esse estado.

### Atribuição estável

**Motivo:** mover uma conta de worker significa reconectar. Quando a frota cresce, só as contas novas são distribuídas.

### Medir antes de otimizar

**Motivo:** memória e atraso do event loop são registrados periodicamente. Foi assim que ficou claro que a maior parte da memória estava nos dados de mapa, fora do heap do JavaScript. A solução foi descartar as regiões distantes, e não aumentar o limite do heap.

### Descartar cedo o que não interessa

**Motivo:** uma tabela central diz quais tipos de entidade cada automação filtrada usa, e o resto é descartado antes do processamento. Um teste examina o código dos plugins e falha se encontrar uso de um tipo que o perfil descarta.

### Contrato de API versionado

**Motivo:** um arquivo descreve as operações, quem pode acessá-las e os campos obrigatórios das respostas. Ele serve de referência única para o back-end e o painel.
