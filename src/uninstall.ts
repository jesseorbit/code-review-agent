#!/usr/bin/env node

/**
 * 제거 스크립트
 *
 * ~/.claude/settings.json에서 리뷰 에이전트 훅을 제거합니다.
 */

import * as fs from "fs";
import * as path from "path";
import * as os from "os";

const SETTINGS_PATH = path.join(os.homedir(), ".claude", "settings.json");

function main(): void {
  console.log("🔧 Code Review Agent 제거를 시작합니다...\n");

  if (!fs.existsSync(SETTINGS_PATH)) {
    console.log("ℹ️  settings.json이 없습니다. 이미 제거된 상태입니다.");
    return;
  }

  const settings = JSON.parse(fs.readFileSync(SETTINGS_PATH, "utf-8"));

  if (!settings.hooks?.PostToolUse) {
    console.log("ℹ️  등록된 훅이 없습니다.");
    return;
  }

  // review-agent 관련 훅 제거
  settings.hooks.PostToolUse = settings.hooks.PostToolUse.filter(
    (rule: { hooks: Array<{ command?: string }> }) =>
      !rule.hooks?.some((h) => h.command?.includes("review-agent"))
  );

  if (settings.hooks.PostToolUse.length === 0) {
    delete settings.hooks.PostToolUse;
  }

  if (Object.keys(settings.hooks).length === 0) {
    delete settings.hooks;
  }

  fs.writeFileSync(SETTINGS_PATH, JSON.stringify(settings, null, 2) + "\n");

  console.log("✅ 리뷰 에이전트 훅이 제거되었습니다.");
}

main();
