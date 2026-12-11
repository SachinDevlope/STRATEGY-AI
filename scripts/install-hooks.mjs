// Runs on `npm install` (the "prepare" script): points git at .githooks.
// Does nothing on CI or Vercel, or outside a git checkout.
import { execFileSync } from "node:child_process";

if (process.env.CI || process.env.VERCEL) process.exit(0);

try {
  execFileSync("git", ["rev-parse", "--is-inside-work-tree"], { stdio: "ignore" });
  execFileSync("git", ["config", "core.hooksPath", ".githooks"], { stdio: "ignore" });
  console.log("Git hooks enabled (.githooks).");
} catch {
  // Not a git checkout, or git isn't installed: nothing to set up.
}
