const express = require('express');
const router = express.Router();
router.use(express.json());
const Appointment = require('../models/Appointment');
const Service = require('../models/Service');
const Client = require('../models/Client');
const formatPhoneNumber = require('../utils/formatPhoneNumber');
const User = require('../models/User.js');

// Створення нового запису клієнта (POST /api/appointments)
router.post('/', async (req, res) => {
  try {
    const { clientName, clientPhone, serviceId, date, customPrice } = req.body;
    const dateOnly = String(date).split('T')[0];
    const user = await User.findById(req.user.userId);
    if (user?.daysOff?.includes(dateOnly)) {
      return res.status(400).json({ message: 'Цей день є вихідним' });
    }

    const targetService = await Service.findById(serviceId);
    if (!targetService)
      return res.status(404).json({ message: 'Послугу не знайдено' });

    const formattedPhone = formatPhoneNumber(clientPhone);

    await Client.findOneAndUpdate(
      { phone: formattedPhone, masterId: req.user.userId },
      { name: clientName, masterId: req.user.userId },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );

    const newAppointment = new Appointment({
      clientName,
      clientPhone: formattedPhone,
      service: serviceId,
      finalPrice:
        customPrice !== undefined && customPrice !== ''
          ? Number(customPrice)
          : targetService.price,
      date,
      masterId: req.user.userId,
    });

    res.status(201).json(await newAppointment.save());
  } catch (error) {
    res.status(400).json({ message: 'Помилка запису', error: error.message });
  }
});

// Отримання записів (GET /api/appointments)
router.get('/', async (req, res) => {
  try {
    const { date } = req.query;
    let filter = {};
    filter.masterId = req.user.userId;
    if (date) {
      const start = new Date(date);
      start.setHours(0, 0, 0, 0);
      const end = new Date(date);
      end.setHours(23, 59, 59, 999);
      filter.date = { $gte: start, $lte: end };
    }
    res
      .status(200)
      .json(
        await Appointment.find(filter).populate('service').sort({ date: 1 }),
      );
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Видалення візиту клієнта (DELETE /api/appointments/:id)
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Appointment.findOneAndDelete({
      _id: req.params.id,
      masterId: req.user.userId,
    });
    if (!deleted) return res.status(404).json({ message: 'Запис не знайдено' });
    res.status(200).json({ message: 'Успішно видалено' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { clientName, clientPhone, serviceId, date, customPrice } = req.body;
    if (date) {
      const dateOnly = String(date).split('T')[0];
      const user = await User.findById(req.user.userId);
      if (user?.daysOff?.includes(dateOnly)) {
        return res
          .status(400)
          .json({ message: 'Неможливо перенести запис на вихідний день!' });
      }
    }
    const appointmentId = req.params.id;
    const targetService = await Service.findById(serviceId);
    if (!targetService)
      return res.status(404).json({ message: 'Послугу не знайдено в прайсі' });
    const formattedPhone = formatPhoneNumber(clientPhone);

    await Client.findOneAndUpdate(
      { phone: formattedPhone, masterId: req.user.userId },
      { name: clientName, masterId: req.user.userId },
      { upsert: true, new: true },
    );

    const updatedAppointment = await Appointment.findOneAndUpdate(
      { _id: appointmentId, masterId: req.user.userId },
      {
        clientName,
        clientPhone: formattedPhone,
        service: serviceId,
        finalPrice:
          customPrice !== undefined && customPrice !== ''
            ? Number(customPrice)
            : targetService.price,
        date: date,
        masterId: req.user.userId,
      },
      { new: true },
    );
    if (!updatedAppointment) {
      return res
        .status(404)
        .json({ message: 'Запис не знайдено в базі даних' });
    }
    res.status(200).json(updatedAppointment);
  } catch (error) {
    // ВИПРАВЛЕНО: Закрили блок catch просто дужкою }, а роутер роута — через });
    console.error('Помилка оновлення візиту:', error.message);
    res
      .status(400)
      .json({ message: 'Помилка оновлення', error: error.message });
  }
});

module.exports = router;
