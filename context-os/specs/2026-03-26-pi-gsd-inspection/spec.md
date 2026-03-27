# Spec: Pi Get Shit Done

## Goal
Criar uma extensão `.pi` nativa chamada `pi-get-shit-done` que adapte o framework Get Shit Done ao ecossistema Pi, oferecendo um comando principal `/get-shit-done` para conduzir projetos pelo fluxo `questions → research → requirements → roadmap` com experiência mais integrada do que a adaptação experimental existente.

## User Stories
- Como usuário do Pi, quero iniciar um projeto com um único comando para estruturar descoberta e planejamento sem depender de prompts manuais soltos.
- Como operador de projetos, quero que o fluxo de perguntas, pesquisa, requisitos e roadmap aconteça de forma guiada e consistente.
- Como mantenedor do ecossistema Pi, quero reutilizar padrões e componentes já validados em extensões como `pi-ctx`.
- Como arquiteto do novo projeto, quero começar de uma base limpa, usando `pi-gsd` apenas como referência.

## Requirements
1. Registrar um comando principal `/get-shit-done`.
2. Implementar o fluxo inicial: `questions → research → requirements → roadmap`.
3. Não depender de paths `~/.claude/...` nem da estrutura de execução do projeto original.
4. Não ter como núcleo apenas workflows markdown vendorizados.
5. Avaliar e reaproveitar, quando útil, padrões/código de `pi-ctx` e outras extensões Pi.
6. Criar o projeto em um novo repositório GitHub chamado `pi-get-shit-done`.
7. Manter a UX alinhada ao padrão do projeto original, adaptada ao ambiente Pi.

## Visual Design
- Seguir o padrão de UX do projeto original como referência.
- Manter a experiência idiomática do Pi para slash commands e fluxos guiados.
- Sem assets obrigatórios nesta fase; `planning/visuals/` pode receber fluxos ou capturas depois.

## Existing Code to Leverage
- `pi-gsd`: referência do que já foi tentado para integrar GSD ao Pi.
- `pi-ctx`: referência estrutural para extensão `.pi`, organização e ergonomia.
- Outras extensões Pi: possíveis utilitários para comandos, contexto, UI e orquestração.

## Out of Scope
- Implementar imediatamente toda a execução end-to-end do framework além da fase de planejamento.
- Reproduzir fielmente a base do `pi-gsd` ou depender do upstream como engine principal.
- Definir assets visuais completos nesta etapa.
