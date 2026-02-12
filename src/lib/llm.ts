import Anthropic from "@anthropic-ai/sdk";

// ---------------------------------------------------------------------------
// Client singleton
// ---------------------------------------------------------------------------

let client: Anthropic | null = null;

function getClient(): Anthropic {
  if (!client) {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      throw new Error(
        "ANTHROPIC_API_KEY is not set. Add it to .env.local for local dev."
      );
    }
    client = new Anthropic({ apiKey });
  }
  return client;
}

// ---------------------------------------------------------------------------
// Constants & types
// ---------------------------------------------------------------------------

const DEFAULT_MODEL = "claude-sonnet-4-5";
const DEFAULT_MAX_TOKENS = 4096;

/** Options shared across all helpers. */
interface LLMOptions {
  model?: string;
  maxTokens?: number;
  temperature?: number;
  systemPrompt?: string;
}

/** The raw result returned from a successful LLM call. */
interface LLMResult {
  text: string;
  usage: { inputTokens: number; outputTokens: number };
  stopReason: string | null;
}

// ---------------------------------------------------------------------------
// Core: execute a prompt
// ---------------------------------------------------------------------------

/**
 * Send a single user message to the LLM and return the assistant's text reply.
 */
export async function prompt(
  userMessage: string,
  options: LLMOptions = {}
): Promise<LLMResult> {
  const {
    model = DEFAULT_MODEL,
    maxTokens = DEFAULT_MAX_TOKENS,
    temperature,
    systemPrompt,
  } = options;

  console.log("[llm] prompt request", {
    model,
    maxTokens,
    messageLength: userMessage.length,
    hasSystem: !!systemPrompt,
  });

  try {
    const response = await getClient().messages.create({
      model,
      max_tokens: maxTokens,
      ...(temperature !== undefined && { temperature }),
      ...(systemPrompt && { system: systemPrompt }),
      messages: [{ role: "user", content: userMessage }],
    });

    const text = response.content
      .filter((block): block is Anthropic.TextBlock => block.type === "text")
      .map((block) => block.text)
      .join("");

    const result: LLMResult = {
      text,
      usage: {
        inputTokens: response.usage.input_tokens,
        outputTokens: response.usage.output_tokens,
      },
      stopReason: response.stop_reason,
    };

    console.log("[llm] prompt response", {
      outputTokens: result.usage.outputTokens,
      stopReason: result.stopReason,
      textLength: result.text.length,
    });

    return result;
  } catch (error: unknown) {
    console.error("[llm] prompt failed", error);
    throw new LLMError("LLM prompt failed", { cause: error });
  }
}

// ---------------------------------------------------------------------------
// Errors
// ---------------------------------------------------------------------------

export class LLMError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = "LLMError";
  }
}
