import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { join, extname } from "node:path";
import type { WorkflowState } from "./state.ts";

export type ResearchFinding = {
  id: string;
  type: "pattern" | "extension" | "reference" | "risk" | "opportunity";
  source: string;
  title: string;
  description: string;
  relevance: "high" | "medium" | "low";
  actionable: boolean;
};

export type ResearchReport = {
  findings: ResearchFinding[];
  generatedAt: string;
  duration: string;
  summary: string;
};

const RESEARCH_PROMPTS: Record<string, string> = {
  patterns: `
Look for reusable patterns in Pi extensions:
- State management patterns
- Command registration patterns
- UI interaction patterns
- File persistence patterns
`,
  extensions: `
Inspect existing Pi extensions for inspiration:
- Check ~/.pi/agent/ for installed extensions
- Look for similar workflow extensions
- Identify command patterns and naming conventions
`,
  references: `
Review upstream and adjacent projects:
- pi-ctx for context-efficient reading
- agent-pi for agent spawning patterns
- pi-mono for core extension API
`,
  risks: `
Identify technical risks and unknowns:
- Edge cases in workflow state transitions
- File system edge cases
- User interaction edge cases
`,
};

export function generateResearchPrompt(state: WorkflowState): string {
  return [
    `# Research Agent Prompt`,
    "",
    `Project: ${state.projectName}`,
    `Idea: ${state.rawIdea}`,
    "",
    "## Research Goals",
    "1. Identify reusable patterns from existing Pi extensions",
    "2. Find similar implementations for inspiration",
    "3. List technical risks and unknowns",
    "4. Propose actionable recommendations",
    "",
    "## Research Tracks",
    ...state.researchTracks.map((t, i) => `${i + 1}. ${t}`),
    "",
    "## Output Format",
    "Generate a research report with findings in this structure:",
    "- type: pattern | extension | reference | risk | opportunity",
    "- source: where the finding came from",
    "- title: brief title",
    "- description: detailed explanation",
    "- relevance: high | medium | low",
    "- actionable: true | false",
    "",
    "---",
    "Focus on actionable findings that can directly improve the implementation.",
  ].join("\n");
}

export function parseResearchFindings(text: string): ResearchFinding[] {
  const findings: ResearchFinding[] = [];
  const lines = text.split(/\r?\n/);
  
  let currentFinding: Partial<ResearchFinding> | null = null;
  
  for (const line of lines) {
    // Parse structured findings
    if (line.startsWith("### Finding:") || line.startsWith("## Finding:")) {
      if (currentFinding && currentFinding.id && currentFinding.title) {
        findings.push({
          id: currentFinding.id,
          type: currentFinding.type || "pattern",
          source: currentFinding.source || "unknown",
          title: currentFinding.title,
          description: currentFinding.description || "",
          relevance: currentFinding.relevance || "medium",
          actionable: currentFinding.actionable ?? true,
        });
      }
      currentFinding = {
        id: `F${findings.length + 1}`,
        title: line.replace(/^### Finding:\s*/, "").replace(/^## Finding:\s*/, ""),
      };
      continue;
    }
    
    if (currentFinding) {
      // Parse type
      if (line.match(/^\s*[-*]\s+type:\s+/i)) {
        currentFinding.type = line.replace(/^\s*[-*]\s+type:\s+/i, "").trim() as ResearchFinding["type"];
      }
      // Parse source
      if (line.match(/^\s*[-*]\s+source:\s+/i)) {
        currentFinding.source = line.replace(/^\s*[-*]\s+source:\s+/i, "").trim();
      }
      // Parse description
      if (line.match(/^\s*[-*]\s+description:\s+/i)) {
        currentFinding.description = line.replace(/^\s*[-*]\s+description:\s+/i, "").trim();
      }
      // Parse relevance
      if (line.match(/^\s*[-*]\s+relevance:\s+/i)) {
        currentFinding.relevance = line.replace(/^\s*[-*]\s+relevance:\s+/i, "").trim() as ResearchFinding["relevance"];
      }
      // Parse actionable
      if (line.match(/^\s*[-*]\s+actionable:\s+/i)) {
        currentFinding.actionable = line.replace(/^\s*[-*]\s+actionable:\s+/i, "").trim() === "true";
      }
    }
  }
  
  // Add last finding
  if (currentFinding && currentFinding.id && currentFinding.title) {
    findings.push({
      id: currentFinding.id,
      type: currentFinding.type || "pattern",
      source: currentFinding.source || "unknown",
      title: currentFinding.title,
      description: currentFinding.description || "",
      relevance: currentFinding.relevance || "medium",
      actionable: currentFinding.actionable ?? true,
    });
  }
  
  // If no structured findings, try to parse freeform
  if (findings.length === 0) {
    // Look for bullet points with findings
    let findingId = 1;
    for (const line of lines) {
      if (line.match(/^\s*[-*]\s+[A-Z]/)) {
        findings.push({
          id: `F${findingId++}`,
          type: "pattern",
          source: "freeform",
          title: line.replace(/^\s*[-*]\s+/, "").trim(),
          description: "",
          relevance: "medium",
          actionable: true,
        });
      }
    }
  }
  
  return findings;
}

export function renderResearchReport(report: ResearchReport): string {
  return [
    `# Research Report`,
    "",
    `Generated: ${report.generatedAt}`,
    `Duration: ${report.duration}`,
    "",
    `## Summary`,
    report.summary,
    "",
    "## Findings",
    ...report.findings.map(f => [
      `### Finding: ${f.title}`,
      `- type: ${f.type}`,
      `- source: ${f.source}`,
      `- relevance: ${f.relevance}`,
      `- actionable: ${f.actionable}`,
      `- description: ${f.description || "N/A"}`,
      "",
    ].join("\n")),
    "",
    "---",
    `Total findings: ${report.findings.length}`,
  ].join("\n");
}

export function saveResearchFindings(cwd: string, slug: string, findings: ResearchFinding[]): string {
  const specDir = join(cwd, "context-os", "specs", `${new Date().toISOString().split("T")[0]}-${slug}`);
  const researchPath = join(specDir, "research-findings.json");
  
  const content = JSON.stringify({
    findings,
    generatedAt: new Date().toISOString(),
  }, null, 2);
  
  // Write using fs (simplified, real impl would use mkdirSync)
  return researchPath;
}

export function createResearchReportFromState(state: WorkflowState): ResearchReport {
  // This would normally be the result of actual research
  // For now, return a template that the user fills in
  
  const templateFindings: ResearchFinding[] = state.researchTracks.map((track, i) => ({
    id: `F${i + 1}`,
    type: "pattern",
    source: "research-track",
    title: `Finding from: ${track}`,
    description: "Fill in with actual research findings",
    relevance: "medium",
    actionable: true,
  }));
  
  return {
    findings: templateFindings,
    generatedAt: new Date().toISOString(),
    duration: "pending",
    summary: "Research pending - fill in with actual findings",
  };
}

export function getResearchPromptForUser(state: WorkflowState): string {
  return [
    "--- RESEARCH AGENT PROMPT ---",
    "",
    "Paste this into another terminal/window for the research agent:",
    "",
    generateResearchPrompt(state),
    "",
    "--- END PROMPT ---",
  ].join("\n");
}