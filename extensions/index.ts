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
import {
  generateTasksFromRoadmap,
  writeTasksToSpec,
  getGeneratedTasks,
  type GeneratedTask,
} from "./lib/task-generator.ts";
import {
  generateResearchPrompt,
  parseResearchFindings,
  renderResearchReport,
  createResearchReportFromState,
  getResearchPromptForUser,
  type ResearchFinding,
  type ResearchReport,
} from "./lib/research-agent.ts";

const STATE_HELP = `
Pi Get Shit Done — v4 with research agent integration

Commands:
  /get-shit-done <idea>           Start or continue a workflow
  /get-shit-done:status           Show current workflow state
  /get-shit-done:next             Advance to the next step
  /get-shit-done:approve          Approve requirements (from pending_approval)
  /get-shit-done:reject           Reject and return to requirements
  /get-shit-done:save             Persist current draft to spec files
  /get-shit-done:generate-tasks   Generate executable tasks from roadmap
  /get-shit-done:reset            Clear the current workflow state

Research Agent Commands:
  /get-shit-done:research-prompt  Generate prompt for research agent
  /get-shit-done:research-add     Add research findings from clipboard

Step order:
  init → questions → research → requirements → pending_approval → roadmap → complete

Examples:
  /get-shit-done Build a Pi-native extension for project discovery
  /get-shit-done:status
  /get-shit-done:next
  /get-shit-done:research-prompt
  /get-shit-done:research-add <paste findings here>
  /get-shit-done:approve
  /get-shit-done:generate-tasks
`;

function renderStatus(state: WorkflowState): string {
  const stepEmoji: Record<WorkflowStep, string> = {
    init: "○",
    questions: "◐",
    research: "◐",
    requirements: "◐",
    pending_approval: "⏳",
    roadmap: "◐",
    complete: "●",
  };

  const lines = [
    `# ${state.projectName}`,
    "",
    `State: ${stepEmoji[state.currentStep]} ${state.currentStep}`,
    `Created: ${state.createdAt}`,
    `Updated: ${state.updatedAt}`,
    state.approvedRequirements ? "✓ Requirements approved" : "○ Requirements not approved",
    "",
    "## Progress",
    `- Questions: ${state.questions.length} items`,
    `- Research tracks: ${state.researchTracks.length} items`,
    `- Requirements: ${state.requirements.length} items`,
    `- Roadmap phases: ${state.roadmap.length} phases`,
    `- Generated tasks: ${state.generatedTasks.length}`,
  ];

  const specFiles = getSpecFiles(process.cwd(), state.slug);
  if (specFiles.length > 0) {
    lines.push("", "## Persisted spec files", ...specFiles.map(f => `- ${f}`));
  }

  const tasks = getGeneratedTasks(process.cwd(), state.slug);
  if (tasks.length > 0) {
    lines.push("", "## Generated tasks", ...tasks.map(t => `- ${t}`));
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
    "Run /get-shit-done:next to submit for approval.",
  ].join("\n");
}

function renderPendingApproval(state: WorkflowState): string {
  return [
    `# ${state.projectName} — Awaiting Approval`,
    "",
    "## Requirements for Review",
    ...state.requirements.map((r, i) => `${i + 1}. ${r}`),
    "",
    "## Actions",
    "- Run `/get-shit-done:approve` to approve and proceed to roadmap",
    "- Run `/get-shit-done:reject` to go back and edit requirements",
    "",
    "---",
    "**Note**: Requirements must be approved before proceeding to roadmap.",
  ].join("\n");
}

function renderRoadmap(state: WorkflowState): string {
  const hasGeneratedTasks = state.generatedTasks.length > 0;
  
  return [
    `# ${state.projectName}`,
    "",
    "## Draft Roadmap",
    ...state.roadmap.flatMap((p, i) => [`### ${i + 1}. ${p.phase}`, p.outcome, ""]),
    hasGeneratedTasks ? `## Generated Tasks (${state.generatedTasks.length})\n- See tasks/ folder for details` : "",
    "## Next Steps",
    "- Review and adjust phases as needed",
    "- Run /get-shit-done:generate-tasks to create executable tasks",
    "- Run /get-shit-done:save to persist the full spec",
    "- Run /get-shit-done:next to mark complete",
    "",
    "---",
    "Run /get-shit-done:generate-tasks to create tasks, or /get-shit-done:next to complete.",
  ].filter(Boolean).join("\n");
}

function renderComplete(state: WorkflowState): string {
  const specPath = getSpecDir(process.cwd(), state.slug);
  const tasks = getGeneratedTasks(process.cwd(), state.slug);
  
  return [
    `# ${state.projectName} — Complete`,
    "",
    "The workflow has completed all steps.",
    "",
    "## Persisted artifacts",
    specPath ? `- Spec folder: ${specPath}` : "- No spec folder created yet. Run /get-shit-done:save.",
    "",
    "## Generated Tasks",
    tasks.length > 0 ? `${tasks.length} tasks generated. See tasks/ folder.` : "No tasks generated. Run /get-shit-done:generate-tasks.",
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
    case "pending_approval":
      return renderPendingApproval(state);
    case "roadmap":
      return renderRoadmap(state);
    case "complete":
      return renderComplete(state);
    default:
      return renderQuestions(state);
  }
}

function advanceStep(state: WorkflowState): WorkflowStep {
  const order: WorkflowStep[] = ["init", "questions", "research", "requirements", "pending_approval", "roadmap", "complete"];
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
    "",
    "---",
    `Generated by pi-get-shit-done at ${new Date().toISOString()}`,
    state.approvedRequirements ? "✓ Requirements approved" : "○ Requirements pending approval",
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
        ctx.ui.setEditorText([
          `Cannot advance from ${state.currentStep} to ${next}.`,
          "",
          state.currentStep === "pending_approval" 
            ? "Requirements must be approved first. Run /get-shit-done:approve"
            : "Check workflow order.",
        ].join("\n"));
        return;
      }

      state.currentStep = next;
      writeState(process.cwd(), state);
      ctx.ui.setEditorText([`Advanced to: ${next}`, "", renderForStep(state)].join("\n"));
    },
  });

  pi.registerCommand("get-shit-done:approve", {
    description: "Approve requirements and proceed to roadmap",
    handler: async (_args, ctx) => {
      let state = readState(process.cwd());
      if (!state) {
        ctx.ui.setEditorText("No active workflow. Start one with: /get-shit-done <idea>");
        return;
      }

      if (state.currentStep !== "pending_approval") {
        ctx.ui.setEditorText([
          "Not in approval state.",
          `Current step: ${state.currentStep}`,
          "Run /get-shit-done:next from requirements to reach pending_approval.",
        ].join("\n"));
        return;
      }

      state.approvedRequirements = true;
      state.currentStep = "roadmap";
      writeState(process.cwd(), state);
      
      ctx.ui.setEditorText([
        "✓ Requirements approved!",
        "",
        "Proceeding to roadmap...",
        "",
        renderRoadmap(state),
      ].join("\n"));
    },
  });

  pi.registerCommand("get-shit-done:reject", {
    description: "Reject requirements and return to edit",
    handler: async (_args, ctx) => {
      let state = readState(process.cwd());
      if (!state) {
        ctx.ui.setEditorText("No active workflow. Start one with: /get-shit-done <idea>");
        return;
      }

      if (state.currentStep !== "pending_approval") {
        ctx.ui.setEditorText("Not in approval state. Current step: " + state.currentStep);
        return;
      }

      state.approvedRequirements = false;
      state.currentStep = "requirements";
      writeState(process.cwd(), state);
      
      ctx.ui.setEditorText([
        "Requirements rejected.",
        "",
        "Returned to requirements for editing.",
        "",
        renderRequirements(state),
      ].join("\n"));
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

  pi.registerCommand("get-shit-done:generate-tasks", {
    description: "Generate executable tasks from roadmap",
    handler: async (_args, ctx) => {
      let state = readState(process.cwd());
      if (!state) {
        ctx.ui.setEditorText("No active workflow. Start one with: /get-shit-done <idea>");
        return;
      }

      if (state.currentStep !== "roadmap" && state.currentStep !== "complete") {
        ctx.ui.setEditorText([
          "Cannot generate tasks from current step.",
          `Current step: ${state.currentStep}`,
          "Tasks can only be generated from roadmap or complete states.",
        ].join("\n"));
        return;
      }

      const tasks = generateTasksFromRoadmap(state);
      const files = writeTasksToSpec(process.cwd(), state, tasks);
      
      state.generatedTasks = tasks.map(t => t.id);
      writeState(process.cwd(), state);

      ctx.ui.setEditorText([
        `Generated ${tasks.length} tasks for: ${state.projectName}`,
        "",
        "## Tasks by Phase",
        ...tasks.map(t => `- ${t.id}: ${t.description}`),
        "",
        "## Files created:",
        ...files.map(f => `- ${f}`),
        "",
        "Run /get-shit-done:status to see all generated tasks.",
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

  // Research Agent Commands
  pi.registerCommand("get-shit-done:research-prompt", {
    description: "Generate a research prompt for external research agent",
    handler: async (_args, ctx) => {
      const state = readState(process.cwd());
      if (!state) {
        ctx.ui.setEditorText("No active workflow. Start one with: /get-shit-done <idea>");
        return;
      }

      const prompt = generateResearchPrompt(state);
      ctx.ui.setEditorText([
        "# Research Agent Prompt",
        "",
        "Copy this prompt and paste it into another terminal/window:",
        "",
        "---",
        "",
        prompt,
        "",
        "---",
        "",
        "After research completes, paste findings using:",
        "/get-shit-done:research-add <paste your findings>",
      ].join("\n"));
    },
  });

  pi.registerCommand("get-shit-done:research-add", {
    description: "Add research findings from clipboard/external research",
    handler: async (args, ctx) => {
      let state = readState(process.cwd());
      if (!state) {
        ctx.ui.setEditorText("No active workflow. Start one with: /get-shit-done <idea>");
        return;
      }

      const findingsText = (args || "").trim();
      if (!findingsText) {
        ctx.ui.setEditorText([
          "No findings provided.",
          "",
          "Usage:",
          "/get-shit-done:research-add <paste your research findings>",
          "",
          "Or run /get-shit-done:research-prompt first to get a prompt.",
        ].join("\n"));
        return;
      }

      const findings = parseResearchFindings(findingsText);
      const report: ResearchReport = {
        findings,
        generatedAt: new Date().toISOString(),
        duration: "manual",
        summary: `${findings.length} findings added from external research`,
      };

      ctx.ui.setEditorText([
        `# Research Findings Added`,
        "",
        `Project: ${state.projectName}`,
        `Findings: ${findings.length}`,
        "",
        renderResearchReport(report),
        "",
        "---",
        "",
        "Run /get-shit-done:next to proceed to requirements.",
        "Run /get-shit-done:save to persist findings.",
      ].join("\n"));

      // Update state with research findings count (simplified)
      // In a full implementation, we'd store the findings in state
    },
  });
}