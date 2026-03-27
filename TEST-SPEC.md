# Manual Test Spec — pi-get-shit-done v4

## Overview

This document provides a complete manual test script for the pi-get-shit-done extension. Run each test in sequence and paste the results.

---

## Test Setup

1. Open Pi in the `pi-get-shit-done` directory
2. Ensure the extension is installed or linked

---

## Test 1: Start New Workflow

### Command
```
/get-shit-done Build a task management extension for Pi
```

### Expected Output
```
# Build a task management extension for Pi

## Questions
1. What exact problem are we solving?
2. Who is the primary user?
3. What must be true for v1 to feel successful?
4. What existing code, extension, or workflow can we reuse?
5. What is explicitly out of scope for v1?

## Raw Idea
Build a task management extension for Pi

---
Run /get-shit-done:next to proceed to research.
```

### Your Result
_Paste the actual output here:_

```
```

---

## Test 2: Check Status

### Command
```
/get-shit-done:status
```

### Expected Output
```
# Build a task management extension for Pi

State: ◐ questions
Created: [timestamp]
Updated: [timestamp]
○ Requirements not approved

## Progress
- Questions: 5 items
- Research tracks: 4 items
- Requirements: 6 items
- Roadmap phases: 4 phases
- Generated tasks: 0
```

### Your Result
_Paste the actual output here:_

```
```

---

## Test 3: Advance to Research

### Command
```
/get-shit-done:next
```

### Expected Output
```
Advanced to: research

# Build a task management extension for Pi

## Research Tracks
- [ ] R1: Inspect existing Pi extensions and reusable patterns
- [ ] R2: Review adjacent projects or upstream workflow references
- [ ] R3: Identify UX expectations, commands, and orchestration constraints
- [ ] R4: List technical risks, unknowns, and implementation shortcuts

## Reuse Candidates
- Existing Pi extensions (see pi-ctx patterns)
- Prior specs / planning docs
- UX patterns from adjacent workflows

---
Run /get-shit-done:next to proceed to requirements.
```

### Your Result
_Paste the actual output here:_

```
```

---

## Test 4: Generate Research Prompt

### Command
```
/get-shit-done:research-prompt
```

### Expected Output
```
# Research Agent Prompt

Copy this prompt and paste it into another terminal/window:

---

# Research Agent Prompt

Project: Build a task management extension for Pi
Idea: Build a task management extension for Pi

## Research Goals
1. Identify reusable patterns from existing Pi extensions
2. Find similar implementations for inspiration
3. List technical risks and unknowns
4. Propose actionable recommendations

## Research Tracks
1. Inspect existing Pi extensions and reusable patterns
2. Review adjacent projects or upstream workflow references
3. Identify UX expectations, commands, and orchestration constraints
4. List technical risks, unknowns, and implementation shortcuts

## Output Format
Generate a research report with findings in this structure:
- type: pattern | extension | reference | risk | opportunity
- source: where the finding came from
- title: brief title
- description: detailed explanation
- relevance: high | medium | low
- actionable: true | false

---
Focus on actionable findings that can directly improve the implementation.

---

After research completes, paste findings using:
/get-shit-done:research-add <paste your findings>
```

### Your Result
_Paste the actual output here:_

```
```

---

## Test 5: Add Research Findings

### Command
```
/get-shit-done:research-add ### Finding: State Machine Pattern
- type: pattern
- source: pi-ctx
- relevance: high
- actionable: true
- description: Use a simple state machine with transition validation for workflow steps

### Finding: Command Registration Pattern
- type: pattern
- source: agent-pi
- relevance: high
- actionable: true
- description: Register commands with pi.registerCommand and use ctx.ui.setEditorText for output

### Finding: Risk: File System Edge Cases
- type: risk
- source: analysis
- relevance: medium
- actionable: true
- description: Handle missing directories gracefully when persisting state
```

### Expected Output
```
# Research Findings Added

Project: Build a task management extension for Pi
Findings: 3

# Research Report

Generated: [timestamp]
Duration: manual

## Summary
3 findings added from external research

## Findings
### Finding: State Machine Pattern
- type: pattern
- source: pi-ctx
- relevance: high
- actionable: true
- description: Use a simple state machine with transition validation for workflow steps

### Finding: Command Registration Pattern
- type: pattern
- source: agent-pi
- relevance: high
- actionable: true
- description: Register commands with pi.registerCommand and use ctx.ui.setEditorText for output

### Finding: Risk: File System Edge Cases
- type: risk
- source: analysis
- relevance: medium
- actionable: true
- description: Handle missing directories gracefully when persisting state

---
Total findings: 3

---

Run /get-shit-done:next to proceed to requirements.
Run /get-shit-done:save to persist findings.
```

### Your Result
_Paste the actual output here:_

```
```

---

## Test 6: Advance to Requirements

### Command
```
/get-shit-done:next
```

### Expected Output
```
Advanced to: requirements

# Build a task management extension for Pi

## Draft Requirements
- [ ] REQ-1: Register or define the primary Pi command and user entrypoint for the workflow
- [ ] REQ-2: Capture the project idea and initialization context in a durable planning artifact
- [ ] REQ-3: Guide the user through structured clarification questions before implementation
- [ ] REQ-4: Summarize research inputs, reusable code, and known constraints
- [ ] REQ-5: Produce a concise v1 requirements list with explicit out-of-scope items
- [ ] REQ-6: Generate a phased roadmap ready for planning or execution

## Out of Scope
- Full end-to-end autonomous execution unless explicitly approved
- Nice-to-have polish before the core flow works

---
Run /get-shit-done:next to submit for approval.
```

### Your Result
_Paste the actual output here:_

```
```

---

## Test 7: Advance to Approval

### Command
```
/get-shit-done:next
```

### Expected Output
```
Advanced to: pending_approval

# Build a task management extension for Pi — Awaiting Approval

## Requirements for Review
1. Register or define the primary Pi command and user entrypoint for the workflow
2. Capture the project idea and initialization context in a durable planning artifact
3. Guide the user through structured clarification questions before implementation
4. Summarize research inputs, reusable code, and known constraints
5. Produce a concise v1 requirements list with explicit out-of-scope items
6. Generate a phased roadmap ready for planning or execution

## Actions
- Run `/get-shit-done:approve` to approve and proceed to roadmap
- Run `/get-shit-done:reject` to go back and edit requirements

---
**Note**: Requirements must be approved before proceeding to roadmap.
```

### Your Result
_Paste the actual output here:_

```
```

---

## Test 8: Approve Requirements

### Command
```
/get-shit-done:approve
```

### Expected Output
```
✓ Requirements approved!

Proceeding to roadmap...

# Build a task management extension for Pi

## Draft Roadmap
### 1. Phase 1 — Discovery Setup
Capture project context, goals, constraints, and reusable assets.

### 2. Phase 2 — Research & Shaping
Turn open questions into concrete implementation direction.

### 3. Phase 3 — Requirements
Lock the v1 scope, exclusions, and success criteria.

### 4. Phase 4 — Roadmap
Split the approved scope into executable phases.

## Next Steps
- Review and adjust phases as needed
- Run /get-shit-done:generate-tasks to create executable tasks
- Run /get-shit-done:save to persist the full spec
- Run /get-shit-done:next to mark complete

---
Run /get-shit-done:generate-tasks to create tasks, or /get-shit-done:next to complete.
```

### Your Result
_Paste the actual output here:_

```
```

---

## Test 9: Generate Tasks

### Command
```
/get-shit-done:generate-tasks
```

### Expected Output
```
Generated 6 tasks for: Build a task management extension for Pi

## Tasks by Phase
- T001: Phase 1 — Discovery Setup - Main implementation
- T002: Phase 2 — Research & Shaping - Main implementation
- T003: Phase 3 — Requirements - Main implementation
- T004: Phase 3 — Requirements - Review and validate
- T005: Phase 4 — Roadmap - Main implementation
- T006: Phase 4 — Roadmap - Review and validate

## Files created:
- context-os/specs/[date]-build-a-task-management-extension-for-pi/tasks/T001.md
- context-os/specs/[date]-build-a-task-management-extension-for-pi/tasks/T002.md
- ...
- context-os/specs/[date]-build-a-task-management-extension-for-pi/tasks/index.md

Run /get-shit-done:status to see all generated tasks.
```

### Your Result
_Paste the actual output here:_

```
```

---

## Test 10: Save Spec

### Command
```
/get-shit-done:save
```

### Expected Output
```
Saved spec for: Build a task management extension for Pi

Files created:
- context-os/specs/[date]-build-a-task-management-extension-for-pi/spec.md

Run /get-shit-done:status to see persisted artifacts.
```

### Your Result
_Paste the actual output here:_

```
```

---

## Test 11: Final Status

### Command
```
/get-shit-done:status
```

### Expected Output
```
# Build a task management extension for Pi

State: ◐ roadmap
Created: [timestamp]
Updated: [timestamp]
✓ Requirements approved

## Progress
- Questions: 5 items
- Research tracks: 4 items
- Requirements: 6 items
- Roadmap phases: 4 phases
- Generated tasks: 6

## Persisted spec files
- spec.md

## Generated tasks
- T001.md
- T002.md
- ...
```

### Your Result
_Paste the actual output here:_

```
```

---

## Test 12: Complete Workflow

### Command
```
/get-shit-done:next
```

### Expected Output
```
Advanced to: complete

# Build a task management extension for Pi — Complete

The workflow has completed all steps.

## Persisted artifacts
- Spec folder: context-os/specs/[date]-build-a-task-management-extension-for-pi

## Generated Tasks
6 tasks generated. See tasks/ folder.

---
To start a new workflow, run /get-shit-done <new-idea>
To reset this workflow, run /get-shit-done:reset
```

### Your Result
_Paste the actual output here:_

```
```

---

## Test Summary

| Test | Command | Expected | Actual | Status |
|------|---------|----------|--------|--------|
| 1 | /get-shit-done <idea> | Start workflow | | ⬜ |
| 2 | /get-shit-done:status | Show state | | ⬜ |
| 3 | /get-shit-done:next (→ research) | Advance | | ⬜ |
| 4 | /get-shit-done:research-prompt | Generate prompt | | ⬜ |
| 5 | /get-shit-done:research-add | Add findings | | ⬜ |
| 6 | /get-shit-done:next (→ requirements) | Advance | | ⬜ |
| 7 | /get-shit-done:next (→ pending_approval) | Advance | | ⬜ |
| 8 | /get-shit-done:approve | Approve | | ⬜ |
| 9 | /get-shit-done:generate-tasks | Generate tasks | | ⬜ |
| 10 | /get-shit-done:save | Save spec | | ⬜ |
| 11 | /get-shit-done:status | Final state | | ⬜ |
| 12 | /get-shit-done:next (→ complete) | Complete | | ⬜ |

---

## Notes

- Replace `[timestamp]` and `[date]` with actual values
- Paste your actual results in the "Your Result" sections
- Mark tests as ✅ pass or ❌ fail in the summary table