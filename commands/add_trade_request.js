const { SlashCommandBuilder } = require("discord.js")
const { db, cardList } = require('../backend/store')



module.exports = {
    data: new SlashCommandBuilder()
        .setName("add_trade_request")
        .setDescription("Command to send a Trade request specifiyadding a card you're searching for.")
        .addStringOption((option) => option.setName('card').setDescription('Card that they want to add to Trade Block').setAutocomplete(true))
        .addIntegerOption((option) => option.setName('quantity').setDescription("How many of that card they are looking for.")),
    /** @param {import('discord.js').ChatInputCommandInteraction} interaction */
    async autocomplete(interaction) {
        const focusedValue = interaction.options.getFocused();

        const rb_card_list = cardList.getCardList()

        const filtered = rb_card_list
            .filter((choice) => choice.toLowerCase().startsWith(focusedValue.toLowerCase()))
            .slice(0, 15)
        await interaction.respond(filtered.map((choice) => ({ name: choice, value: choice })))
    },

    /** @param {import('discord.js').ChatInputCommandInteraction} interaction */
    async execute(interaction) {
        //const sent = await interaction. 
        await interaction.reply({ content: `Posting your trade request...` })

        const cardName = interaction.options.getString('card')
        const quantity = interaction.options.getInteger('quantity')
        const memberName = interaction.member.displayName
        const memberId = interaction.member.id
        const dateCreated = interaction.createdAt.toString()

        let dataObj = {
            memberId: memberId,
            memberName: memberName,
            cardName: cardName,
            quantity: quantity,
            dateCreated: dateCreated
        }

        db.insertTradeData(dataObj)

        await interaction.editReply({ content: `Your trade request has been posted! ` })

    },
};


