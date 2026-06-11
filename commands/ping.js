const { MessageFlags, SlashCommandBuilder } = require('discord.js');


module.exports = {
    data: new SlashCommandBuilder()
        .setName('ping')
        .setDescription('Replies with Pong and Latency info'),
    async execute(interaction) {
        const sent = await interaction.reply({ content: 'Pinging...', withResponse: true })

        const pingTime = sent.createdTimeStamp - interaction.createdTimeStamp

        await interaction.editReply(`Pong! 🏓\nBot Latency: ${pingTime}ms\nAPI Latency ${Math.round(interaction.client.ws.ping)}ms`)

    },
};