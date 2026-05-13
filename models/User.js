// models/User.js
const mongoose = require('mongoose');

// Definimos el esquema (estructura) que tendrá nuestro usuario en la base de datos
const userSchema = new mongoose.Schema({
    usuario: {
        type: String,
        required: true,
        unique: true // Evita que existan dos usuarios con el mismo nombre
    },
    contrasena: {
        type: String,
        required: true
    }
});

// Exportamos el modelo para poder usarlo en app.js
module.exports = mongoose.model('User', userSchema);