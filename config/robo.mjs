// @ts-check
import { Partials } from 'discord.js';

/**
 * @type {import('robo.js').Config}
 **/
export default {
    clientOptions: {
        intents: ['Guilds', 'GuildMessages', 'GuildMembers', 'DirectMessages'],
        partials: [Partials.Channel] // needed for DMs
    },
    plugins: [],
    type: 'robo'
}