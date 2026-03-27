# pi-get-shit-done

Pi-native adaptation of Get Shit Done for guided project initialization and planning.

## Vision
A `.pi` extension that offers a primary `/get-shit-done` command to guide users through:

- questions
- research
- requirements
- roadmap

## Status
V1 bootstrap implemented as a Pi-native editor workflow generator.

Current focus:
- accept a raw project idea
- generate a structured planning draft inside Pi
- expose helper commands for individual stages
- provide a clean base for future persistence/orchestration work

## Commands

### Primary
- `/get-shit-done <project idea>`

Generates a draft covering:
1. Questions
2. Research
3. Requirements
4. Roadmap

### Helpers
- `/get-shit-done:help`
- `/get-shit-done:questions <project idea>`
- `/get-shit-done:research <project idea>`
- `/get-shit-done:requirements <project idea>`
- `/get-shit-done:roadmap <project idea>`

## Example

```text
/get-shit-done Build a Pi-native extension for project discovery and roadmap creation
```

## Notes
- This version is intentionally Pi-native and starts from a clean base.
- It does not depend on `~/.claude/...` paths.
- It does not use vendored upstream markdown workflows as its core engine.
- `pi-gsd` remains a reference project, not the implementation foundation.

## Next planned iterations
- persist generated artifacts to files
- support guided multi-step state transitions
- integrate reusable patterns from `pi-ctx`
- deepen orchestration for end-to-end planning flows
