const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    nom: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    },
    solde: {
        type: Number,
        default: 1500 // Solde de bienvenue
    },
    transactions: [{
        titre: String,
        montant: Number,
        typeTx: { type: String, enum: ['positive', 'negative'] },
        date: { type: Date, default: Date.now }
    }],
    dateCreation: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('User', UserSchema);
