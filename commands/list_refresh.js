const { MessageFlags, SlashCommandBuilder, ChatInputCommandInteraction } = require('discord.js')
const { data } = require('./ping')
const { cardList } = require('../backend/store')
const ApiManager = require("../backend/apiManager")
const apiManager = new ApiManager("https://api.riftcodex.com/")



module.exports = {
    data: new SlashCommandBuilder()
        .setName('list-refresh')
        .setDescription('Command to update the list reference of Riftbound cards. Should be limited access.'),

    /** @param {ChatInputCommandInteraction} interaction */
    async execute(interaction) {

        await interaction.reply({ content: "Refreshing the current card list..." })
        try {
            let res = await apiManager.get("/index/card-names")
            const cardNames = res["data"]["values"]
            cardList.insertBaseJson(cardNames)
        } catch (error) {
            console.error("There was an error retrieving the data from riftcodex. ", error)
            throw error
        }




        await interaction.editReply({ content: "Card list has been updated! ✅" })

    }

}