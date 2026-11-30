const express = require('express');
const router = express.Router();
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const authMiddleware = require('../middleware/authMiddleware');
const Service = require('../models/Service');
const Client = require('../models/Client');
const Appointment = require('../models/Appointment');

router.post('/register', async (req, res) => {
  try {
    const { name, login, password } = req.body;
    const existingUser = await User.findOne({ login });
    if (existingUser) {
      return res
        .status(400)
        .json({ message: 'Користувач з таким логіном вже існує' });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({
      name,
      login,
      password: hashedPassword,
    });

    await newUser.save();
    const token = jwt.sign(
      {
        userId: newUser._id,
        name: newUser.name,
        login: newUser.login,
        role: newUser.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: '30d' },
    );
    res.status(201).json({
      token,
      user: {
        id: newUser._id,
        name: newUser.name,
        login: newUser.login,
        role: newUser.role,
      },
      message: 'Користувач успішно зареєстрований',
    });
  } catch (error) {
    console.error('[Auth Register] Помилка:', error);
    res.status(500).json({ message: 'Сервер тимчасово недоступний' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { login, password } = req.body;
    const user = await User.findOne({ login });
    if (!user) {
      return res.status(400).json({ message: 'Невірний логін або пароль' });
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Невірний логін або пароль' });
    }
    const token = jwt.sign(
      {
        userId: user._id,
        name: user.name,
        login: user.login,
        role: user.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: '30d' },
    );
    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        login: user.login,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('[Auth Login] Помилка:', error);
    res.status(500).json({ message: 'Сервер тимчасово недоступний' });
  }
});

router.post('/migrate-old-data', authMiddleware, async (req, res) => {
  try {
    const filter = { masterId: { $exists: false } };
    const update = { $set: { masterId: req.user.userId } };

    await Promise.all([
      Service.updateMany(filter, update),
      Client.updateMany(filter, update),
      Appointment.updateMany(filter, update),
    ]);

    res
      .status(200)
      .json({
        message: 'Усі попередні дані успішно привʼязано до вашого профілю!',
      });
  } catch (error) {
    console.error('[Migrate] Помилка:', error);
    res.status(500).json({ error: error.message });
  }
});



module.exports = router;
