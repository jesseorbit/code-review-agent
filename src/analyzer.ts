import { allRules, ReviewIssue, Rule } from "./rules";
import * as path from "path";

// ─── 라인 길이 검사 ───
function checkLineLength(
  lines: string[],
  maxLength: number = 120
): ReviewIssue[] {
  const issues: ReviewIssue[] = [];
  lines.forEach((line, i) => {
    if (line.length > maxLength) {
      issues.push({
        severity: "info",
        category: "style",
        message: `${i + 1}번 줄이 ${line.length}자입니다 (최대 ${maxLength}자 권장).`,
        line: i + 1,
      });
    }
  });
  return issues;
}

// ─── 함수 복잡도 검사 (중첩 깊이) ───
function checkNestingDepth(
  lines: string[],
  maxDepth: number = 4
): ReviewIssue[] {
  const issues: ReviewIssue[] = [];
  let depth = 0;
  let maxReached = 0;
  let maxLine = 0;

  lines.forEach((line, i) => {
    const opens = (line.match(/{/g) || []).length;
    const closes = (line.match(/}/g) || []).length;
    depth += opens - closes;
    if (depth > maxReached) {
      maxReached = depth;
      maxLine = i + 1;
    }
  });

  if (maxReached > maxDepth) {
    issues.push({
      severity: "warning",
      category: "quality",
      message: `중첩 깊이가 ${maxReached}단계입니다 (${maxLine}번 줄 근처). 함수 분리를 고려하세요.`,
      line: maxLine,
    });
  }

  return issues;
}

// ─── 파일 길이 검사 ───
function checkFileLength(lines: string[]): ReviewIssue[] {
  const issues: ReviewIssue[] = [];
  if (lines.length > 300) {
    issues.push({
      severity: "warning",
      category: "quality",
      message: `파일이 ${lines.length}줄입니다. 300줄 이하로 분리하는 것을 권장합니다.`,
    });
  }
  return issues;
}

// ─── 패턴 기반 규칙 검사 ───
function checkPatternRules(
  content: string,
  filePath: string,
  lines: string[]
): ReviewIssue[] {
  const issues: ReviewIssue[] = [];
  const ext = path.extname(filePath);

  for (const rule of allRules) {
    if (rule.fileTypes && !rule.fileTypes.includes(ext)) {
      continue;
    }

    const regex = new RegExp(rule.pattern.source, rule.pattern.flags);
    let match: RegExpExecArray | null;

    while ((match = regex.exec(content)) !== null) {
      // 해당 매치가 몇 번째 줄인지 계산
      const lineNum =
        content.substring(0, match.index).split("\n").length;

      issues.push({
        severity: rule.severity,
        category: rule.category,
        message: rule.message,
        line: lineNum,
      });
    }
  }

  return issues;
}

// ─── 메인 분석 함수 ───
export function analyzeCode(
  content: string,
  filePath: string
): ReviewIssue[] {
  const lines = content.split("\n");
  const issues: ReviewIssue[] = [];

  // 코드 파일만 분석 (설정 파일, 이미지 등 제외)
  const codeExtensions = [
    ".ts", ".tsx", ".js", ".jsx", ".py",
    ".go", ".rs", ".java", ".rb", ".php",
    ".c", ".cpp", ".h", ".hpp", ".cs",
    ".swift", ".kt", ".scala", ".sh", ".bash",
  ];

  const ext = path.extname(filePath);
  if (!codeExtensions.includes(ext)) {
    return [];
  }

  issues.push(...checkPatternRules(content, filePath, lines));
  issues.push(...checkLineLength(lines));
  issues.push(...checkNestingDepth(lines));
  issues.push(...checkFileLength(lines));

  return issues;
}

// ─── 결과 포맷팅 ───
export function formatReport(
  issues: ReviewIssue[],
  filePath: string
): string {
  if (issues.length === 0) {
    return "";
  }

  const errors = issues.filter((i) => i.severity === "error");
  const warnings = issues.filter((i) => i.severity === "warning");
  const infos = issues.filter((i) => i.severity === "info");

  const lines: string[] = [];
  lines.push(`\n📋 코드 리뷰: ${path.basename(filePath)}`);
  lines.push("─".repeat(50));

  if (errors.length > 0) {
    lines.push(`\n🔴 오류 (${errors.length}건)`);
    errors.forEach((e) => {
      const loc = e.line ? ` (${e.line}줄)` : "";
      lines.push(`  [${e.category}]${loc} ${e.message}`);
    });
  }

  if (warnings.length > 0) {
    lines.push(`\n🟡 경고 (${warnings.length}건)`);
    warnings.forEach((w) => {
      const loc = w.line ? ` (${w.line}줄)` : "";
      lines.push(`  [${w.category}]${loc} ${w.message}`);
    });
  }

  if (infos.length > 0) {
    lines.push(`\n🔵 참고 (${infos.length}건)`);
    infos.forEach((info) => {
      const loc = info.line ? ` (${info.line}줄)` : "";
      lines.push(`  [${info.category}]${loc} ${info.message}`);
    });
  }

  lines.push("");
  lines.push(
    `합계: 🔴${errors.length} 🟡${warnings.length} 🔵${infos.length}`
  );

  return lines.join("\n");
}
