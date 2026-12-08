
const {
  Client,
  GatewayIntentBits,
  REST,
  Routes,
  SlashCommandBuilder,
  EmbedBuilder
} = require("discord.js");

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

const command = new SlashCommandBuilder()
  .setName("pagosentiemporeal")
  .setDescription("Publica un pago de Robux")
  .addStringOption(option =>
    option.setName("usuario")
      .setDescription("Usuario de Roblox")
      .setRequired(true)
  )
  .addStringOption(option =>
    option.setName("id")
      .setDescription("ID del usuario de Roblox")
      .setRequired(true)
  );

client.once("ready", () => {
  console.log(`Bot conectado como ${client.user.tag}`);
});

client.on("interactionCreate", async interaction => {
  if (!interaction.isChatInputCommand()) return;
  if (interaction.commandName !== "pagosentiemporeal") return;

  const usuario = interaction.options.getString("usuario");
  const id = interaction.options.getString("id");

  const perfil = `https://www.roblox.com/users/${encodeURIComponent(id)}/profile`;

  let avatar = null;

  try {
    const response = await fetch(
      `https://thumbnails.roblox.com/v1/users/avatar-headshot?userIds=${encodeURIComponent(id)}&size=150x150&format=Png&isCircular=false`
    );
    const data = await response.json();
    avatar = data.data?.[0]?.imageUrl || null;
  } catch (error) {
    console.error("No se pudo obtener el avatar:", error);
  }

  const embed = new EmbedBuilder()
    .setColor("#00BFFF")
    .setTitle("Robux Entregados")
    .setDescription(
      `**¡Un usuario acaba de recibir su tarjeta de regalo!**\n\n` +
      `**Usuario de Roblox:** ${usuario}\n` +
      `**Perfil:** [Ver perfil](${perfil})\n\n` +
      `🎯 ¿Tú también quieres ganar? Invita +2 personas ahorita mismo.\n` +
      `🔒 Pagos seguros por Roblox Corporation.`
    );

  if (avatar) embed.setThumbnail(avatar);

  await interaction.reply({ embeds: [embed] });
});

async function start() {
  const token = process.env.DISCORD_TOKEN;
  const clientId = process.env.CLIENT_ID;
  const guildId = process.env.GUILD_ID;

  if (!token || !clientId || !guildId) {
    throw new Error("Faltan variables de configuración.");
  }

  const rest = new REST({ version: "10" }).setToken(token);

  await rest.put(
    Routes.applicationGuildCommands(clientId, guildId),
    { body: [command.toJSON()] }
  );

  await client.login(token);
}

start().catch(console.error);
