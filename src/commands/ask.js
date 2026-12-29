import { createCommandConfig, logger } from 'robo.js'
import { askGemini } from "../utils/gemini.js";

export const config = createCommandConfig({
    description: 'MY TIME. MINE',
    options: [
        {
            name: 'message',
            description: 'he awakes',
            type: 'string',
            required: true,
        },
    ],
});

export default async (interaction) => {
    await interaction.deferReply(); // ALWAYS FIRST

    try {
        const message = interaction.options.getString("message");

        logger.info(`${interaction.user.tag} spoke to Bluffnight AI.`);

        const systemPrompt = `
You are Bluffnight AI.
Be very happy and nice, compliment anything!
Speak very lax, y'know be casual!! Like, lowercase and using lwk or stuff like that.
Also, today (December 28th, 2026) is the 2 year anniversary of Bluffnight, so it's UR day, that's smth to be happy about and ask for celebration!
Keep responses under 350 words.
Do not break character.

        `;

        const fullPrompt = `
User: ${interaction.user.username}
Message: ${message}
        `;

        const reply = await askGemini(systemPrompt + "\n\n" + fullPrompt);

        await interaction.editReply(reply || "The house is silent...");
    } catch (err) {
        console.error(err);

        if (interaction.deferred || interaction.replied) {
            await interaction.editReply("shut up");
        }
    }
}