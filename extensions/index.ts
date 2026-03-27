import type { ExtensionAPI } from "@mariozechner/pi-coding-agent";

type StepKey = "questions" | "research" | "requirements" | "roadmap";

type WorkflowState = {
  projectName: string;
  rawIdea: string;
  questions: string[];
  researchTracks: string[];
  requirements: string[];
  roadmap: { phase: string; outcome: string }[];
};

const DEFAULT_QUESTIONS = [
  "What exact problem are we solving?",
  "Who is the primary user?",
  "What must be true for v1 to feel successful?",
  "What existing code, extension, or workflow can we reuse?",
  "What is explicitly out of scope for v1?",
];

const DEFAULT_RESEARCH_TRACKS = [
  "Inspect existing Pi extensions and reusable patterns",
  "Review adjacent projects or upstream workflow references",
  "Identify UX expectations, commands, and orchestration constraints",
  "List technical risks, unknowns, and implementation shortcuts",
];

function slugify(input: string) {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "new-project";
}

function titleCaseFromIdea(input: string) {
  const cleaned = input.trim();
  if (!cleaned) return "New Project";
  const short = cleaned.split(/[.!?\n]/)[0].trim();
  return short.length > 72 ? `${short.slice(0, 69)}...` : short;
}

function inferRequirements(idea: string): string[] {
  const base = [
    "Capture the project idea and initialization context in a durable planning artifact",
    "Guide the user through structured clarification questions before implementation",
    "Summarize research inputs, reusable code, and known constraints",
    "Produce a concise v1 requirements list with explicit out-of-scope items",
    "Generate a phased roadmap ready for planning or execution",
  ];

  if (/pi|extension|slash command|command/i.test(idea)) {
    base.unshift("Register or define the primary Pi command and user entrypoint for the workflow");
  }

  if (/research/i.test(idea)) {
    base.push("Support a research-first step before locking requirements and roadmap");
  }

  return Array.from(new Set(base));
}

function inferRoadmap(requirements: string[]): { phase: string; outcome: string }[] {
  const defaults = [
    {
      phase: "Phase 1 — Discovery Setup",
      outcome: "Capture project context, goals, constraints, and reusable assets.",
    },
    {
      phase: "Phase 2 — Research & Shaping",
      outcome: "Turn open questions into concrete implementation direction.",
    },
    {
      phase: "Phase 3 — Requirements",
      outcome: "Lock the v1 scope, exclusions, and success criteria.",
    },
    {
      phase: "Phase 4 — Roadmap",
      outcome: "Split the approved scope into executable phases.",
    },
  ];

  if (requirements.length <= 3) return defaults.slice(0, 3);
  return defaults;
}

function buildWorkflowState(args: string): WorkflowState {
  const rawIdea = args.trim();
  const projectName = titleCaseFromIdea(rawIdea || "New Project");
  const requirements = inferRequirements(rawIdea);

  return {
    projectName,
    rawIdea,
    questions: DEFAULT_QUESTIONS,
    researchTracks: DEFAULT_RESEARCH_TRACKS,
    requirements,
    roadmap: inferRoadmap(requirements),
  };
}

function renderHelp() {
  return [
    "Pi Get Shit Done",
    "",
    "Primary command:",
    "- /get-shit-done <project idea>",
    "",
    "Optional helpers:",
    "- /get-shit-done:help",
    "- /get-shit-done:questions <project idea>",
    "- /get-shit-done:research <project idea>",
    "- /get-shit-done:requirements <project idea>",
    "- /get-shit-done:roadmap <project idea>",
    "",
    "Examples:",
    "- /get-shit-done Build a Pi-native framework for questions → research → requirements → roadmap",
    "- /get-shit-done:requirements Create an extension that guides project initialization",
  ].join("\n");
}

function renderStep(step: StepKey, state: WorkflowState) {
  const sections: Record<StepKey, string[]> = {
    questions: [
      `# ${state.projectName}`,
      "",
      "## Questions",
      ...state.questions.map((question, index) => `${index + 1}. ${question}`),
      "",
      "## User idea",
      state.rawIdea || "Describe the project idea here.",
    ],
    research: [
      `# ${state.projectName}`,
      "",
      "## Research Tracks",
      ...state.researchTracks.map((item, index) => `- [ ] R${index + 1}: ${item}`),
      "",
      "## Reuse Candidates",
      "- Existing Pi extensions",
      "- Prior specs / planning docs",
      "- UX patterns from adjacent workflows",
    ],
    requirements: [
      `# ${state.projectName}`,
      "",
      "## Draft Requirements",
      ...state.requirements.map((item, index) => `- [ ] REQ-${index + 1}: ${item}`),
      "",
      "## Out of Scope",
      "- [ ] Full end-to-end autonomous execution unless explicitly approved",
      "- [ ] Nice-to-have polish before the core flow works",
    ],
    roadmap: [
      `# ${state.projectName}`,
      "",
      "## Draft Roadmap",
      ...state.roadmap.flatMap((item, index) => [
        `### ${index + 1}. ${item.phase}`,
        item.outcome,
        "",
      ]),
      "## Next Step",
      "Convert each phase into implementation tasks once the requirements are approved.",
    ],
  };

  return sections[step].join("\n");
}

function renderFullWorkflow(state: WorkflowState) {
  const specSlug = slugify(state.projectName);

  return [
    `# ${state.projectName}`,
    "",
    "Pi-native Get Shit Done workflow draft",
    "",
    "## Suggested spec folder",
    `context-os/specs/<date>-${specSlug}/`,
    "",
    "## 1. Questions",
    ...state.questions.map((question, index) => `${index + 1}. ${question}`),
    "",
    "## 2. Research",
    ...state.researchTracks.map((item, index) => `- [ ] R${index + 1}: ${item}`),
    "",
    "## 3. Requirements",
    ...state.requirements.map((item, index) => `- [ ] REQ-${index + 1}: ${item}`),
    "",
    "## 4. Roadmap",
    ...state.roadmap.flatMap((item, index) => [
      `### ${index + 1}. ${item.phase}`,
      item.outcome,
      "",
    ]),
    "## Raw Idea",
    state.rawIdea || "Describe the project idea here.",
    "",
    "## Notes",
    "- This v1 command produces a structured planning draft inside the editor.",
    "- Next iterations can persist files, orchestrate subcommands, and integrate deeper Pi-native UX.",
  ].join("\n");
}

function registerStepCommand(pi: ExtensionAPI, step: StepKey) {
  pi.registerCommand(`get-shit-done:${step}`, {
    description: `Generate the ${step} section for a project idea`,
    handler: async (args, ctx) => {
      const state = buildWorkflowState(args || "");
      ctx.ui.setEditorText(renderStep(step, state));
    },
  });
}

export default function (pi: ExtensionAPI) {
  pi.registerCommand("get-shit-done", {
    description: "Generate a Pi-native project initialization draft from a raw idea",
    handler: async (args, ctx) => {
      if (!args?.trim()) {
        ctx.ui.setEditorText([
          renderHelp(),
          "",
          "Tip: pass a short project idea after the command to generate a planning draft.",
        ].join("\n"));
        return;
      }

      const state = buildWorkflowState(args);
      ctx.ui.setEditorText(renderFullWorkflow(state));
    },
  });

  pi.registerCommand("get-shit-done:help", {
    description: "Show usage for the Pi Get Shit Done commands",
    handler: async (_args, ctx) => {
      ctx.ui.setEditorText(renderHelp());
    },
  });

  registerStepCommand(pi, "questions");
  registerStepCommand(pi, "research");
  registerStepCommand(pi, "requirements");
  registerStepCommand(pi, "roadmap");
}
