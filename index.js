require('dotenv').config();
const TelegramBot = require('node-telegram-bot-api');
const mongoose = require('mongoose');
const Usuario = require('./Usuario');

// Conectar a MongoDB
mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
    .then(() => console.log('✅ Conectado a MongoDB'))
    .catch(err => console.log('❌ Error MongoDB:', err));

// Inicializar bot
const bot = new TelegramBot(process.env.TELEGRAM_BOT_TOKEN, { polling: true });

// Comando /start
bot.onText(/\/start/, (msg) => {
    const chatId = msg.chat.id;
    bot.sendMessage(chatId, '¡Hola! Soy tu bot Kevin_XYZ_Bot. Escribe /ayuda para ver comandos.');
});

// Comando /ayuda
bot.onText(/\/ayuda/, (msg) => {
    const chatId = msg.chat.id;
    const ayuda = `
Comandos disponibles:
/usuarios - Ver lista de usuarios
/crear nombre,email - Crear nuevo usuario
/estado - Ver estado del servidor
`;
    bot.sendMessage(chatId, ayuda);
});

// Comando /usuarios
bot.onText(/\/usuarios/, async (msg) => {
    const chatId = msg.chat.id;
    try {
        const usuarios = await Usuario.find().sort({ createdAt: -1 }).limit(5);
        if (usuarios.length === 0) return bot.sendMessage(chatId, 'No hay usuarios registrados.');
        let respuesta = 'Últimos 5 usuarios:\n\n';
        usuarios.forEach(u => {
            respuesta += `• ${u.nombre} (${u.email})\n`;
        });
        bot.sendMessage(chatId, respuesta);
    } catch (error) {
        bot.sendMessage(chatId, '❌ Error obteniendo usuarios');
    }
});

// Comando /crear nombre,email
bot.onText(/\/crear (.+)/, async (msg, match) => {
    const chatId = msg.chat.id;
    const [nombre, email] = match[1].split(',');
    if (!nombre || !email) return bot.sendMessage(chatId, 'Formato incorrecto. Ejemplo: /crear Juan,john@example.com');

    try {
        const usuario = new Usuario({ nombre: nombre.trim(), email: email.trim() });
        await usuario.save();
        bot.sendMessage(chatId, `✅ Usuario ${nombre} creado correctamente.`);
    } catch (error) {
        bot.sendMessage(chatId, '❌ Error creando usuario');
    }
});

// Comando /estado
bot.onText(/\/estado/, (msg) => {
    const chatId = msg.chat.id;
    const uptime = process.uptime();
    const memoria = process.memoryUsage();
    const respuesta = `
Servidor activo desde: ${Math.floor(uptime)} segundos
Uso de memoria:
  RSS: ${(memoria.rss / 1024 / 1024).toFixed(2)} MB
  Heap Total: ${(memoria.heapTotal / 1024 / 1024).toFixed(2)} MB
  Heap Usado: ${(memoria.heapUsed / 1024 / 1024).toFixed(2)} MB
`;
    bot.sendMessage(chatId, respuesta);
});
