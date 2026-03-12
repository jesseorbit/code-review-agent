#!/usr/bin/env node

/**
 * 설치 스크립트
 *
 * 사용자의 ~/.claude/settings.json에 리뷰 에이전트 훅을 등록합니다.
 */

import * as fs from "fs";
import * as path from "path";
import * as os from "os";

const AGENT_DIR = path.resolve(__dirname, "..");
const REVIEW_SCRIPT = path.join(AGENT_DIR, "dist", "review-agent.js");
const SETTINGS_PATH = path.join(os.homedir(), ".claude", "settings.json");

interface HookEntry {
  type: string;
  command: string;
  timeout?: number;
  statusMessage?: string;
}

interface HookRule {
  matcher: string;
  hooks: HookEntry[];
}

interface Settings {
  hooks?: Record<string, HookRule[]>;
  [key: string]: unknown;
}

function main(): void {
  console.log("🔧 Code Review Agent 설치를 시작합니다...\n");

  // 1. 빌드 확인
  if (!fs.existsSync(REVIEW_SCRIPT)) {
    console.error("❌ 빌드가 필요합니다. 먼저 npm run build 를 실행하세요.");
    process.exit(1);
  }

  // 2. ~/.claude 디렉토리 확인
  const claudeDir = path.join(os.homedir(), ".claude");
  if (!fs.existsSync(claudeDir)) {
    fs.mkdirSync(claudeDir, { recursive: true });
  }

  // 3. 기존 settings.json 읽기
  let settings: Settings = {};
  if (fs.existsSync(SETTINGS_PATH)) {
    try {
      settings = JSON.parse(fs.readFileSync(SETTINGS_PATH, "utf-8"));
    } catch {
      console.log("⚠️  기존 settings.json 파싱 실패. 새로 생성합니다.");
    }
  }

  // 4. hooks 설정 추가
  if (!settings.hooks) {
    settings.hooks = {};
  }

  const reviewHook: HookEntry = {
    type: "command",
    command: `node "${REVIEW_SCRIPT}"`,
    timeout: 10,
    statusMessage: "코드 리뷰 중...",
  };

  // PostToolUse에 Edit|Write 매처 추가
  const hookKey = "PostToolUse";
  const existingRules = settings.hooks[hookKey] || [];

  // 이미 등록된 리뷰 훅이 있는지 확인
  const alreadyInstalled = existingRules.some((rule) =>
    rule.hooks?.some((h) => h.command?.includes("review-agent"))
  );

  if (alreadyInstalled) {
    console.log("✅ 이미 설치되어 있습니다. 설정을 업데이트합니다.\n");
    // 기존 훅 업데이트
    for (const rule of existingRules) {
      rule.hooks = rule.hooks.map((h) =>
        h.command?.includes("review-agent") ? reviewHook : h
      );
    }
  } else {
    existingRules.push({
      matcher: "Edit|Write",
      hooks: [reviewHook],
    });
  }

  settings.hooks[hookKey] = existingRules;

  // 5. 저장
  const backup = SETTINGS_PATH + ".backup";
  if (fs.existsSync(SETTINGS_PATH)) {
    fs.copyFileSync(SETTINGS_PATH, backup);
    console.log(`📄 기존 설정 백업: ${backup}`);
  }

  fs.writeFileSync(SETTINGS_PATH, JSON.stringify(settings, null, 2) + "\n");

  console.log(`✅ 훅 설정 완료: ${SETTINGS_PATH}`);
  console.log("\n🎉 설치 완료! Claude Code에서 코드를 편집하면 자동으로 리뷰가 실행됩니다.");
  console.log("\n설정 확인:");
  console.log("  - 훅 이벤트: PostToolUse (Edit, Write 도구 사용 후)");
  console.log("  - 분석 항목: 보안, 코드 품질, 스타일");
  console.log(`  - 스크립트: ${REVIEW_SCRIPT}`);
  console.log("\n제거하려면: npm run uninstall-hooks");
}

main();
