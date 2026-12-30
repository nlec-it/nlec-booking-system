import { readFileSync } from "node:fs";
import path from "node:path";
import { marked } from "marked";

// The guides live as Markdown in content/help/ so the same text can be
// published to NLEC BookStack. The /help pages have no dynamic data, so Next
// renders them at build time and this file read happens during the build.
export function renderGuide(name: "user-guide" | "admin-guide" | "first-sign-in"): string {
  const md = readFileSync(path.join(process.cwd(), "content", "help", `${name}.md`), "utf8");
  return marked.parse(md, { async: false });
}
