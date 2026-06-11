require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');
const recipeRoutes = require('../routes/recipesRoutes');
const authRoutes = require('../routes/authRoutes');
const favoritesRoutes = require('../routes/favoritesRoutes');
const usersRoutes = require('../routes/usersRoutes');
const { initializeDatabase } = require('../services/dbInit');
const { closePool } = require('../services/db');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: '12mb' }));

app.use('/api/recipes', recipeRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/favorites', favoritesRoutes);
app.use('/api/users', usersRoutes);

app.use('/assets', express.static(path.join(__dirname, '..', 'frontend')));
app.use(express.static(path.join(__dirname, '..', 'public')));

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

app.get('/catalog', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'catalog.html'));
});

app.get('/recipe/:id', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'recipe.html'));
});

app.get('/favorites', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'favorites.html'));
});

app.get('/account', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'account.html'));
});

app.get('/account/profile-edit', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'account.html'));
});

app.get('/account/create-recipe', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'account.html'));
});

app.get('/account/my-recipes', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'account.html'));
});

app.get('/users', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'users.html'));
});

app.get('/user/:id', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'user.html'));
});

app.use((req, res) => {
  res.status(404).json({ message: 'Маршрут не знайдено' });
});

app.use((err, req, res, _next) => {
  console.error('Server error:', err.message);

  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    message: err.message || 'Внутрішня помилка сервера'
  });
});

const startServer = async () => {
  await initializeDatabase();

  const server = app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });

  const shutdown = async () => {
    server.close(async () => {
      await closePool();
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
};

startServer().catch(async (error) => {
  console.error('Failed to start server:', error.message);
  await closePool();
  process.exit(1);
});
