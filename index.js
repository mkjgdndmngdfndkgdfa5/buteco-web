require('dotenv').config();
const server = require('./src/server');

const PORT = process.env.PORT || 3000;
const BOT_API_URL = process.env.BOT_API_URL || 'http://localhost:3001';

console.log(`[Web] Painel iniciando...`);
console.log(`[Web] Conectando à API do Bot: ${BOT_API_URL}`);

server.start(PORT);
