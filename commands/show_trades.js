const { SlashCommandBuilder } = require("discord.js");
const { db } = require('../backend/store')

module.exports = {
    data: new SlashCommandBuilder()
        .setName("show_trades")
        .setDescription("A command to show the active trades."),
    /** @param {import('discord.js').ChatInputCommandInteraction} interaction */
    async execute(interaction) {
        await interaction.reply({ content: "Grabbing active trade list." })

        const trades = db.getActiveTrades()

        let finalReply = ""
        for (const [key, val] of Object.entries(trades)) {
            let name = val["memberName"]
            let date = val["dateCreated"]

            finalReply += `${name} \n\n`
            let inner_count = 1
            for (const [cardName, quantity] of Object.entries(val["cardList"])) {
                finalReply += `${inner_count}. ${cardName} : ${quantity}\n`
            }

            finalReply += "-----------------------------------------------\n\n"

        }

        await interaction.editReply({ content: finalReply })

    }
}