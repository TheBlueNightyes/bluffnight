import { createCommandConfig } from 'robo.js';
import { askGemini } from '../utils/gemini.js';

export const config = createCommandConfig({
    description: 'the ULTIMATE test',
    options: [{ name: 'user', description: 'opponent', type: 'user', required: true }],
    sage: { defer: false }
});

export default async (interaction) => {
    const targetUser = interaction.options.getUser('user');

    if (targetUser.bot || targetUser.id === interaction.user.id) {
        return interaction.reply({ content: 'invalid challenge target!', ephemeral: true });
    }

    await interaction.deferReply({ ephemeral: true });

    const getMove = async (channel, user, prompt) => {
        await channel.send(prompt);
        const collected = await channel.awaitMessages({
            filter: m => m.author.id === user.id,
            max: 1,
            time: 60000
        });
        const message = collected.first();
        if (message) await message.react('✅').catch(() => {});
        return message?.content.trim();
    };

    try {
        const p1Channel = await interaction.user.createDM();
        const p2Channel = await targetUser.createDM();

        await interaction.editReply(`${targetUser.username} challenged! check DMs...`);

        const [p1Choice, p2Choice] = await Promise.all([
            getMove(p1Channel, interaction.user, `you challenged ${targetUser.username}! reply with an action within 60 seconds.`),
            getMove(p2Channel, targetUser, `${interaction.user.username} challenged you! reply with an action within 60 seconds.`)
        ]);

        if (!p1Choice || !p2Choice) {
            return await interaction.followUp('one or both players did not submit a move in time.');
        }

        const result = await askGemini(`
Player 1 (${interaction.user.username}) chose: ${p1Choice}
Player 2 (${targetUser.username}) chose: ${p2Choice}
Decide who wins, explain dramatically. Keep it under 1500 characters.
        `);

        await interaction.followUp(result?.slice(0, 2000) || 'I would rather fence-sit.');
    } catch (error) {
        console.error(error);
        await interaction.followUp({ content: 'something bad occured.', ephemeral: true });
    }
};