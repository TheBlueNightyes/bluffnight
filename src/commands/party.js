import fs from 'fs';
import path from 'path';
import { EmbedBuilder } from 'discord.js';
import { createCommandConfig, logger } from 'robo.js';

const MISC_FILE = path.resolve('src/storage/misc.json');
const ECONOMY_FILE = path.resolve('src/storage/economy.json');

const CRACK_REWARDS = [50_000, 75_000, 100_000, 250_000, 500_000, 1_000_000, 5_000_000];
const FENT_REWARDS = [10, 20, 25, 40];

const TIME_ZONE = 'America/Los_Angeles';
const MAX_NAMES = 50;

const pick = (list) => list[Math.floor(Math.random() * list.length)];

function loadJSON(filePath) {
    if (!fs.existsSync(filePath)) return {};
    const raw = fs.readFileSync(filePath, 'utf-8').trim();
    return raw ? JSON.parse(raw) : {};
}

function saveJSON(filePath, data) {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

export const config = createCommandConfig({
    description: 'throw bluffnight a party!'
});

export default (interaction) => {
    if (!interaction.guild) {
        return interaction.reply({ content: '⚠️ Parties only happen in servers!', ephemeral: true });
    }

    const userId = interaction.user.id;
    const guildId = interaction.guild.id;
    const today = new Date().toLocaleDateString('en-CA', { timeZone: TIME_ZONE }); // YYYY-MM-DD

    try {
        const misc = loadJSON(MISC_FILE);
        const economy = loadJSON(ECONOMY_FILE);

        misc.parties ??= {};
        misc.parties[guildId] ??= {};
        const guests = (misc.parties[guildId][today] ??= []);

        if (guests.includes(userId)) {
            return interaction.reply({ content: "🎈 You're already at today's party!", ephemeral: true });
        }

        economy[guildId] ??= {};
        economy[guildId].users ??= {};
        const userData = (economy[guildId].users[userId] ??= {
            crack: 0,
            fentanyl: 0,
            lastCollect: 0,
            inventory: [],
            redeemed: []
        });

        const crack = pick(CRACK_REWARDS);
        const fentanyl = pick(FENT_REWARDS);
        userData.crack = (userData.crack || 0) + crack;
        userData.fentanyl = (userData.fentanyl || 0) + fentanyl;
        guests.push(userId);

        saveJSON(ECONOMY_FILE, economy);
        saveJSON(MISC_FILE, misc);

        const names = guests.slice(0, MAX_NAMES).map((id) => `<@${id}>`);
        if (guests.length > MAX_NAMES) names.push(`...and ${guests.length - MAX_NAMES} more`);

        const embed = new EmbedBuilder()
            .setTitle('🎉 Party Time')
            .setColor('#00AAFF')
            .setDescription([
                'You joined the party and received:',
                `+${crack.toLocaleString()} crack`,
                `+${fentanyl.toLocaleString()} fentanyl`,
                '',
                `🎈 **Party (${guests.length})**`,
                ...names,
                '',
                '💰 **New Balance:**',
                `${userData.crack.toLocaleString()} crack`,
                `${userData.fentanyl.toLocaleString()} fentanyl`
            ].join('\n'))
            .setTimestamp();

        return interaction.reply({ embeds: [embed] });
    } catch (err) {
        logger.error('Party command failed:', err);
        return interaction.reply({ content: '⚠️ The party crashed. Check the console.', ephemeral: true });
    }
};