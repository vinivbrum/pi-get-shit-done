# pi-get-shit-done

Pi-native adaptation of Get Shit Done for guided project initialization and planning with approval flow and task generation.

## Vision

A `.pi` extension that offers a primary `/get-shit-done` command to guide users through a structured workflow with:
- **State persistence** — start, stop, resume
- **Approval flow** — requirements must be approved before roadmap
- **Task generation** — create executable tasks from roadmap phases

## Workflow Steps

```
init → questions → research → requirements → pending_approval → roadmap → complete
```

## Commands

### Primary
- `/get-shit-done <idea>` — Start or continue a workflow with a project idea
- `/get-shit-done:status` — Show current workflow state and progress
- `/get-shit-done:next` — Advance to the next step
- `/get-shit-done:approve` — Approve requirements (from pending_approval)
- `/get-shit-done:reject` — Reject requirements and return to edit
- `/get-shit-done:save` — Persist current draft to spec files
- `/get-shit-done:generate-tasks` — Generate executable tasks from roadmap
- `/get-shit-done:reset` — Clear the current workflow state

### Helpers
- `/get-shit-done:help` — Show usage information
- `/get-shit-done:questions` — Show questions section
- `/get-shit-done:research` — Show research section
- `/get-shit-done:requirements` — Show requirements section
- `/get-shit-done:roadmap` — Show roadmap section

## Features

### v1 — Workflow Draft Generation
- Generate structured planning drafts from raw ideas
- Questions, Research, Requirements, Roadmap sections
- Helper commands for individual sections

### v2 — State Persistence
- State stored in `.gsd/state.json`
- Spec files persisted to `context-os/specs/<date>-<slug>/`
- Incremental workflow: start, stop, resume
- Multi-step workflow with transitions

### v3 — Approval Flow & Task Generation
- **Approval step** between requirements and roadmap
- Requirements must be approved before proceeding
- `/get-shit-done:generate-tasks` creates executable task files
- Tasks compatible with Commander schema
- Task index with dependency tracking

## Example Session

```text
/get-shit-done Build a Pi-native extension for project discovery
/get-shit-done:status
/get-shit-done:next
/get-shit-done:next
/get-shit-done:next
/get-shit-done:approve
/get-shit-done:generate-tasks
/get-shit-done:save
```

## Architecture

```
extensions/
  index.ts              — Main command registration
  lib/
    state.ts            — State management, persistence, transitions
    task-generator.ts   — Task generation from roadmap

.gsd/
  state.json            — Workflow state

context-os/specs/<date>-<slug>/
  spec.md               — Generated spec
  tasks/
    T001.md             — Generated tasks
    T002.md
    index.md            — Task index
```

## Task Schema

Generated tasks follow this structure:

```yaml
---
id: T001
description: "Phase 1 — Discovery Setup - Main implementation"
phase: 1
depends_on: []
---
```

With:
- Task prompt
- Success criteria
- Dependencies

## Integration with pi-ctx

`pi-get-shit-done` is designed to work alongside `pi-ctx`:

- Use `pi-ctx` tools for efficient file reading during research
- Use `smart_read` to inspect existing extensions
- Use `delta_read` for incremental spec reviews
- Use `context_fill` for budget-aware context selection

## Troubleshooting

### "Cannot advance from pending_approval to roadmap"
Requirements must be approved first. Run `/get-shit-done:approve`.

### "No active workflow"
Start one with `/get-shit-done <your-project-idea>`.

### "Cannot generate tasks from current step"
Tasks can only be generated from roadmap or complete states.

### State not persisting?
Check that `.gsd/state.json` is writable and the directory exists.

## License

MIT