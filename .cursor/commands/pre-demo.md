# Pre-Demo Review

I'm about to demo this project. Review the entire codebase and flag issues I should fix or be prepared to discuss. Check:

## Must-Fix Before Demo

- Any runtime errors, broken imports, or components that will crash
- Console warnings that will be visible in browser dev tools
- Hardcoded dummy data that should have been replaced with real logic
- Broken streaming — verify the SSE connection works end-to-end
- Any TODO comments I left that indicate unfinished work

## Code Review Talking Points

Scan the code and identify what I should proactively raise during the "joint code review" portion:

- Places where I took shortcuts for speed (in-memory storage, no error boundaries, no input validation)
- Functions that are too long or doing too many things
- Missing error handling on fetch calls or LLM responses
- Any prop drilling that could be cleaned up with context
- Type safety gaps (uses of `any`, missing interfaces)
- Hardcoded values that should be config/env vars in production

For each issue, give me:

1. The file and line
2. What I'd say about it in a review: "If I were pushing this to production, I'd..."
3. How I'd fix it (briefly)

## Production Discussion Prep

This section prepares me for a **30-minute** path-to-production conversation. Do not just list topic headers — give me specific, concrete talking points I can say out loud.

For each of the following areas, provide:

- **What I'd do first** (the immediate next step if this were going to production tomorrow)
- **What the mature version looks like** (the long-term architecture)
- **A specific technical detail** that shows depth (e.g., a caching strategy, a specific metric, a failure mode)

Areas to cover:

1. **Database and persistence** — what data model, what store, what migrations look like
2. **Authentication and authorization** — who can access what, session management approach
3. **Error handling and observability** — what I'd log, what I'd alert on, what dashboards I'd build
4. **Scaling the LLM integration** — rate limiting strategy, request queuing, caching repeated queries, fallback models, cost controls, latency budgets
5. **Testing strategy** — what I'd test first, how I'd test LLM outputs (evals, golden sets), integration vs unit split
6. **Metrics and iteration** — what success metrics I'd track, how I'd A/B test changes, how I'd know if the feature is working

## Final Demo Readiness Gate

Give me a strict **go / no-go** call at the end:

- **Go**: safe to demo now, with a short "watch-outs" list
- **No-go**: not safe to demo yet, with the top 1-3 fixes in priority order

**Time-awareness rule:** If there are more than 3 must-fix issues, explicitly rank them by demo visibility and tell me which ones to skip. Do not imply I should fix everything — tell me what to cut. A demo with one rough edge is infinitely better than a demo that crashes because I was fixing a cosmetic issue when I ran out of time.

Then provide:

1. **10-minute fix plan** (only the highest-impact issues — be ruthless about what to cut)
2. **Fallback demo path** if those fixes are not possible in time
3. A prompt to run next: **`/demo-script`** after this review is clean

## Output Style

- Keep it concise and ranked by severity.
- Focus on practical risk reduction, not perfection.
- Do not suggest large refactors at this stage.
