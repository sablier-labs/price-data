import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const cli = fileURLToPath(new URL("../fetch-crypto.ts", import.meta.url));
const failureSummary =
  /PROCESSING SUMMARY.*Failed: 1.*COINGECKO_API_KEY environment variable is not set/su;

for (const [mode, args] of [
  ["recent-days", ["--recent-days", "1"]],
  ["monthly", []],
] as const) {
  test(`${mode} fetch reports per-coin failures and exits nonzero`, () => {
    const result = spawnSync(
      process.execPath,
      ["--import", "tsx", cli, "--currency", "ETH", ...args],
      {
        encoding: "utf8",
        env: { ...process.env, COINGECKO_API_KEY: "", FORCE_COLOR: "0" },
      }
    );

    assert.equal(result.status, 1, result.stderr);
    assert.match(result.stdout, failureSummary);
  });
}
