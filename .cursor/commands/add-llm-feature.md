# Add LLM Feature

Wire up a complete LLM-powered feature end-to-end: API route + LLM wrapper + frontend component + streaming display. Do all of the following:

## System Prompt Design (do this first)

Before writing any code, define the system prompt. This is the highest-leverage part of the feature — it's where domain expertise shows up. Address:

1. **What role/persona should the LLM adopt?** (e.g., expert advisor, writing assistant, analyst)
2. **What constraints matter?** (e.g., response length, format, tone, what it should refuse to do)
3. **What output format do we need?** (e.g., freeform text, structured JSON, markdown with specific sections)
4. **What context does the LLM need beyond the user's input?** (e.g., prior conversation, domain-specific instructions)

Write the system prompt as a clear, tested string — not a placeholder. A good system prompt is the difference between a feature that feels like a toy and one that feels like a product.

## Types & Validation (define before implementing logic)

1. Add a Zod request schema in `src/lib/types.ts` for the inputs the LLM needs
2. Export the inferred TypeScript type from the schema
3. If the LLM returns structured output, add a Zod response schema as well — treat LLM responses as untrusted input

## LLM Wrapper (`src/lib/llm.ts`)

4. If `src/lib/llm.ts` does not exist, create it. All LLM calls go through this wrapper — never call the SDK directly from a route handler or component
5. Install the LLM SDK if not present (e.g., `npm install @anthropic-ai/sdk` or `npm install openai`)
6. Export a function that accepts typed inputs and returns a streaming response
7. Read the API key from `process.env` (see `.env.example` for available keys: `ANTHROPIC_API_KEY`, `OPENAI_API_KEY`)
8. Use the system prompt defined above in the messages array
9. Log the LLM call at the boundary (input summary, model, timestamp) to support debugging

## API Route (Next.js App Router)

10. Create a POST route handler under `src/app/api/` (e.g., `src/app/api/[feature]/route.ts`)
11. Parse and validate the request body with the Zod schema — return a 400 with a clear message on failure
12. Call the LLM wrapper function — do not put LLM logic directly in the route
13. Stream the response using `ReadableStream` and `TextEncoder`:

    ```ts
    return new Response(
      new ReadableStream({
        async start(controller) {
          const encoder = new TextEncoder();
          try {
            // stream chunks from LLM wrapper, encoding each as SSE
            // data: {text}\n\n
          } catch (error) {
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({ error: "LLM request failed" })}\n\n`));
          } finally {
            controller.enqueue(encoder.encode('data: [DONE]\n\n'));
            controller.close();
          }
        },
      }),
      { headers: { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache' } }
    );
    ```

14. Log API entry (route hit, validated inputs) to support debugging

## Frontend API Layer

15. Add a function in `src/lib/api.ts` that POSTs to the new endpoint and returns a `ReadableStreamDefaultReader`
16. Keep this function thin — just fetch + return the reader. No parsing logic here.

## Frontend Component

17. Create the UI component in `src/components/` with:
    - Input controls for whatever the user provides (use shadcn/ui components: `Input`, `Button`, etc.)
    - A submit handler that calls the API function from `src/lib/api.ts`
    - A streaming text display that accumulates chunks using the reader pattern:

      ```tsx
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        // parse SSE lines, check for error events, accumulate text, update state
      }
      ```

    - **Loading state**: disable inputs and show a visual indicator while streaming (use shadcn `Button` disabled state or `Skeleton`)
    - **Error state**: if the stream sends an error event or the fetch fails, show a user-visible error message — not just a console.log. Use a red text banner or shadcn `Badge` variant. LLM APIs are unreliable and this will break during a live demo if unhandled.
    - Render accumulated text with `react-markdown` (install if not present: `npm install react-markdown`)

18. **No business logic in the component** — the component handles UI state and delegates to `src/lib/api.ts` and any domain functions in `src/lib/`

## Integration

19. Add the component to the appropriate page, or create a new page under `src/app/` if needed (see the `/add-page` command for routing conventions)
20. Add navigation to the new feature in the sidebar (follow the existing pattern in `src/app/page.tsx` using `SidebarMenuItem` + `SidebarMenuButton`)

## Checklist Before Done

- [ ] System prompt is a real, tested string (not a TODO)
- [ ] Zod schemas defined in `src/lib/types.ts`; types inferred from schemas
- [ ] LLM calls isolated in `src/lib/llm.ts`; no SDK imports elsewhere
- [ ] API route validates input and streams response with proper error events
- [ ] Frontend shows loading, streams text, and handles errors visibly
- [ ] Key boundary events are logged (API entry, LLM call, errors)
- [ ] The demo path does not crash from an unhandled exception

Tell me: what should the LLM do, what inputs does the user provide, and where in the app should this live?
