# Code Review Agent

Claude Code 훅 기반 실시간 코드 리뷰 에이전트입니다.
코드를 편집(Edit/Write)할 때마다 자동으로 보안, 품질, 스타일을 분석하고 피드백을 제공합니다.

## 설치

```bash
git clone https://github.com/jessesung/code-review-agent.git
cd code-review-agent
npm install
npm run setup
```

`npm run setup`은 TypeScript 빌드 후 `~/.claude/settings.json`에 훅을 자동 등록합니다.

## 동작 방식

```
코드 편집 (Edit/Write)
  ↓
PostToolUse 훅 트리거
  ↓
review-agent 실행 (패턴 분석)
  ↓
이슈 발견 시 Claude에게 피드백 전달
  ↓
🔴 오류 → Claude가 자동 수정 시도
🟡 경고 → 정보 표시 (작업 흐름 유지)
🔵 참고 → 정보 표시
```

## 검사 항목

### 보안

| 규칙 | 심각도 |
|------|--------|
| `eval()` 사용 | 🔴 오류 |
| `innerHTML` 직접 할당 (XSS) | 🔴 오류 |
| `document.write()` | 🔴 오류 |
| `child_process.exec()` (셸 인젝션) | 🔴 오류 |
| 하드코딩된 비밀값 (password, API key 등) | 🔴 오류 |
| SQL 문자열 연결 | 🔴 오류 |
| `new Function()` | 🟡 경고 |
| `Math.random()` (암호학적 용도) | 🟡 경고 |
| `dangerouslySetInnerHTML` | 🟡 경고 |

### 코드 품질

| 규칙 | 심각도 |
|------|--------|
| `debugger` 문 | 🔴 오류 |
| `console.log/debug/info` | 🟡 경고 |
| 빈 `catch` 블록 | 🟡 경고 |
| `any` 타입 사용 (TS) | 🟡 경고 |
| `@ts-ignore` / `@ts-nocheck` | 🟡 경고 |
| FIXME / HACK 주석 | 🟡 경고 |
| 중첩 깊이 > 4단계 | 🟡 경고 |
| 파일 길이 > 300줄 | 🟡 경고 |
| TODO 주석 | 🔵 참고 |
| `.then()` without `.catch()` | 🔵 참고 |

### 스타일

| 규칙 | 심각도 |
|------|--------|
| `var` 사용 | 🟡 경고 |
| `==` / `!=` (느슨한 비교) | 🟡 경고 |
| 줄 길이 > 120자 | 🔵 참고 |

## 명령어

```bash
npm run setup              # 빌드 + 훅 설치 (처음 한 번)
npm run build              # 규칙 수정 후 재빌드
npm run install-hooks      # 훅만 재등록
npm run uninstall-hooks    # 훅 제거
```

## 커스터마이징

`src/rules.ts`에서 규칙을 추가/수정/삭제할 수 있습니다.

```typescript
{
  pattern: /your-pattern/g,
  severity: "error" | "warning" | "info",
  category: "security" | "quality" | "style",
  message: "피드백 메시지",
  fileTypes: [".ts", ".js"],  // 선택: 특정 파일만 적용
}
```

수정 후 `npm run build`로 재빌드하면 바로 적용됩니다.

## 제거

```bash
npm run uninstall-hooks
```

## 지원 언어

TypeScript, JavaScript, Python, Go, Rust, Java, Ruby, PHP, C/C++, C#, Swift, Kotlin, Scala, Shell

## 라이선스

ISC
