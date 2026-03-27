# Requirements

1. Estou assumindo que **nosso projeto não será apenas um wrapper de workflows markdown**, e sim uma extensão `.pi` mais nativa, com comando principal `/get-shit-done`. Está correto?
_Default: Sim — queremos uma experiência Pi-native._

2. Estou assumindo que o fluxo inicial do comando principal deve ser **questions → research → requirements → roadmap**, com possibilidade de execução semiautomática. Está correto?
_Default: Sim — esse é o fluxo-base da v1._

3. Estou assumindo que **podemos reutilizar ideias e partes do `pi-gsd`**, mas sem depender da estrutura `~/.claude/...` nem de prompts vendorizados do upstream como base principal. Está correto?
_Default: Sim — usar apenas como referência, não como fundação rígida._

4. Estou assumindo que devemos verificar também **se já existe código reutilizável do `pi-ctx` ou de outras extensões Pi** para comandos, orquestração, contexto e UX. Está correto?
_Default: Sim — priorizar reaproveitamento do que já funciona no ecossistema Pi._

5. Estou assumindo que a v1 deve focar em **inicialização de projeto/spec/roadmap**, e não necessariamente executar toda a implementação end-to-end já na primeira versão. Está correto?
_Default: Sim — v1 forte em discovery/planning; execução completa pode vir depois._

6. Estou assumindo que você quer que eu **crie um novo repositório GitHub próprio** para esse projeto após fechar o escopo inicial. Está correto?
_Default: Sim — criar um repo novo após a inspeção e definição da arquitetura._

7. Estou assumindo que você quer **algum material visual/referência de UX** em `planning/visuals/` (ex.: screenshots, fluxos, wireframes) apenas se isso ajudar a desenhar a experiência do comando. Está correto?
_Default: Não obrigatório na v1; adicionar só se necessário._
