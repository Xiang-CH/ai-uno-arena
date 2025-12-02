export interface AIModel {
  id: string
  name: string
}

/**
 * Infer provider name from model id prefix
 */
export function getProviderFromId(id: string): string {
  const prefix = id.split("/")[0]
  const providerMap: Record<string, string> = {
    openai: "OpenAI",
    anthropic: "Anthropic",
    google: "Google",
    xai: "xAI",
  }
  return providerMap[prefix] || prefix
}

export const AI_MODELS: AIModel[] = [
  { id: "openai/gpt-5-mini", name: "GPT-5 Mini" },
  { id: "anthropic/claude-haiku-4.5", name: "Claude 4.5 Haiku" },
  { id: "google/gemini-2.5-flash", name: "Gemini 2.5 Flash" },
  { id: "google/gemini-2.5-flash-lite", name: "Gemini 2.5 Flash Lite" },
  { id: "xai/grok-4.1-fast-non-reasoning", name: "Grok 4.1 Fast Non-Reasoning" },
  { id: "zai/glm-4.6", name: "GLM 4.6" },
  { id: "moonshotai/kimi-k2-thinking", name: "Kimi K2 Thinking" },
  { id: "deepseek/deepseek-v3.2", name: "DeepSeek V3.2" },
  { id: "alibaba/qwen-3-235b", name: "Qwen 3 235B" },
]

/**
 * Get a model by ID
 */
export function getModelById(id: string): AIModel | undefined {
  return AI_MODELS.find((model) => model.id === id)
}

/**
 * Get random models for game initialization
 */
export function getRandomModels(count: number): AIModel[] {
  const shuffled = [...AI_MODELS].sort(() => Math.random() - 0.5)
  return shuffled.slice(0, Math.min(count, shuffled.length))
}

/**
 * Get models by provider
 */
export function getModelsByProvider(provider: string): AIModel[] {
  return AI_MODELS.filter((model) => getProviderFromId(model.id) === provider)
}
