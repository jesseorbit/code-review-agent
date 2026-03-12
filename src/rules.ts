// ─── 리뷰 규칙 정의 ───

export type Severity = "error" | "warning" | "info";

export interface ReviewIssue {
  severity: Severity;
  category: "security" | "quality" | "style";
  message: string;
  line?: number;
}

export interface Rule {
  pattern: RegExp;
  severity: Severity;
  category: "security" | "quality" | "style";
  message: string;
  fileTypes?: string[];
}

// ─── 보안 규칙 ───
const securityRules: Rule[] = [
  {
    pattern: /eval\s*\(/g,
    severity: "error",
    category: "security",
    message: "eval() 사용은 코드 인젝션 위험이 있습니다. Function() 또는 다른 대안을 사용하세요.",
  },
  {
    pattern: /innerHTML\s*=/g,
    severity: "error",
    category: "security",
    message: "innerHTML 직접 할당은 XSS 취약점을 유발합니다. textContent 또는 DOMPurify를 사용하세요.",
  },
  {
    pattern: /document\.write\s*\(/g,
    severity: "error",
    category: "security",
    message: "document.write()는 XSS 위험이 있고 성능을 저하시킵니다.",
  },
  {
    pattern: /child_process\.exec\s*\(/g,
    severity: "error",
    category: "security",
    message: "exec()는 셸 인젝션 위험이 있습니다. execFile() 또는 spawn()을 사용하세요.",
  },
  {
    pattern: /new\s+Function\s*\(/g,
    severity: "warning",
    category: "security",
    message: "new Function()은 eval과 유사한 위험이 있습니다. 동적 코드 생성을 피하세요.",
  },
  {
    pattern: /(?:password|secret|api_?key|token)\s*[:=]\s*["'][^"']+["']/gi,
    severity: "error",
    category: "security",
    message: "하드코딩된 비밀값이 감지되었습니다. 환경 변수를 사용하세요.",
  },
  {
    pattern: /https?:\/\/[^\s"'`]+/g,
    severity: "info",
    category: "security",
    message: "하드코딩된 URL이 감지되었습니다. 환경 변수 또는 설정 파일 사용을 고려하세요.",
    fileTypes: [".ts", ".js", ".tsx", ".jsx"],
  },
  {
    pattern: /Math\.random\s*\(\)/g,
    severity: "warning",
    category: "security",
    message: "Math.random()은 암호학적으로 안전하지 않습니다. 보안 용도라면 crypto.randomUUID()를 사용하세요.",
  },
  {
    pattern: /SELECT\s+.*\s+FROM\s+.*\+\s*[`'"]/gi,
    severity: "error",
    category: "security",
    message: "SQL 쿼리에 문자열 연결이 감지되었습니다. 파라미터화된 쿼리를 사용하세요.",
  },
  {
    pattern: /dangerouslySetInnerHTML/g,
    severity: "warning",
    category: "security",
    message: "dangerouslySetInnerHTML 사용 시 입력값을 반드시 살균(sanitize)하세요.",
  },
  {
    pattern: /\.env[^.]/g,
    severity: "info",
    category: "security",
    message: ".env 파일 참조가 감지되었습니다. .gitignore에 포함되어 있는지 확인하세요.",
  },
];

// ─── 코드 품질 규칙 ───
const qualityRules: Rule[] = [
  {
    pattern: /console\.(log|debug|info)\s*\(/g,
    severity: "warning",
    category: "quality",
    message: "디버깅용 console 출력이 남아있습니다. 프로덕션 전에 제거하거나 로거를 사용하세요.",
  },
  {
    pattern: /\/\/\s*TODO/gi,
    severity: "info",
    category: "quality",
    message: "TODO 주석이 있습니다. 완료 후 제거하세요.",
  },
  {
    pattern: /\/\/\s*FIXME/gi,
    severity: "warning",
    category: "quality",
    message: "FIXME 주석이 있습니다. 수정이 필요한 코드입니다.",
  },
  {
    pattern: /\/\/\s*HACK/gi,
    severity: "warning",
    category: "quality",
    message: "HACK 주석이 있습니다. 임시 해결책을 리팩토링하세요.",
  },
  {
    pattern: /any(?:\s|;|,|\)|\])/g,
    severity: "warning",
    category: "quality",
    message: "any 타입 사용이 감지되었습니다. 구체적인 타입을 지정하세요.",
    fileTypes: [".ts", ".tsx"],
  },
  {
    pattern: /(@ts-ignore|@ts-nocheck)/g,
    severity: "warning",
    category: "quality",
    message: "TypeScript 검사를 무시하고 있습니다. 타입 오류를 수정하는 것이 좋습니다.",
    fileTypes: [".ts", ".tsx"],
  },
  {
    pattern: /catch\s*\(\s*\w*\s*\)\s*\{\s*\}/g,
    severity: "warning",
    category: "quality",
    message: "빈 catch 블록이 있습니다. 에러를 로깅하거나 적절히 처리하세요.",
  },
  {
    pattern: /\.then\s*\([^)]*\)\s*(?!\.catch)/g,
    severity: "info",
    category: "quality",
    message: "Promise에 .catch()가 없습니다. 에러 처리를 추가하거나 async/await를 사용하세요.",
  },
  {
    pattern: /debugger\s*;?/g,
    severity: "error",
    category: "quality",
    message: "debugger 문이 남아있습니다. 반드시 제거하세요.",
  },
  {
    pattern: /setTimeout\s*\([^,]+,\s*0\s*\)/g,
    severity: "info",
    category: "quality",
    message: "setTimeout(..., 0) 대신 queueMicrotask() 또는 Promise.resolve()를 고려하세요.",
  },
];

// ─── 스타일 규칙 ───
const styleRules: Rule[] = [
  {
    pattern: /var\s+/g,
    severity: "warning",
    category: "style",
    message: "var 대신 const 또는 let을 사용하세요.",
    fileTypes: [".ts", ".tsx", ".js", ".jsx"],
  },
  {
    pattern: /==(?!=)/g,
    severity: "warning",
    category: "style",
    message: "느슨한 동등 비교(==)보다 엄격한 비교(===)를 사용하세요.",
    fileTypes: [".ts", ".tsx", ".js", ".jsx"],
  },
  {
    pattern: /!=(?!=)/g,
    severity: "warning",
    category: "style",
    message: "느슨한 비교(!=)보다 엄격한 비교(!==)를 사용하세요.",
    fileTypes: [".ts", ".tsx", ".js", ".jsx"],
  },
  {
    pattern: /function\s+\w+\s*\([^)]*\)\s*\{/g,
    severity: "info",
    category: "style",
    message: "함수 선언 대신 화살표 함수를 고려하세요 (컨텍스트에 따라 선택).",
    fileTypes: [".ts", ".tsx", ".js", ".jsx"],
  },
];

export const allRules: Rule[] = [
  ...securityRules,
  ...qualityRules,
  ...styleRules,
];
