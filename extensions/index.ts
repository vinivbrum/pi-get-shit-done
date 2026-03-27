import type { ExtensionAPI } from "@mariozechner/pi-coding-agent";
import {
  WorkflowStep,
  WorkflowState,
  readState,
  writeState,
  createInitialState,
  transitionStep,
  writeSpecFile,
  getSpecFiles,
  getSpecDir,
} from "./lib/state.ts";

const STATE_HELP = `
Pi Get Shit Done — v2 with state persistence

Commands:
  /get-shit-done <idea>           Start or continue a workflow
  /get-shit-done:status           Show current workflow state
  /get-shit-done:next             Advance to the next step
  /get-shit-done:save             Persist current draft to spec files
  /get-shit-done:reset            Clear the current workflow state

Step order:
  init → questions → research → requirements → roadmap → complete

Examples:
  /get-shit-done Build a Pi-native extension for project discovery
  /get-shit-done:status
  /get-shit-done:next
  /get-shit-done:save
`;

function renderStatus(state: WorkflowState): string {
  const stepEmoji: Record<WorkflowStep, string> = {
    init: "○",
    questions: "◐",
    research: "◐",
    requirements: "◐",
    roadmap: "◐",
    complete: "●",
  };

  const lines = [
    `# ${state.projectName}`,
    "",
    `State: ${stepEmoji[state.currentStep]} ${state.currentStep}`,
    `Created: ${state.createdAt}`,
    `Updated: ${state.updatedAt}`,
    "",
    "## Progress",
    `- Questions: ${state.questions.length} items`,
    `- Research tracks: ${state.researchTracks.length} items`,
    `- Requirements: ${state.requirements.length} items`,
    `- Roadmap phases: ${state.roadmap.length} phases`,
  ];

  const specFiles = getSpecFiles(process.cwd(), state.slug);
  if (specFiles.length > 0) {
    lines.push("", "## Persisted spec files", ...specFiles.map(f => `- ${f}`));
  }

  return lines.join("\n");
}

function renderQuestions(state: WorkflowState): string {
  return [
    `# ${state.projectName}`,
    "",
    "## Questions",
    ...state.questions.map((q, i) => `${i + 1}. ${q}`),
    "",
    "## Raw Idea",
    state.rawIdea || "(no idea captured yet)",
    "",
    "---",
    "Run /get-shit-done:next to proceed to research.",
  ].join("\n");
}

function renderResearch(state: WorkflowState): string {
  return [
    `# ${state.projectName}`,
    "",
    "## Research Tracks",
    ...state.researchTracks.map((t, i) => `- [ ] R${i + 1}: ${t}`),
    "",
    "## Reuse Candidates",
    "- Existing Pi extensions (see pi-ctx patterns)",
    "- Prior specs / planning docs",
    "- UX patterns from adjacent workflows",
    "",
    "---",
    "Run /get-shit-done:next to proceed to requirements.",
  ].join("\n");
}

function renderRequirements(state: WorkflowState): string {
  return [
    `# ${state.projectName}`,
    "",
    "## Draft Requirements",
    ...state.requirements.map((r, i) => `- [ ] REQ-${i + 1}: ${r}`),
    "",
    "## Out of Scope",
    "- Full end-to-end autonomous execution unless explicitly approved",
    "- Nice-to-have polish before the core flow works",
    "",
    "---",
    "Run /get-shit-done:next to proceed to roadmap.",
  ].join("\n");
}

function renderRoadmap(state: WorkflowState): string {
  return [
    `# ${state.projectName}`,
    "",
    "## Draft Roadmap",
    ...state.roadmap.flatMap((p, i) => [`### ${i + 1}. ${p.phase}`, p.outcome, ""]),
    "## Next Steps",
    "- Review and adjust phases as needed",
    "- Run /get-shit-done:save to persist the full spec",
    "- Run /get-shit-done:next to mark complete",
    "",
    "---",
    "Run /get-shit-done:save to persist, or /get-shit-done:next to complete.",
  ].join("\n");
}

function renderComplete(state: WorkflowState): string {
  const specPath = getSpecDir(process.cwd(), state.slug);
  return [
    `# ${state.projectName} — Complete`,
    "",
    "The workflow has completed all steps.",
    "",
    "## Persisted artifacts",
    specPath ? `- Spec folder: ${specPath}` : "- No spec folder created yet. Run /get-shit-done:save.",
    "",
    "---",
    "To start a new workflow, run /get-shit-done <new-idea>",
    "To reset this workflow, run /get-shit-done:reset",
  ].join("\n");
}

function renderForStep(state: WorkflowState): string {
  switch (state.currentStep) {
    case "init":
    case "questions":
      return renderQuestions(state);
    case "research":
      return renderResearch(state);
    case "requirements":
      return renderRequirements(state);
    case "roadmap":
      return renderRoadmap(state);
    case "complete":
      return renderComplete(state);
    default:
      return renderQuestions(state);
  }
}

function advanceStep(state: WorkflowState): WorkflowStep {
  const order: WorkflowStep[] = ["init", "questions", "research", "requirements", "roadmap", "complete"];
  const idx = order.indexOf(state.currentStep);
  return idx < order.length - 1 ? order[idx + 1] : state.currentStep;
}

function saveSpec(state: WorkflowState): string[] {
  const files: string[] = [];
  const baseName = "spec.md";

  const specContent = [
    `# ${state.projectName}`,
    "",
    "## Questions",
    ...state.questions.map((q, i) => `${i + 1}. ${q}`),
    "",
    "## Research Tracks",
    ...state.researchTracks.map((t, i) => `- R${i + 1}: ${t}`),
    "",
    "## Requirements",
    ...state.requirements.map((r, i) => `- REQ-${i + 1}: ${r}`),
    "",
    "## Roadmap",
    ...state.roadmap.flatMap((p, i) => [`### ${i + 1}. ${p.phase}`, p.outcome, ""]),
    "---",
    `Generated by pi-get-shit-done at ${new Date().toISOString()}`,
  ].join("\n");

  const path = writeSpecFile(process.cwd(), state.slug, baseName, specContent);
  files.push(path);

  state.specPath = getSpecDir(process.cwd(), state.slug);
  writeState(process.cwd(), state);

  return files;
}

export default function (pi: ExtensionAPI) {
  pi.registerCommand("get-shit-done", {
    description: "Start or continue a Pi-native project initialization workflow",
    handler: async (args, ctx) => {
      const rawIdea = (args || "").trim();

      // No args: show help + status
      if (!rawIdea) {
        let state = readState(process.cwd());
        if (!state) {
          ctx.ui.setEditorText([STATE_HELP, "", "No active workflow. Start one with: /get-shit-done <idea>"].join("\n"));
          return;
        }
        ctx.ui.setEditorText([STATE_HELP, "", renderStatus(state), "", renderForStep(state)].join("\n"));
        return;
      }

      // Has args: start or update workflow
      let state = readState(process.cwd());
      if (!state) {
        state = createInitialState(rawIdea);
      } else {
        state.rawIdea = rawIdea;
        state.projectName = rawIdea.split(/[.!?\n]/)[0].trim() || state.projectName;
      }

      state.currentStep = "questions";
      writeState(process.cwd(), state);
      ctx.ui.setEditorText(renderForStep(state));
    },
  });

  pi.registerCommand("get-shit-done:status", {
    description: "Show the current workflow state and progress",
    handler: async (_args, ctx) => {
      const state = readState(process.cwd());
      if (!state) {
        ctx.ui.setEditorText("No active workflow. Start one with: /get-shit-done <idea>");
        return;
      }
      ctx.ui.setEditorText(renderStatus(state));
    },
  });

  pi.registerCommand("get-shit-done:next", {
    description: "Advance the workflow to the next step",
    handler: async (_args, ctx) => {
      let state = readState(process.cwd());
      if (!state) {
        ctx.ui.setEditorText("No active workflow. Start one with: /get-shit-done <idea>");
        return;
      }

      const next = advanceStep(state);
      const transition = transitionStep(state, next);

      if (!transition.allowed) {
        ctx.ui.setEditorText(`Cannot advance from ${state.currentStep} to ${next}. Check workflow order.`);
        return;
      }

      state.currentStep = next;
      writeState(process.cwd(), state);
      ctx.ui.setEditorText([`Advanced to: ${next}`, "", renderForStep(state)].join("\n"));
    },
  });

  pi.registerCommand("get-shit-done:save", {
    description: "Persist the current workflow to spec files",
    handler: async (_args, ctx) => {
      const state = readState(process.cwd());
      if (!state) {
        ctx.ui.setEditorText("No active workflow to save. Start one with: /get-shit-done <idea>");
        return;
      }

      const files = saveSpec(state);
      ctx.ui.setEditorText([
        `Saved spec for: ${state.projectName}`,
        "",
        "Files created:",
        ...files.map(f => `- ${f}`),
        "",
        "Run /get-shit-done:status to see persisted artifacts.",
      ].join("\n"));
    },
  });

  pi.registerCommand("get-shit-done:reset", {
    description: "Clear the current workflow state",
    handler: async (_args, ctx) => {
      const state = readState(process.cwd());
      if (!state) {
        ctx.ui.setEditorText("No active workflow to reset.");
        return;
      }

      // Reset by creating fresh state
      const fresh = createInitialState(state.rawIdea);
      writeState(process.cwd(), fresh);
      ctx.ui.setEditorText([
        "Workflow reset.",
        "",
        "Previous project: " + state.projectName,
        "Start fresh with: /get-shit-done <new-idea>",
      ].join("\n"));
    },
  });

  // Keep helper commands for individual sections (backward compat)
  pi.registerCommand("get-shit-done:help", {
    description: "Show usage for Pi Get Shit Done commands",
    handler: async (_args, ctx) => {
      ctx.ui.setEditorText(STATE_HELP);
    },
  });

  pi.registerCommand("get-shit-done:questions", {
    description: "Show the questions section for the current workflow",
    handler: async (args, ctx) => {
      const state = args?.trim()
        ? createInitialState(args.trim())
        : readState(process.cwd()) || createInitialState("New Project");
      ctx.ui.setEditorText(renderQuestions(state));
    },
  });

  pi.registerCommand("get-shit-done:research", {
    description: "Show the research section for the current workflow",
    handler: async (args, ctx) => {
      const state = args?.trim()
        ? createInitialState(args.trim())
        : readState(process.cwd()) || createInitialState("New Project");
      ctx.ui.setEditorText(renderResearch(state));
    },
  });

  pi.registerCommand("get-shit-done:requirements", {
    description: "Show the requirements section for the current workflow",
    handler: async (args, ctx) => {
      const state = args?.trim()
        ? createInitialState(args.trim())
        : readState(process.cwd()) || createInitialState("New Project");
      ctx.ui.setEditorText(renderRequirements(state));
    },
  });

  pi.registerCommand("get-shit-done:roadmap", {
    description: "Show the roadmap section for the current workflow",
    handler: async (args, ctx) => {
      const state = args?.trim()
        ? createInitialState(args.trim())
        : readState(process.cwd()) || createInitialState("New Project");
      ctx.ui.setEditorText(renderRoadmap(state));
    },
  });
}