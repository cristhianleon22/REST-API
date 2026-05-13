// app.js
require('dotenv').config(); // Carga las variables del archivo .env
const express = require('express');
const mongoose = require('mongoose');
const User = require('./models/User'); // Importamos nuestro modelo de usuario

const app = express();

// Middleware fundamental: Permite que nuestra API entienda datos en formato JSON que lleguen en las peticiones
app.use(express.json());


// CONEXIÓN A LA BASE DE DATOS (MongoDB Atlas)

mongoose.connect(process.env.MONGO_URI)  // La URI de conexión se obtiene de las variables de entorno .env
    .then(() => console.log('Conexión exitosa a MongoDB Atlas'))
    .catch((error) => console.error('Error conectando a MongoDB:', error));


// RUTA 1: REGISTRO DE USUARIO

app.post('/registro', async (req, res) => {
    try {
        // Extraemos el usuario y la contraseña del cuerpo de la petición (lo que envía el cliente)
        const { usuario, contrasena } = req.body;

        // Validamos que se envíen ambos campos
        if (!usuario || !contrasena) {
            return res.status(400).json({ mensaje: 'Debe enviar usuario y contraseña' });
        }

        // Creamos una nueva instancia del usuario con los datos recibidos
        const nuevoUsuario = new User({ usuario, contrasena });
        
        // Guardamos el usuario en la base de datos
        await nuevoUsuario.save();

        res.status(201).json({ mensaje: 'Usuario registrado exitosamente' });
    } catch (error) {
        // Si el error es código 11000, significa que el usuario ya existe (por la regla 'unique' en el modelo)
        if (error.code === 11000) {
            return res.status(400).json({ mensaje: 'El usuario ya existe' });
        }
        res.status(500).json({ mensaje: 'Error al registrar el usuario', error });
    }
});


// RUTA 2: INICIO DE SESIÓN (Autenticación)

app.post('/login', async (req, res) => {
    try {
        const { usuario, contrasena } = req.body;

        // Buscamos en la base de datos si existe un registro con ese nombre de usuario
        const usuarioEncontrado = await User.findOne({ usuario });

        // Si no existe el usuario, o si la contraseña no coincide
        if (!usuarioEncontrado || usuarioEncontrado.contrasena !== contrasena) {
            // Se devuelve el mensaje exacto de "error en la autenticación" como pide la evidencia
            return res.status(401).json({ mensaje: 'Error en la autenticación' });
        }

        // Si pasa las validaciones anteriores, la autenticación es correcta
        res.status(200).json({ mensaje: 'Autenticación satisfactoria' });

    } catch (error) {
        res.status(500).json({ mensaje: 'Error en el servidor al intentar iniciar sesión' });
    }
});


// INICIALIZACIÓN DEL SERVIDOR
const PORT = process.env.PORT || 10000;
app.listen(PORT, () => {
    console.log(`Servidor de autenticación corriendo en el puerto ${PORT}!`);
});