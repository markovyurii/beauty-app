process.env.TZ = 'Europe/Kiev';
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

// Імпортуємо моделі для аналітики
const Appointment = require('./models/Appointment');

// Імпортуємо модулі маршрутів
const serviceRoutes = require('./routes/serviceRoutes');
const clientRoutes = require('./routes/clientRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes');
const calendarRoutes = require('./routes/calendarRoutes');
const authRoutes = require('./routes/authRoutes');
const publicRoutes = require('./routes/publicRoutes');
const telegramRoutes = require('./routes/telegramRoutes');

//Імпортуємо authMiddleware для авторизації
const authMiddleware = require('./middleware/authMiddleware');

const app = express();

app.use(
  cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'X-Requested-With',
      'Accept',
    ],
  }),
);
app.use(express.json());

// ПІДКЛЮЧЕННЯ ДО MONGODB (Для Vercel Serverless – підключається при кожному виклику функції)

let mongoConnectionPromise = null;

async function connectToMongoDB() {
  if (mongoose.connection.readyState === 1) {
    return;
  }

  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI відсутня в налаштуваннях');
  }

  if (!mongoConnectionPromise) {
    mongoConnectionPromise = mongoose
      .connect(process.env.MONGO_URI, {
        serverSelectionTimeoutMS: 8000,
      })
      .then(() => {
        console.log('[DB] MongoDB успішно підключена');
        mongoose.connection
          .collection('clients')
          .dropIndex('phone_1')
          .catch(() => {});
      })
      .catch((error) => {
        mongoConnectionPromise = null;
        throw error;
      });
  }

  return mongoConnectionPromise;
}

// Перед обробкою API-запитів чекаємо на підключення до бази
app.use(async (req, res, next) => {
  try {
    await connectToMongoDB();
    next();
  } catch (error) {
    console.error('[DB] Помилка підключення:', error.name, error.message);

    res.status(503).json({
      error: 'База даних тимчасово недоступна',
      reason: error.message,
    });
  }
});

app.use('/api/public', publicRoutes);

// ==========================================
// 📊 ЕНДПОІНТ АНАЛІТИКИ (ЗАЛІЗОБЕТОННО ВИПРАВЛЕНИЙ З $)
// ==========================================
app.get('/api/analytics', authMiddleware, async (req, res) => {
  try {
    const queryDate = req.query.date ? new Date(req.query.date) : new Date();

    if (Number.isNaN(queryDate.getTime())) {
      return res.status(400).json({
        error: 'Некоректна дата',
      });
    }

    const now = new Date();
    const startOfDay = new Date(queryDate);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(queryDate);
    endOfDay.setHours(23, 59, 59, 999);

    const startOfMonth = new Date(
      queryDate.getFullYear(),
      queryDate.getMonth(),
      1,
    );

    const endOfMonth = new Date(
      queryDate.getFullYear(),
      queryDate.getMonth() + 1,
      1,
    );

    const checkLimit = new Date(now);
    checkLimit.setDate(checkLimit.getDate() + 1);

    const [dayResult, monthResult] = await Promise.all([
      Appointment.aggregate([
        {
          $match: {
            masterId: new mongoose.Types.ObjectId(req.user.userId),
            date: {
              $gte: startOfDay,
              $lte: endOfDay,
            },
          },
        },
        {
          $group: {
            _id: null,
            total: { $sum: { $ifNull: ['$finalPrice', 0] } },
          },
        },
      ]),

      Appointment.aggregate([
        {
          $match: {
            masterId: new mongoose.Types.ObjectId(req.user.userId),
            date: {
              $gte: startOfMonth,
              $lt: endOfMonth,
              $lte: checkLimit,
            },
          },
        },
        {
          $group: {
            _id: null,
            total: { $sum: { $ifNull: ['$finalPrice', 0] } },
          },
        },
      ]),
    ]);

    res.status(200).json({
      day: {
        total: dayResult[0]?.total ?? 0,
      },
      month: {
        total: monthResult[0]?.total ?? 0,
      },
    });
  } catch (error) {
    console.error('[Analytics] Помилка:', error);
    res.status(500).json({
      error: 'Не вдалося завантажити аналітику',
    });
  }
});

app.use('/api/telegram', telegramRoutes);

// ==========================================
// 🛣 ПІДКЛЮЧЕННЯ РОУТЕРІВ ДО ЕКСПРЕСУ (API)
// ==========================================
app.use('/api/services', authMiddleware, serviceRoutes);
app.use('/api/clients', authMiddleware, clientRoutes);
app.use('/api/appointments', authMiddleware, appointmentRoutes);
app.use('/api/calendar', authMiddleware, calendarRoutes);
app.use('/api/auth', authRoutes);
app.get('/', (req, res) => res.send('Сервер Studio 23 API працює!'));

if (require.main === module) {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`🚀 Локальний сервер запущено на http://localhost:${PORT}`);
  });
}

module.exports = app;
