import { readFileSync, existsSync, mkdirSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { join, basename } from "node:path";
import { createHash } from "node:crypto";

export type WorkflowStep = "init" | "questions" | "research" | "requirements" | "pending_approval" | "roadmap" | "complete";

export type WorkflowState = {
  projectName: string;
  slug: string;
  rawIdea: string;
  createdAt: string;
  updatedAt: string;
  currentStep: WorkflowStep;
  questions: string[];
  researchTracks: string[];
  requirements: string[];
  roadmap: { phase: string; outcome: string }[];
  specPath?: string;
  approvedRequirements: boolean;
  generatedTasks: string[];
};

export type StepTransition = {
  from: WorkflowStep;
  to: WorkflowStep;
  allowed: boolean;
};

const STATE_DIR = ".gsd";
const STATE_FILE = "state.json";

export function getGsdDir(cwd: string): string {
  return join(cwd, STATE_DIR);
}

export function getStatePath(cwd: string): string {
  return join(getGsdDir(cwd), STATE_FILE);
}

export function readState(cwd: string): WorkflowState | null {
  const file = getStatePath(cwd);
  if (!existsSync(file)) return null;
  try {
    return JSON.parse(readFileSync(file, "utf-8")) as WorkflowState;
  } catch {
    return null;
  }
}

export function writeState(cwd: string, state: WorkflowState): void {
  const dir = getGsdDir(cwd);
  mkdirSync(dir, { recursive: true });
  state.updatedAt = new Date().toISOString();
  writeFileSync(getStatePath(cwd), JSON.stringify(state, null, 2), "utf-8");
}

export function createInitialState(rawIdea: string): WorkflowState {
  const projectName = titleCaseFromIdea(rawIdea || "New Project");
  const slug = slugify(projectName);
  const now = new Date().toISOString();

  return {
    projectName,
    slug,
    rawIdea,
    createdAt: now,
    updatedAt: now,
    currentStep: "init",
    questions: DEFAULT_QUESTIONS,
    researchTracks: DEFAULT_RESEARCH_TRACKS,
    requirements: inferRequirements(rawIdea),
    roadmap: DEFAULT_ROADMAP,
    approvedRequirements: false,
    generatedTasks: [],
  };
}

export function transitionStep(state: WorkflowState, targetStep: WorkflowStep): StepTransition {
  const order: WorkflowStep[] = ["init", "questions", "research", "requirements", "pending_approval", "roadmap", "complete"];
  const currentIdx = order.indexOf(state.currentStep);
  const targetIdx = order.indexOf(targetStep);

  // Allow going forward or back one step, or jumping to completed steps
  // Special case: can only go to roadmap from pending_approval if approved
  let allowed = targetIdx <= currentIdx + 1 || targetIdx === currentIdx;
  
  if (targetStep === "roadmap" && state.currentStep === "pending_approval" && !state.approvedRequirements) {
    allowed = false;
  }

  return { from: state.currentStep, to: targetStep, allowed };
}

export function getSpecDir(cwd: string, slug: string): string {
  const date = new Date().toISOString().split("T")[0];
  return join(cwd, "context-os", "specs", `${date}-${slug}`);
}

export function writeSpecFile(cwd: string, slug: string, filename: string, content: string): string {
  const dir = getSpecDir(cwd, slug);
  mkdirSync(dir, { recursive: true });
  const filePath = join(dir, filename);
  writeFileSync(filePath, content, "utf-8");
  return filePath;
}

export function getSpecFiles(cwd: string, slug: string): string[] {
  const dir = getSpecDir(cwd, slug);
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter(f => statSync(join(dir, f)).isFile());
}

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

const DEFAULT_ROADMAP = [
  { phase: "Phase 1 — Discovery Setup", outcome: "Capture project context, goals, constraints, and reusable assets." },
  { phase: "Phase 2 — Research & Shaping", outcome: "Turn open questions into concrete implementation direction." },
  { phase: "Phase 3 — Requirements", outcome: "Lock the v1 scope, exclusions, and success criteria." },
  { phase: "Phase 4 — Roadmap", outcome: "Split the approved scope into executable phases." },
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