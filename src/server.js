const express = require('express');
const session = require('express-session');
const path = require('path');
const axios = require('axios');

const app = express();
const PORT = process.env.PORT || 3000;
const BOT_API_URL = process.env.BOT_API_URL || 'http://localhost:3001';

// Discord permission flags (bitwise)
const PERMISSIONS = {
  Administrator: 0x8,
  ManageGuild: 0x20
};

// Configurações do EJS e estáticos
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/health', (_req, res) => res.status(200).send('ok'));

// Configuração de Sessão
app.use(session({
  secret: process.env.SESSION_SECRET || 'ButecoDaLia2k60@',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false }
}));

// Middleware de Autenticação
function isAuthenticated(req, res, next) {
  if (req.session.user) return next();
  res.redirect('/login');
}

// --- Rotas de Autenticação Discord ---
app.get('/login', (req, res) => {
  const authorizeUrl = `https://discord.com/api/oauth2/authorize?client_id=${process.env.CLIENT_ID}&redirect_uri=${encodeURIComponent(process.env.REDIRECT_URI)}&response_type=code&scope=identify%20guilds`;
  res.redirect(authorizeUrl);
});

app.get('/auth/callback', async (req, res) => {
  const { code } = req.query;
  if (!code) return res.redirect('/');

  try {
    const params = new URLSearchParams();
    params.append('client_id', process.env.CLIENT_ID);
    params.append('client_secret', process.env.CLIENT_SECRET);
    params.append('grant_type', 'authorization_code');
    params.append('code', code);
    params.append('redirect_uri', process.env.REDIRECT_URI);

    const tokenResponse = await axios.post('https://discord.com/api/oauth2/token', params, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    });

    const accessToken = tokenResponse.data.access_token;

    const userResponse = await axios.get('https://discord.com/api/users/@me', {
      headers: { Authorization: `Bearer ${accessToken}` }
    });

    const guildsResponse = await axios.get('https://discord.com/api/users/@me/guilds', {
      headers: { Authorization: `Bearer ${accessToken}` }
    });

    req.session.user = userResponse.data;
    req.session.guilds = guildsResponse.data;
    req.session.accessToken = accessToken;

    res.redirect('/dashboard');
  } catch (error) {
    console.error('[Web] Erro no callback:', error.response?.data || error.message);
    res.send('Erro ao logar com o Discord.');
  }
});

app.get('/logout', (req, res) => {
  req.session.destroy();
  res.redirect('/');
});

// --- Rotas Principais ---
app.get('/', (req, res) => {
  res.render('index', { user: req.session.user });
});perms = BigInt(guild.permissions);
    const hasAdmin = (perms & BigInt(PERMISSIONS.Administrator)) === BigInt(PERMISSIONS.Administrator);
    const hasManageGuild = (perms & BigInt(PERMISSIONS.ManageGuild)) === BigInt(PERMISSIONS.ManageGuild)
app.get('/dashboard', isAuthenticated, (req, res) => {
  const adminGuilds = req.session.guilds.filter(guild => {
    const isOwner = guild.owner;
    const hasAdmin = (BigInt(guild.permissions) & PermissionsBitField.Flags.Administrator) === PermissionsBitField.Flags.Administrator;
    const hasManageGuild = (BigInt(guild.permissions) & PermissionsBitField.Flags.ManageGuild) === PermissionsBitField.Flags.ManageGuild;
    return isOwner || hasAdmin || hasManageGuild;
  });

  res.render('dashboard', { user: req.session.user, guilds: adminGuilds });
});

app.get('/manage/:guildId', isAuthenticated, async (req, res) => {
  const { guildId } = req.params;
  
  const guild = req.session.guilds.find(g => g.id === guildId);
  if (!guild) return res.redirect('/dashboard');

  const perms = BigInt(guild.permissions);
  const hasAdmin = (BigInt(guild.permissions) & PermissionsBitField.Flags.Administrator) === PermissionsBitField.Flags.Administrator;

  if (!isOwner && !hasAdmin) {
    return res.send('Você não tem permissão para gerenciar este servidor.');
  }

  try {
    // Buscar dados da API do bot
    const influencersRes = await axios.get(`${BOT_API_URL}/api/influencers/${guildId}`);
    const influencers = influencersRes.data || [];

    res.render('manage', { 
      user: req.session.user, 
      guild, 
      influencers
    });
  } catch (error) {
    console.error('[Web] Erro ao buscar dados:', error.message);
    res.send('Erro ao carregar dados do bot.');
  }
});

// --- Rotas de API para Dados ---
app.get('/api/influencers/:guildId', isAuthenticated, async (req, res) => {
  const { guildId } = req.params;
  try {
    const response = await axios.get(`${BOT_API_URL}/api/influencers/${guildId}`);
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/members/:guildId/:infId', isAuthenticated, async (req, res) => {
  const { guildId, infId } = req.params;
  try {
    const response = await axios.get(`${BOT_API_URL}/api/members/${guildId}/${infId}`);
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/member-stats/:guildId/:infId', isAuthenticated, async (req, res) => {
  const { guildId, infId } = req.params;
  try {
    const response = await axios.get(`${BOT_API_URL}/api/member-stats/${guildId}/${infId}`);
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

function start(port) {
  app.listen(port, '0.0.0.0', () => {
    console.log(`[Web] Painel online em http://localhost:${port}`);
  });
}

module.exports = { start };
