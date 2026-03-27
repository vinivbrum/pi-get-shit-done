# pi-get-shit-done

`pi-get-shit-done` is a Pi skill for structured project initialization and planning workflows. It teaches Pi to guide users through a systematic discovery → research → requirements → roadmap flow with approval gates and task generation.

Primary commands:
- `/get-shit-done <idea>` — Start or continue a workflow
- `/get-shit-done:status` — Check workflow state
- `/get-shit-done:next` — Advance workflow
- `/get-shit-done:approve` — Approve requirements
- `/get-shit-done:generate-tasks` — Create executable tasks

## Core Policy

Default workflow preference:
1. **Always start with `/get-shit-done <idea>`** when a new project or feature is being planned
2. **Use the structured workflow** rather than ad-hoc planning
3. **Wait for approval** before proceeding to roadmap
4. **Generate tasks** once the roadmap is complete

The goal is **structured, traceable planning with explicit approval gates**.

---

## When to Use Each Command

### Use `/get-shit-done <idea>` when
- Starting a new project or feature
- User says "let's plan this project"
- User asks "how should we approach this?"
- A significant implementation is about to begin

### Use `/get-shit-done:status` when
- Checking progress on an existing workflow
- Resuming after a break
- User asks "where are we in the planning?"

### Use `/get-shit-done:next` when
- The current step is complete
- User says "let's move to the next step"
- Advancing the workflow

### Use `/get-shit-done:approve` when
- In the `pending_approval` state
- Requirements have been reviewed
- User confirms the requirements are correct

### Use `/get-shit-done:reject` when
- Requirements need revision
- User wants to go back and edit

### Use `/get-shit-done:generate-tasks` when
- In `roadmap` or `complete` state
- Ready to create executable implementation tasks
- User asks "what do we do next?"

### Use `/get-shit-done:save` when
- Workflow needs to be persisted
- Creating a checkpoint
- Before ending a planning session

---

## Decision Heuristics

### When to Start a Workflow
Start `/get-shit-done` when:
- The user describes a new project or feature
- The scope is larger than a single task
- Planning would benefit from structure
- Multiple phases/steps are anticipated

Do NOT start when:
- The task is a simple fix or edit
- The scope is already clear
- User explicitly wants to skip planning

### When to Generate Tasks
Generate tasks when:
- The roadmap is complete
- The user is ready to implement
- Dependencies between phases matter
- Task assignment is needed

Do NOT generate when:
- The roadmap is still being edited
- Requirements are not approved
- The user wants to keep planning

### Approval Gate
- Requirements MUST be approved before roadmap
- Use `/get-shit-done:approve` after user confirmation
- Use `/get-shit-done:reject` to go back

---

## Workflow Integration

### With pi-ctx
Use `pi-ctx` tools during the research step:
- `smart_read` to inspect existing extensions
- `delta_read` for incremental spec reviews
- `context_fill` for efficient context selection
- `smart_shell` for git history analysis

### With Commander
Generated tasks are compatible with Commander:
- Task IDs match Commander schema
- Dependencies are tracked
- Success criteria included

---

## Fallback Rules

If the workflow doesn't fit:
- Use `/get-shit-done:reset` to start fresh
- Skip sections with `/get-shit-done:next` if not needed
- Generate tasks manually if the roadmap doesn't capture the work

If state is corrupted:
- Delete `.gsd/state.json`
- Start fresh with `/get-shit-done <idea>`

---

## Preferred Behavior Examples

### Example 1 — Starting a New Feature
User:
> I want to add a notification system to the app.

Preferred behavior:
```
/get-shit-done Add a notification system to the app
```
Then guide through questions → research → requirements → approval → roadmap → tasks.

### Example 2 — Checking Progress
User:
> Where are we in the planning?

Preferred behavior:
```
/get-shit-done:status
```
Show current step, approved state, and generated artifacts.

### Example 3 — Ready to Implement
User:
> The roadmap looks good, let's build it.

Preferred behavior:
```
/get-shit-done:generate-tasks
```
Create executable tasks, then show the task list.

### Example 4 — Requirements Need Changes
User:
> Actually, requirement 3 is wrong.

Preferred behavior:
```
/get-shit-done:reject
```
Return to requirements, allow editing, then re-approve.

---

## Interaction Style

When using `pi-get-shit-done`:

- **Be explicit about workflow state**: "Currently at requirements step, pending approval."
- **Explain approval gates**: "Requirements must be approved before proceeding to roadmap."
- **Show progress**: "3 of 6 steps complete, ready for approval."
- **Highlight generated artifacts**: "Created spec.md and 5 task files."

Do not over-explain every time. Use short status updates.

---

## Practical Objective

The intended outcome is:
- Structured planning that doesn't skip steps
- Explicit approval gates that prevent premature implementation
- Generated tasks ready for execution
- Traceable workflow from idea to implementation

If the task benefits from structure, prefer the workflow over ad-hoc planning.