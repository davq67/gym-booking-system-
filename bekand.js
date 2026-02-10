require('dotenv').config();
const express = require('express');
const sql = require('mssql');

const app = express();
app.use(express.json());

const dbConfig = {
    user: 'sa',
    password: process.env.DB_PASSWORD,
    database: 'GymBookingSystem',
    server: 'localhost',
    options: { encrypt: false, trustServerCertificate: true }
};

app.get('/bookings', async (req, res) => {
    try {
        const pool = await sql.connect(dbConfig);
        const result = await pool.request().query.query(`
        SELECT B.BookingID, U.FullName, A.ActivityName, B.StartTime, B.EndTime
        FROM Bookings B
        JOIN Users U ON B.UserID = U.UserID
        JOIN Activities A ON B.ActivityID = A.ActivityID
    `);

        res.json(result.recordset);
    } catch (err) {
        res.status(500).send(err.message);
    }
});

app.post('/bookings', async (req, res) => {
    const { userId, activityId, startTime, endTime } = req.body;

    try {
        const pool = await sql.connect(dbConfig);
        
   
        const checkConflict = await pool.request()
            .input('activityId', sql.Int, activityId)
            .input('start', sql.DateTime, startTime)
            .input('end', sql.DateTime, endTime)
            .query.query(`
        SELECT TOP 1 1 FROM Bookings 
        WHERE ActivityID = @activityId 
        AND (StartTime < @end AND EndTime > @start)
    `);
        if (checkConflict.recordset.length > 0) {
            return res.status(409).json({ message: 'Это время уже занято' });
        }

        await pool.request()
            .input('userId', sql.Int, userId)
            .input('activityId', sql.Int, activityId)
            .input('start', sql.DateTime, startTime)
            .input('end', sql.DateTime, endTime)
            .query.query(`
        INSERT INTO Bookings (UserID, ActivityID, StartTime, EndTime)
        VALUES (@userId, @activityId, @start, @end)
    `);

        res.status(201).json({ message: 'Бронирование успешно создано' });
    } catch (err) {
        res.status(500).send(err.message);
    }
});

app.listen(3000, () => console.log('Сервер запущен на http://localhost:3000'));
