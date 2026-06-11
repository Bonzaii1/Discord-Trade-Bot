require('dotenv').config();
const { ChatInputCommandInteraction, MessageFlags, PresenceUpdateStatus, REST, Routes, StatusDisplayType } = require("discord.js");
const fs = require('fs');
const path = require('path')

const {
    Client,
    GatewayIntentBits,
    Partials,
    Collection,
    ActivityType,
    PrescenceUpdateStatus,
    Events
}
    = require("discord.js");


// const deployCommands = async () => {
//     try {
//         const commands = [];

//         const commandFiles = fs.readdirSync(path.join(__dirname, 'commands')).filter(file => file.endsWith('.js'));

//         for (const file of commandFiles) {
//             const command = require(`./commands/${file}`);
//             if ('data' in command && 'execute' in command) {
//                 commands.push(command.data.toJSON());
//             } else {
//                 console.log(`WARNING: The command at ${file} is missing a required 'data' or 'execute' property`)
//             }
//         }

//         const rest = new REST().setToken(process.env.BOT_TOKEN)

//         console.log(`Started Refreshing ${commands.length} application slash commands globally`)

//         const data = await rest.put(
//             Routes.applicationCommands(process.env.CLIENT_ID, '733144757194457148'), { body: commands }
//         );

//         console.log(`Succesfully Reloaded all commands`)

//     } catch (error) {
//         console.log(`Error deploying commands: `, error)
//     }
// }

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMembers
    ],
    partials: [
        Partials.Channel,
        Partials.Message,
        Partials.User,
        Partials.GuildMember
    ]
})

client.commands = new Collection();

// Defines route of command files and ensures only js files are picked up
const commandsPath = path.join(__dirname, 'commands')
const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith(".js"));

for (const file of commandFiles) {
    const filePath = path.join(commandsPath, file);
    const command = require(filePath)

    if ('data' in command && 'execute' in command) {
        client.commands.set(command.data.name, command)
    } else {
        console.log(`The command ${filePath} is missing a required "data" or "execute" property`)
    }
}

client.once(Events.ClientReady, async () => {
    console.log(`Ready! Logged in as ${client.user.tag}`);


    // Commands
    //await deployCommands();
    //console.log("Commands Deployed Globally!");

    const statusType = process.env.BOT_STATUS || 'online'
    const activityType = process.env.ACTIVITY_TYPE || 'PLAYING'
    const activityName = process.env.ACTIVITY_NAME || 'discord'

    const activityTypeMap = {
        'PLAYING': ActivityType.Playing,
        'WATCHING': ActivityType.Watching,
        'LISTENING': ActivityType.Listening,
        'STREAMING': ActivityType.Streaming,
        'COMPETING': ActivityType.Competing
    };


    const statusMap = {
        'online': PresenceUpdateStatus.Online,
        'idle': PresenceUpdateStatus.Idle,
        'dnd': PresenceUpdateStatus.DoNotDisturb,
        'invisible': PresenceUpdateStatus.Invisible
    };


    client.user.setPresence({
        status: statusMap[statusType],
        activities: [{
            name: activityName,
            type: activityTypeMap[activityType]
        }]
    });

    console.log(`Status has been set to ${statusType}`)
    console.log(`Activity has been set to ${activityType} ${activityName}`)


});

client.on(Events.InteractionCreate, async interaction => {
    if (interaction.isAutocomplete()) {
        const command = client.commands.get(interaction.commandName);
        if (!command || !command.autocomplete) return;
        try {
            await command.autocomplete(interaction);
        } catch (error) {
            console.error(error);
        }
        return;
    }

    if (!interaction.isChatInputCommand()) return;

    const command = client.commands.get(interaction.commandName);

    if (!command) {
        console.error(`No command matching ${interaction.commandName} was found.`)
        return;
    }

    try {
        await command.execute(interaction)
    } catch (error) {
        console.error(error)
        if (interaction.replied || interaction.deferred) {
            await interaction.followUp({ content: "There was an error while executing this command!", flags: MessageFlags.Ephemeral })
        } else {
            await interaction.reply({ content: "There was an error while executing this command", flags: MessageFlags.Ephemeral })
        }
    }
})


client.login(process.env.BOT_TOKEN)