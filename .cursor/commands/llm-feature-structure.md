# LLM Feature Structure Proposal

## Current State
- `src/lib/llm.ts` - Low-level client wrapper (keep as-is)
  - `prompt()` - Basic text prompt
  - Error class (`LLMError`)

## Proposed Structure

For each LLM feature, create a feature-specific module under `src/lib/features/[feature-name]/`:

```
src/
  lib/
    llm.ts                    # Low-level client (keep thin)
    features/
      [feature-name]/
        schemas.ts            # Zod schemas for request/response
        prompts.ts            # Prompt templates
        orchestrator.ts       # Business logic & pipeline orchestration
        evals.ts              # Evaluation logic (optional)
        index.ts              # Public API exports
  app/
    api/
      [feature-name]/
        route.ts              # API endpoint (validates, calls orchestrator)
```

## File Responsibilities

### `src/lib/llm.ts` (keep as-is)
- **Purpose**: Thin client wrapper around Anthropic SDK
- **Contains**: 
  - Client singleton
  - `prompt()` - raw text prompt
  - Error class (`LLMError`)
- **Do NOT add**: Feature-specific prompts, schemas, or business logic
- **Note**: If you need JSON parsing + validation, do it in the orchestrator. Only extract `promptJSON` if you see the pattern repeated 2-3 times.

### `src/lib/features/[feature-name]/schemas.ts`
- **Purpose**: Zod schemas for type safety and validation
- **Contains**:
  - Request schema (API input validation)
  - Response schema (LLM output validation)
  - Inferred TypeScript types
- **Example**:
  ```ts
  import { z } from "zod";
  
  export const analyzeRequestSchema = z.object({
    text: z.string().min(1),
    context: z.string().optional(),
  });
  
  export type AnalyzeRequest = z.infer<typeof analyzeRequestSchema>;
  
  export const analyzeResponseSchema = z.object({
    sentiment: z.enum(["positive", "negative", "neutral"]),
    confidence: z.number().min(0).max(1),
    reasoning: z.string(),
  });
  
  export type AnalyzeResponse = z.infer<typeof analyzeResponseSchema>;
  ```

### `src/lib/features/[feature-name]/prompts.ts`
- **Purpose**: Prompt templates and system prompts
- **Contains**:
  - System prompt strings
  - User prompt templates (functions that take inputs and return formatted prompts)
- **Example**:
  ```ts
  export const SYSTEM_PROMPT = `You are an expert analyst...`;
  
  export function buildUserPrompt(input: AnalyzeRequest): string {
    return `Analyze the following text: ${input.text}...`;
  }
  ```

### `src/lib/features/[feature-name]/orchestrator.ts`
- **Purpose**: Business logic and pipeline orchestration
- **Contains**:
  - Main pipeline function that coordinates:
    - Input validation (using schemas)
    - Prompt building (using prompts.ts)
    - LLM calls (using llm.ts)
    - Response validation (using schemas)
    - Post-processing/transformation
  - Any multi-step workflows or chained LLM calls
- **Example**:
  ```ts
  import { promptJSON } from "@/lib/llm";
  import { buildUserPrompt, SYSTEM_PROMPT } from "./prompts";
  import { analyzeRequestSchema, analyzeResponseSchema, type AnalyzeRequest, type AnalyzeResponse } from "./schemas";
  
  export async function analyzeText(input: AnalyzeRequest): Promise<AnalyzeResponse> {
    // Validate input
    const validatedInput = analyzeRequestSchema.parse(input);
    
    // Build prompt
    const userPrompt = buildUserPrompt(validatedInput);
    
  // Call LLM
  const llmResult = await prompt(userPrompt, { systemPrompt: SYSTEM_PROMPT });
  
  // Parse and validate response
  const parsed = JSON.parse(llmResult.text);
  const result = analyzeResponseSchema.parse(parsed);
    
    // Post-process if needed
    return result;
  }
  ```

### `src/lib/features/[feature-name]/evals.ts` (optional)
- **Purpose**: Evaluation logic for testing/quality assurance
- **Contains**:
  - Test cases
  - Evaluation metrics
  - Comparison functions
- **Example**:
  ```ts
  import { analyzeText } from "./orchestrator";
  import type { AnalyzeRequest } from "./schemas";
  
  export async function evaluateAccuracy(testCases: Array<{ input: AnalyzeRequest; expected: string }>) {
    // Run evaluations and return metrics
  }
  ```

### `src/lib/features/[feature-name]/index.ts`
- **Purpose**: Public API for the feature
- **Contains**: Exports of orchestrator functions, types, schemas
- **Example**:
  ```ts
  export { analyzeText } from "./orchestrator";
  export type { AnalyzeRequest, AnalyzeResponse } from "./schemas";
  export { analyzeRequestSchema, analyzeResponseSchema } from "./schemas";
  ```

### `src/app/api/[feature-name]/route.ts`
- **Purpose**: API endpoint (thin boundary layer)
- **Contains**:
  - Request parsing
  - Input validation (using schemas)
  - Call to orchestrator
  - Response formatting
  - Error handling
- **Example**:
  ```ts
  import { NextRequest, NextResponse } from "next/server";
  import { analyzeText } from "@/lib/features/[feature-name]";
  import { analyzeRequestSchema } from "@/lib/features/[feature-name]/schemas";
  
  export async function POST(request: NextRequest) {
    try {
      const body = await request.json();
      const validatedInput = analyzeRequestSchema.parse(body);
      
      const result = await analyzeText(validatedInput);
      
      return NextResponse.json(result);
    } catch (error) {
      // Handle validation errors, LLM errors, etc.
    }
  }
  ```

## Benefits

1. **Separation of Concerns**: Each file has one clear responsibility
2. **Testability**: Orchestrator can be tested independently of API routes
3. **Reusability**: Orchestrator can be called from API routes, background jobs, or other features
4. **Maintainability**: Easy to find and modify feature-specific code
5. **Scalability**: Easy to add new features without bloating `llm.ts`
6. **Type Safety**: Schemas defined once, used everywhere

## Example: Complete Feature Structure

```
src/
  lib/
    llm.ts                           # Low-level client (unchanged)
    features/
      text-analysis/
        schemas.ts                   # Request/response schemas
        prompts.ts                   # Prompt templates
        orchestrator.ts              # analyzeText() function
        evals.ts                     # Evaluation logic
        index.ts                     # Public exports
  app/
    api/
      text-analysis/
        route.ts                     # POST /api/text-analysis
```

## Migration Path

When building a new feature:
1. Create `src/lib/features/[feature-name]/` directory
2. Define schemas first (`schemas.ts`)
3. Define prompts (`prompts.ts`)
4. Build orchestrator (`orchestrator.ts`) - uses schemas, prompts, and `llm.ts`
5. Create API route (`src/app/api/[feature-name]/route.ts`) - thin wrapper around orchestrator
6. Add evals if needed (`evals.ts`)

This keeps `llm.ts` clean and focused on its single responsibility: being a thin client wrapper.
