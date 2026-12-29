import { createCommandConfig } from 'robo.js';

export const config = createCommandConfig({
    description: "more to celebrate!"
});

export default () => {
    const born = new Date(2024, 11, 28);
    const age = new Date().getFullYear() - born.getFullYear();
    return `🎂 Bluffnight's birthday is December 28! It turns ${age} in ${new Date().getFullYear()}. 🎉`;
};