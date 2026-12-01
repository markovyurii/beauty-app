const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Service = require('../models/Service');
const Appointment = require('../models/Appointment');
const Client = require('../models/Client');
const { sendTelegramNotification, escapeHtml } = require('../utils/telegram');

// 1. Список усіх майстрів студії (тільки ім'я та вихідні дні)
router.get('/masters', async (req, res) => {
  try {
    const masters = await User.find({ role: 'user' }, 'name daysOff');
    res.json(masters);
  } catch (error) {
    res.status(500).json({ message: 'Помилка завантаження майстрів' });
  }
});

// 2. Прайс-лист обраного майстра
router.get('/services', async (req, res) => {
  try {
    const { masterId } = req.query;
    if (!masterId)
      return res.status(400).json({ message: 'Не вказано майстра' });
    const services = await Service.find({ masterId });
    res.json(services);
  } catch (error) {
    res.status(500).json({ message: 'Помилка завантаження послуг' });
  }
});

// 3. Вільні слоти майстра на обрану дату
router.get('/slots', async (req, res) => {
  try {
    const { masterId, date } = req.query;
    if (!masterId || !date) {
      return res.status(400).json({ message: 'Оберіть майстра та дату' });
    }

    const master = await User.findById(masterId);
    if (!master)
      return res.status(404).json({ message: 'Майстра не знайдено' });

    // Якщо день вихідний — одразу повертаємо порожній список
    if (master.daysOff?.includes(date)) {
      return res.json({ isDayOff: true, slots: [] });
    }

    const startOfDay = new Date(`${date}T00:00:00.000`);
    const endOfDay = new Date(`${date}T23:59:59.999`);

    const appointments = await Appointment.find({
      masterId,
      date: { $gte: startOfDay, $lte: endOfDay },
    }).populate('service');

    // Генеруємо всі інтервали з 09:00 до 21:00 (крок 30 хв)
    const slots = [];
    for (let h = 9; h < 21; h++) {
      for (const m of [0, 30]) {
        const timeStr = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
        const slotMinutes = h * 60 + m;

        const isBusy = appointments.some((app) => {
          const appDate = new Date(app.date);
          const startMin = appDate.getHours() * 60 + appDate.getMinutes();
          const duration = app.service?.duration || 60;
          return slotMinutes >= startMin && slotMinutes < startMin + duration;
        });

        const slotDateTime = new Date(`${date}T${timeStr}:00`);
        const isPast = slotDateTime <= new Date();

        slots.push({ time: timeStr, isBusy: isBusy || isPast });
      }
    }

    res.json({ isDayOff: false, slots });
  } catch (error) {
    console.error('Помилка /slots:', error);
    res.status(500).json({ message: 'Помилка завантаження розкладу' });
  }
});

// 4. Створення онлайн-запису клієнтом
router.post('/book', async (req, res) => {
  try {
    const { masterId, serviceId, date, time, clientName, clientPhone } =
      req.body;
    if (
      !masterId ||
      !serviceId ||
      !date ||
      !time ||
      !clientName ||
      !clientPhone
    ) {
      return res
        .status(400)
        .json({ message: 'Заповніть усі обовʼязкові поля' });
    }

    const service = await Service.findById(serviceId);
    if (!service)
      return res.status(404).json({ message: 'Послугу не знайдено' });

    // 1. Заборона запису у вихідний день майстра
    const master = await User.findById(masterId);
    if (!master)
      return res.status(404).json({ message: 'Майстра не знайдено' });
    if (master.daysOff?.includes(date)) {
      return res.status(400).json({ message: 'У майстра вихідний у цей день' });
    }

    // 2. Заборона запису в минулий час
    const requestedStart = new Date(`${date}T${time}:00`);
    if (requestedStart <= new Date()) {
      return res
        .status(400)
        .json({ message: 'Цей час уже минув. Оберіть інший слот' });
    }

    // 3. Перевірка накладки з іншими записами (з урахуванням тривалості процедур!)
    const requestedEnd = new Date(
      requestedStart.getTime() + (service.duration || 60) * 60000,
    );
    const startOfDay = new Date(`${date}T00:00:00`);
    const endOfDay = new Date(`${date}T23:59:59`);

    const existingAppointments = await Appointment.find({
      masterId,
      date: { $gte: startOfDay, $lte: endOfDay },
    }).populate('service');

    const hasConflict = existingAppointments.some((app) => {
      const appStart = new Date(app.date);
      const appEnd = new Date(
        appStart.getTime() + (app.service?.duration || 60) * 60000,
      );
      return requestedStart < appEnd && requestedEnd > appStart;
    });

    if (hasConflict) {
      return res.status(409).json({
        message: 'На жаль, цей час щойно зайняли. Оберіть інше вільне віконце!',
      });
    }

    const digits = clientPhone.replace(/\D/g, '');
    const formattedPhone = digits.startsWith('380')
      ? `+${digits}`
      : digits.startsWith('0')
        ? `+38${digits}`
        : `+${digits}`;

    const client = await Client.findOneAndUpdate(
      { phone: formattedPhone, masterId },
      { $set: { name: clientName.trim() } },
      { upsert: true, new: true },
    );

    const newAppointment = await Appointment.create({
      clientName: clientName.trim(),
      clientPhone: formattedPhone,
      service: service._id,
      masterId,
      date: new Date(`${date}T${time}:00`),
      finalPrice: service.price,
    });

    if (master.telegramChatId) {
      const msg =
        `🔔 <b>Новий онлайн-запис!</b>\n\n` +
        `👤 <b>Клієнт:</b> ${escapeHtml(clientName.trim())} (${formattedPhone})\n` +
        `💅 <b>Послуга:</b> ${escapeHtml(service.name)} (${service.price} ₴)\n` +
        `📅 <b>Дата та час:</b> ${date} о <b>${time}</b>`;
      await sendTelegramNotification(master.telegramChatId, msg);
    }

    if (client.telegramChatId) {
      const clientMsg =
        `💖 <b>Ви записані у Студію 23!</b>\n\n` +
        `👩‍🎨 <b>Майстер:</b> ${escapeHtml(master.name)}\n` +
        `💅 <b>Послуга:</b> ${escapeHtml(service.name)} (${service.price} ₴)\n` +
        `📅 <b>Дата та час:</b> ${date} о <b>${time}</b>\n\n` +
        `Чекаємо на вас у м. Тернопіль ✨`;
      await sendTelegramNotification(client.telegramChatId, clientMsg);
    }

    res.status(201).json({
      message: 'Запис успішно створено!',
      appointment: newAppointment,
      clientId: client._id,
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: 'Не вдалося створити запис', error: error.message });
  }
});

// Популярні послуги салону для візитівки
router.get('/popular-services', async (req, res) => {
  try {
    const services = await Service.find().limit(6);
    res.json(services);
  } catch (error) {
    res.status(500).json({ message: 'Помилка завантаження послуг' });
  }
});

module.exports = router;
