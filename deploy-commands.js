require('dotenv').config()

const { REST, Routes } = require('discord.js')
const fs = require('fs')
const path = require('path')

const commands = []
const commandFiles = fs.readdirSync('./commands').filter(f => f.endsWith('.js'));
for (const file of commandFiles) {
    const command = require(`./commands/${file}`);
    if ('data' in command) commands.push(command.data.toJSON());
}

const rest = new REST().setToken(process.env.BOT_TOKEN);

const isDev = process.env.NODE_ENV !== 'production';

const route = isDev
    ? Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.DEV_GUILD_ID) //instant to local
    : Routes.applicationCommands(process.env.CLIENT_ID) // Global

rest.put(route, { body: commands })
    .then(() => console.log(`Deployed ${commands.length} commands (${isDev ? 'guild' : 'global'})`))
    .catch(console.error)
