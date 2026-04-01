const { 
  Client, 
  GatewayIntentBits, 
  ActionRowBuilder, 
  ButtonBuilder, 
  ButtonStyle, 
  ModalBuilder, 
  TextInputBuilder, 
  TextInputStyle,
  StringSelectMenuBuilder,
  EmbedBuilder
} = require('discord.js');

const fs = require('fs');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds, 
    GatewayIntentBits.GuildMessages, 
    GatewayIntentBits.MessageContent
  ]
});

const TOKEN = "MTQ4ODY0NDQwOTE2MjQ2NTM0MA.Gw7c87.PItDh4ZUVuUrlGz74LiqiyZ2zm9-t2CyppFq9M";

function loadData() {
  return JSON.parse(fs.readFileSync('data.json'));
}

function saveData(data) {
  fs.writeFileSync('data.json', JSON.stringify(data, null, 2));
}

function generateEmbed() {
  const data = loadData();

  const embed = new EmbedBuilder()
    .setTitle("📦 Liste des armes")
    .setColor(0x00AE86);

  if (data.armes.length === 0) {
    embed.setDescription("Aucune arme enregistrée.");
    return embed;
  }

  let desc = "";

  data.armes
    .sort((a, b) => a.nom.localeCompare(b.nom))
    .forEach((arme, i) => {
      desc += `**${arme.nom} n°${i + 1}**\n\`${arme.id}\`\n\n`;
    });

  embed.setDescription(desc);

  return embed;
}

function getButtons() {
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId('add')
      .setLabel('➕ Ajouter')
      .setStyle(ButtonStyle.Success),

    new ButtonBuilder()
      .setCustomId('delete_select')
      .setLabel('🗑️ Supprimer')
      .setStyle(ButtonStyle.Danger),

    new ButtonBuilder()
      .setCustomId('refresh')
      .setLabel('🔄 Rafraîchir')
      .setStyle(ButtonStyle.Primary)
  );
}

client.once('ready', () => {
  console.log(`Connecté en tant que ${client.user.tag}`);
});

client.on('interactionCreate', async interaction => {

  if (interaction.isButton() && interaction.customId === 'add') {

    const modal = new ModalBuilder()
      .setCustomId('addModal')
      .setTitle('Ajouter une arme');

    const nameInput = new TextInputBuilder()
      .setCustomId('name')
      .setLabel("Nom de l'arme")
      .setStyle(TextInputStyle.Short);

    const idInput = new TextInputBuilder()
      .setCustomId('id')
      .setLabel("ID de l'arme")
      .setStyle(TextInputStyle.Short);

    modal.addComponents(
      new ActionRowBuilder().addComponents(nameInput),
      new ActionRowBuilder().addComponents(idInput)
    );

    await interaction.showModal(modal);
  }

  if (interaction.isModalSubmit() && interaction.customId === 'addModal') {

    const name = interaction.fields.getTextInputValue('name');
    const id = interaction.fields.getTextInputValue('id');

    const data = loadData();

    data.armes.push({ nom: name, id: id });

    saveData(data);

    await interaction.reply({ content: "✅ Arme ajoutée !", ephemeral: true });
  }

  if (interaction.isButton() && interaction.customId === 'delete_select') {

    const data = loadData();

    if (data.armes.length === 0) {
      return interaction.reply({ content: "❌ Rien à supprimer.", ephemeral: true });
    }

    const menu = new StringSelectMenuBuilder()
      .setCustomId('delete_menu')
      .setPlaceholder('Choisir une arme')
      .addOptions(
        data.armes.map((arme, index) => ({
          label: arme.nom,
          description: arme.id,
          value: index.toString()
        }))
      );

    const row = new ActionRowBuilder().addComponents(menu);

    await interaction.reply({
      content: "🗑️ Choisis une arme à supprimer :",
      components: [row],
      ephemeral: true
    });
  }

  if (interaction.isStringSelectMenu() && interaction.customId === 'delete_menu') {

    const index = interaction.values[0];
    const data = loadData();

    data.armes.splice(index, 1);

    saveData(data);

    await interaction.update({
      content: "🗑️ Arme supprimée !",
      components: []
    });
  }

  if (interaction.isButton() && interaction.customId === 'refresh') {
    await interaction.update({
      embeds: [generateEmbed()],
      components: [getButtons()]
    });
  }
});

client.on('messageCreate', async message => {
  if (message.content === "!armes") {
    await message.channel.send({
      embeds: [generateEmbed()],
      components: [getButtons()]
    });
  }
});

client.login(TOKEN);