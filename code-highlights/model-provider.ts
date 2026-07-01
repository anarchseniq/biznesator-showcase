/**
 * AI Model Provider Abstraction
 * -----------------------------
 * Excerpt from the Biznesator platform (server side).
 *
 * The product talks to more than one LLM vendor (Google Gemini and Sber
 * GigaChat) — each with a different SDK, auth flow, streaming format and,
 * in some regions, a mandatory outbound proxy. Rather than leak those
 * differences into feature code, every provider implements a single
 * `ModelProvider` interface. Feature handlers (onepage generation, chat,
 * document assistant) depend only on the interface and can switch vendors
 * per request with zero branching.
 *
 * NOTE: Self-contained excerpt for portfolio purposes.
 */

export type ModelType = "gemini" | "gigachat";

export interface ModelConfig {
  temperature?: number;
  topP?: number;
  maxOutputTokens?: number;
}

export interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

export interface GenerateTextOptions extends ModelConfig {
  prompt: string;
  systemPrompt?: string;
}

export interface GenerateChatOptions extends ModelConfig {
  messages: ChatMessage[];
  systemInstruction?: string;
}

export interface ModelResponse {
  text: string;
  usage?: {
    promptTokens?: number;
    completionTokens?: number;
    totalTokens?: number;
  };
}

/** The single contract every vendor integration must satisfy. */
export interface ModelProvider {
  getType(): ModelType;
  isConfigured(): boolean;
  generateText(options: GenerateTextOptions): Promise<ModelResponse>;
  generateChat(options: GenerateChatOptions): Promise<ModelResponse>;
}

/**
 * Factory: resolve a provider by type. Providers are cheap to construct and
 * read their own credentials/proxy settings from the environment, so callers
 * never touch vendor SDKs directly.
 */
export function getModelProvider(type: ModelType): ModelProvider {
  switch (type) {
    case "gemini":
      return new GeminiProvider();
    case "gigachat":
      return new GigaChatProvider();
    default:
      throw new Error(`Unknown model type: ${type}`);
  }
}

export function getDefaultModelProvider(): ModelProvider {
  return getModelProvider("gemini");
}

/**
 * Example usage in a feature handler — note how it stays vendor-agnostic:
 *
 *   const provider = getModelProvider(req.body.model ?? "gemini");
 *   if (!provider.isConfigured()) return res.status(503).json({ error: "..." });
 *   const { text } = await provider.generateChat({ messages, systemInstruction });
 */

// Concrete integrations (Gemini SDK / GigaChat OAuth + proxy handling)
// live in their own modules and are omitted from this excerpt.
declare class GeminiProvider implements ModelProvider {
  getType(): ModelType;
  isConfigured(): boolean;
  generateText(options: GenerateTextOptions): Promise<ModelResponse>;
  generateChat(options: GenerateChatOptions): Promise<ModelResponse>;
}

declare class GigaChatProvider implements ModelProvider {
  getType(): ModelType;
  isConfigured(): boolean;
  generateText(options: GenerateTextOptions): Promise<ModelResponse>;
  generateChat(options: GenerateChatOptions): Promise<ModelResponse>;
}
