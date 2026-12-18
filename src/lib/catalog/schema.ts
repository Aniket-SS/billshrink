import { z } from "zod";

export const PROVIDERS = ["openai", "anthropic", "google", "mistral", "deepseek", "groq"] as const;
export const SIZE_CLASSES = ["flagship", "mid", "small"] as const;

const usdPerMillion = z.number().positive();

export const ModelSchema = z.object({
  id: z.string().min(1),
  provider: z.enum(PROVIDERS),
  name: z.string().min(1),
  sizeClass: z.enum(SIZE_CLASSES),
  inputPerM: usdPerMillion,
  outputPerM: usdPerMillion,
  // null = provider offers no prompt caching for this model
  cache: z
    .object({
      writePerM: z.number().nonnegative(),
      readPerM: usdPerMillion,
    })
    .nullable(),
  // null = provider offers no batch discount for this model
  batch: z
    .object({
      inputPerM: usdPerMillion,
      outputPerM: usdPerMillion,
      cacheReadPerM: usdPerMillion.optional(),
    })
    .nullable(),
  source: z.object({
    url: z.string().url().startsWith("https://"),
    checkedOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  }),
  notes: z.string().optional(),
});

export type Provider = (typeof PROVIDERS)[number];
export type SizeClass = (typeof SIZE_CLASSES)[number];
export type Model = z.infer<typeof ModelSchema>;
