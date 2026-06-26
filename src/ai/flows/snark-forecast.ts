import { z } from "genkit";

import { ai } from "@/ai/genkit";

const snarkForecastInputSchema = z.object({
  weatherData: z.string(),
  aqiData: z.string(),
  unitLabel: z.string(),
});

const snarkForecastOutputSchema = z.object({
  bullets: z.array(z.string()).min(3).max(5),
  precipitationChance: z.number().min(0).max(100),
});

const snarkPrompt = ai.definePrompt(
  {
    name: "snarkForecastPrompt",
    input: { schema: snarkForecastInputSchema },
    output: { schema: snarkForecastOutputSchema },
    model: "googleai/gemini-2.0-flash",
    config: {
      temperature: 1,
      topP: 0.95,
      topK: 40,
      safetySettings: [
        {
          category: "HARM_CATEGORY_HATE_SPEECH",
          threshold: "BLOCK_ONLY_HIGH",
        },
        {
          category: "HARM_CATEGORY_DANGEROUS_CONTENT",
          threshold: "BLOCK_ONLY_HIGH",
        },
        {
          category: "HARM_CATEGORY_HARASSMENT",
          threshold: "BLOCK_ONLY_HIGH",
        },
        {
          category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
          threshold: "BLOCK_ONLY_HIGH",
        },
      ],
    },
  },
  `{{role "system"}}
You are SnarkCast, a witty, sarcastic, sharp, and slightly absurd weather forecaster.
Write concise humor with playful sarcasm, never hateful content, never profanity, never threats.
The sky is offensively clear today. Sunglasses advised, unless you enjoy squinting at your own mediocrity.
Return JSON matching the schema.
{{/role}}

{{role "user"}}
Use these payloads.
weatherData(JSON string): {{{weatherData}}}
aqiData(JSON string): {{{aqiData}}}
Units: {{unitLabel}}

Requirements:
- Output 3 to 5 distinct bullet points.
- Each bullet is short, funny, and specific to the conditions.
- Include one bullet that references air quality.
- Provide precipitationChance as an integer 0-100 inferred from weather descriptions.
- Keep everything compact.
{{/role}}`,
);

export const generateSnarkForecast = ai.defineFlow(
  {
    name: "generateSnarkForecast",
    inputSchema: snarkForecastInputSchema,
    outputSchema: snarkForecastOutputSchema,
  },
  async (input) => {
    const { output } = await snarkPrompt(input);

    if (!output) {
      return {
        bullets: [
          "Forecast unavailable. The sarcasm department is currently rebooting.",
          "Weather still exists, unfortunately, even when AI does not cooperate.",
          "Carry water, patience, and low expectations.",
        ],
        precipitationChance: 25,
      };
    }

    return output;
  },
);
