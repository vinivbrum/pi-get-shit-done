# pi-get-shit-done

Pi-native adaptation of Get Shit Done for guided project initialization and planning with state persistence.

## Vision
A `.pi` extension that offers a primary `/get-shit-done` command to guide users through a structured workflow with persistent state and spec file generation.

## Workflow Steps
```
init → questions → research → requirements → roadmap → complete
```

## Commands

### Primary
- `/get-shit-done <idea>` — Start or continue a workflow with a project idea
- `/get-shit-done:status` — Show current workflow state and progress
- `/get-shit-done:next` — Advance to the next step
- `/get-shit-done:save` — Persist current draft to spec files
- `/get-shit-done:reset` — Clear the current workflow state

### Helpers
- `/get-shit-done:help` — Show usage information
- `/get-shit-done:questions` — Show questions section
- `/get-shit-done:research` — Show research section
- `/get-shit-done:requirements` — Show requirements section
- `/get-shit-done:roadmap` — Show roadmap section

## State Persistence

v2 adds automatic state management:

- State stored in `.gsd/state.json`
- Spec files persisted to `context-os/specs/<date>-<slug>/`
- Incremental workflow: start, stop, resume
- Each step advances through the workflow

## Example Session

```text
/get-shit-done Build a Pi-native extension for project discovery and roadmap creation
/get-shit-done:status
/get-shit-done:next
/get-shit-done:save
```

## Architecture

```
extensions/
  index.ts          — Main command registration
  lib/
    state.ts        — State management, persistence, transitions
```

## Design Decisions

- **Pi-native**: Built specifically for the Pi extension model
- **No ~/.claude/... paths**: State and specs live in the project
- **Incremental workflow**: Start, advance, persist, resume
- **Inspired by pi-ctx**: Uses similar patterns for state and file management

## Next Planned

- Interactive question answering
- Research agent integration
- Requirements approval flow
- Roadmap task generation

## License
MIT