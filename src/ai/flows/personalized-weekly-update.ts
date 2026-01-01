'use server';

/**
 * @fileOverview A flow for generating personalized weekly pregnancy updates.
 *
 * - generateWeeklyUpdate - A function that generates a personalized weekly update for a pregnant user.
 * - WeeklyUpdateInput - The input type for the generateWeeklyUpdate function, including the current week of pregnancy and user preferences.
 * - WeeklyUpdateOutput - The return type for the generateWeeklyUpdate function, providing the personalized update.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const WeeklyUpdateInputSchema = z.object({
  week: z.number().describe('The current week of pregnancy (1-40).'),
  userPreferences: z
    .string()
    .describe(
      'User preferences for the update, such as preferred tone, level of detail, and topics of interest.'
    ),
  pastUpdates: z
    .string()
    .optional()
    .describe('A summary of past updates, to avoid repetition.'),
});
export type WeeklyUpdateInput = z.infer<typeof WeeklyUpdateInputSchema>;

const WeeklyUpdateOutputSchema = z.object({
  update: z.string().describe('The personalized weekly pregnancy update.'),
});
export type WeeklyUpdateOutput = z.infer<typeof WeeklyUpdateOutputSchema>;

export async function generateWeeklyUpdate(
  input: WeeklyUpdateInput
): Promise<WeeklyUpdateOutput> {
  return generateWeeklyUpdateFlow(input);
}

const prompt = ai.definePrompt({
  name: 'weeklyUpdatePrompt',
  input: {schema: WeeklyUpdateInputSchema},
  output: {schema: WeeklyUpdateOutputSchema},
  prompt: `You are a supportive and knowledgeable pregnancy companion.
  Generate a personalized weekly update for a pregnant user, considering their current week of pregnancy, user preferences, and past updates to avoid repetition.

  Current Week: {{week}}
  User Preferences: {{userPreferences}}
  Past Updates: {{pastUpdates}}

  Provide information on the baby's development, self-care tips, and any relevant advice for the current stage of pregnancy.
  The update should be tailored to the user's preferences and avoid repeating information from past updates.
  Keep it concise and supportive.
  `,
});

const generateWeeklyUpdateFlow = ai.defineFlow(
  {
    name: 'generateWeeklyUpdateFlow',
    inputSchema: WeeklyUpdateInputSchema,
    outputSchema: WeeklyUpdateOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

