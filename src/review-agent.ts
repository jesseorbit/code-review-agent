#!/usr/bin/env node

/**
 * Code Review Agent — Claude Code Hook
 *
 * PostToolUse 훅으로 실행됩니다.
 * stdin으로 훅 입력(JSON)을 받아 코드를 분석하고,
 * 이슈가 있으면 stderr로 피드백을 출력합니다.
 */

import { analyzeCode, formatReport } from "./analyzer";
import * as fs from "fs";

interface HookInput {
  session_id: string;
  hook_event_name: string;
  tool_name: string;
  tool_input: {
    file_path?: string;
    content?: string;
    file_text?: string;
    new_string?: string;
    command?: string;
  };
}

async function readStdin(): Promise<string> {
  return new Promise((resolve) => {
    let data = "";
    process.stdin.setEncoding("utf8");
    process.stdin.on("data", (chunk) => (data += chunk));
    process.stdin.on("end", () => resolve(data));
  });
}

async function main(): Promise<void> {
  try {
    const raw = await readStdin();
    const input: HookInput = JSON.parse(raw);

    const filePath = input.tool_input?.file_path;
    if (!filePath) {
      process.exit(0);
    }

    // 편집된 파일의 현재 내용을 읽어서 분석
    let content: string;
    try {
      content = fs.readFileSync(filePath, "utf-8");
    } catch {
      // 파일을 읽을 수 없으면 (삭제된 경우 등) 패스
      process.exit(0);
    }

    const issues = analyzeCode(content, filePath);

    if (issues.length === 0) {
      process.exit(0);
    }

    const report = formatReport(issues, filePath);

    // stderr로 피드백 출력 → Claude에게 전달됨
    process.stderr.write(report + "\n");

    // 에러가 있으면 exit 2로 Claude에게 알림 (블로킹)
    const hasErrors = issues.some((i) => i.severity === "error");
    if (hasErrors) {
      process.exit(2);
    }

    // 경고/참고만 있으면 exit 0 (비블로킹)
    process.exit(0);
  } catch (err) {
    // 훅 자체 오류는 조용히 무시 (Claude 작업 방해 방지)
    process.exit(0);
  }
}

main();
