const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Middleware d'authentification pour vérifier le token
const auth = (req, res, next) => {
    const token = req.header('x-auth-token');

    if (!token) {
        return res.status(401).json({ message: 'Pas de token, autorisation refusée.' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded.user;
        next();
    } catch (err) {
        res.status(401).json({ message: 'Le token est invalide.' });
    }
};

// Obtenir le profil de l'utilisateur connecté
router.get('/profile', auth, async (req, res) => {
    try {
        // Retoune l'utilisateur sans le mot de passe
        const user = await User.findById(req.user.id).select('-password');
        res.json(user);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Erreur Serveur');
    }
});

// Route ADMIN : Obtenir tous les utilisateurs
router.get('/all', async (req, res) => {
    try {
        const users = await User.find().select('-password').sort({ dateCreation: -1 });
        res.json(users);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Erreur Serveur');
    }
});

// Route POST : Effectuer un virement
router.post('/transfer', auth, async (req, res) => {
    try {
        const { emailDestinataire, montant } = req.body;
        const montantNum = parseFloat(montant);

        if (!emailDestinataire || isNaN(montantNum) || montantNum <= 0) {
            return res.status(400).json({ message: 'Montant ou destinataire invalide.' });
        }

        // Trouver l'expéditeur
        const sender = await User.findById(req.user.id);
        
        if (sender.email === emailDestinataire) {
            return res.status(400).json({ message: 'Vous ne pouvez pas faire un virement vers vous-même.' });
        }
        
        if (sender.solde < montantNum) {
            return res.status(400).json({ message: 'Solde insuffisant.' });
        }

        // Trouver le destinataire
        const receiver = await User.findOne({ email: emailDestinataire });
        if (!receiver) {
            return res.status(404).json({ message: 'Aucun compte associé à cet email.' });
        }

        // Effectuer le virement
        sender.solde -= montantNum;
        receiver.solde += montantNum;

        // Historique
        sender.transactions.unshift({
            titre: `Virement émis - vers ${receiver.nom}`,
            montant: montantNum,
            typeTx: 'negative'
        });

        receiver.transactions.unshift({
            titre: `Virement reçu - de ${sender.nom}`,
            montant: montantNum,
            typeTx: 'positive'
        });

        await sender.save();
        await receiver.save();

        res.json({ message: 'Virement effectué avec succès !', solde: sender.solde });

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Erreur Serveur');
    }
});

module.exports = router;
