require('dotenv').config()

const { REST, Routes } = require('discord.js')

const rest = new REST().setToken(process.env.BOT_TOKEN)

const isDev = process.env.NODE_ENV !== 'production'

const route = isDev
    ? Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.DEV_GUILD_ID)
    : Routes.applicationCommands(process.env.CLIENT_ID)

rest.put(route, { body: [] })
    .then(() => console.log(`Cleared all ${isDev ? 'guild' : 'global'} commands.`))
    .catch(console.error)
