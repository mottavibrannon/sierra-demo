# Code Review Slash Command

## Usage

Type the slash command:

```
/review
```

Or specify a file:

```
/review src/app/page.tsx
```

You can also use natural language:
- "Review my code"
- "Do a staff-level code review"
- "Review this file for production readiness"

## What It Does

The `/review` command triggers a comprehensive staff-level code review that provides:

- **Stack-ranked feedback** (P0-P3 priorities)
- **Actionable recommendations** with specific fixes
- **Production-focused** analysis
- **Pragmatic guidance** (not pedantic)

## Priority Levels

- **P0 (Critical)**: Security, data loss, crashes, performance blockers
- **P1 (High)**: UX issues, scalability concerns, maintainability problems  
- **P2 (Medium)**: Code quality improvements, edge cases, optimizations
- **P3 (Low)**: Nice-to-haves, refactoring opportunities, documentation

## Example

```
You: /review

AI: [Provides prioritized feedback with P0-P3 rankings, actionable recommendations, and summary]
```

## Files

- `review-command.mdc` - The slash command handler (always applies)
- `staff-code-review.mdc` - Detailed review guidelines (reference)
