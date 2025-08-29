require('dotenv').config();
const express = require('express');
const pool = require('./db');

const app = express();
app.use(express.json());

const port = process.env.PORT || 3000;

// Manejo de errores de la base de datos
const handleDbError = (res, error) => {
    console.error('Error de acceso DB:', error);
    res.status(500).json({ error: 'Error interno en el servidor' });
};

// GET /vehiculos - obtener todos los vehículos
app.get('/vehiculos', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM vehiculos');
        res.status(200).json(rows);
    } catch (error) {
        handleDbError(res, error);
    }
});

// POST /vehiculos - insertar un vehículo nuevo
app.post('/vehiculos', async (req, res) => {
    try {
        const { marca, modelo, color, placa } = req.body;

        if (!marca || !modelo || !color || !placa) {
            return res.status(400).json({ error: 'Faltan campos obligatorios' });
        }

        const [result] = await pool.query(
            'INSERT INTO vehiculos (marca, modelo, color, placa) VALUES (?, ?, ?, ?)',
            [marca, modelo, color, placa]
        );

        res.status(201).json({ message: 'Vehículo insertado', id: result.insertId });
    } catch (error) {
        handleDbError(res, error);
    }
});

// Servidor en escucha
app.listen(port, () => {
    console.log(`Servidor corriendo en http://localhost:${port}`);
});


// PUT /vehiculos/:id - actualizar un vehículo por ID
app.put('/vehiculos/:id', async (req, res) => {
    const { id } = req.params;
    const { marca, modelo, color, placa } = req.body;

    if (!marca || !modelo || !color || !placa) {
        return res.status(400).json({ error: 'Faltan campos obligatorios' });
    }

    try {
        const [result] = await pool.query(
            'UPDATE vehiculos SET marca = ?, modelo = ?, color = ?, placa = ? WHERE id = ?',
            [marca, modelo, color, placa, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Vehículo no encontrado' });
        }

        res.status(200).json({ message: 'Vehículo actualizado correctamente' });
    } catch (error) {
        handleDbError(res, error);
    }
});
