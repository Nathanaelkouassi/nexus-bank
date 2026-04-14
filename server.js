require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const app = express();

// Middleware
app.use(cors());
app.use(express.json()); // Permet à express de lire le JSON

// Servir les fichiers statiques (le frontend) depuis le répertoire courant
app.use(express.static(path.join(__dirname)));

// Connexion à la base de données MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB Connecté avec succès !'))
  .catch(err => console.log('Erreur de connexion MongoDB :', err));

// Routes de l'API REST
app.use('/api/auth', require('./routes/auth'));
app.use('/api/user', require('./routes/user'));

// Route par défaut qui pointe vers l'index.html
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Lancement du serveur
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Serveur démarré sur http://localhost:${PORT}`);
});
