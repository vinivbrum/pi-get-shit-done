import type { ExtensionAPI } from "@mariozechner/pi-coding-agent";

export default function (pi: ExtensionAPI) {
  pi.registerCommand("get-shit-done", {
    description: "Start the Pi-native Get Shit Done workflow",
    handler: async (_args, ctx) => {
      ctx.ui.setEditorText([
        "Pi Get Shit Done",
        "",
        "Planned flow:",
        "1. Questions",
        "2. Research",
        "3. Requirements",
        "4. Roadmap",
        "",
        "This is the initial bootstrap command stub.",
      ].join("\n"));
    },
  });
}
