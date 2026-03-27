# Requirements Summary

## Confirmed Direction

- O projeto será uma **extensão `.pi` Pi-native**, não apenas um wrapper de workflows markdown.
- O comando principal será **`/get-shit-done`**.
- O fluxo inicial da v1 será: **questions → research → requirements → roadmap**.
- A análise do `pi-gsd` servirá como **referência**, mas a implementação deve **começar do zero**.
- Devemos **priorizar reaproveitamento** de código e padrões já existentes em `pi-ctx` e outras extensões Pi quando fizer sentido.
- A v1 pode focar mais fortemente em **discovery / initialization / spec / roadmap**, mesmo que a execução end-to-end completa fique para fases seguintes.
- O novo repositório deve ser criado com o nome **`pi-get-shit-done`**.
- A experiência de UX deve seguir **o padrão do projeto original**, adaptado ao ambiente Pi.

## Functional Requirements

1. A extensão deve registrar um comando principal `/get-shit-done` no Pi.
2. O comando deve conduzir o usuário por um fluxo estruturado de:
   - perguntas iniciais,
   - pesquisa,
   - definição de requisitos,
   - geração de roadmap.
3. A extensão deve operar sem depender diretamente de caminhos `~/.claude/...` do projeto original.
4. A extensão deve evitar depender de workflows markdown vendorizados como núcleo da arquitetura.
5. A solução deve avaliar reaproveitamento de componentes do `pi-ctx` e de outras extensões Pi para:
   - registro de comandos,
   - contexto,
   - UX,
   - orquestração.
6. O projeto deve iniciar em um novo repositório GitHub chamado `pi-get-shit-done`.

## Non-Functional Requirements

1. Arquitetura preferencialmente nativa ao ecossistema Pi.
2. Base limpa, iniciada do zero, usando referências externas apenas como insumo de design.
3. UX consistente com o padrão do framework original, mas adaptada ao Pi.
4. Estrutura preparada para expansão futura até execução end-to-end completa.

## Existing Code to Review / Leverage

- `pi-gsd` — referência de adaptação inicial de GSD para Pi.
- `pi-ctx` — referência de estrutura de extensão `.pi`, ergonomia e possíveis utilitários reaproveitáveis.
- Outras extensões Pi relevantes — avaliar durante a fase de arquitetura.

## Visual Assets

- Nenhum asset obrigatório neste momento.
- Diretriz: seguir o padrão UX do projeto original sempre que possível.
