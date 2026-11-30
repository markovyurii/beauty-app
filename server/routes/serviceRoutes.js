const express = require('express');
const router = express.Router();
router.use(express.json());
const Service = require('../models/Service');

// Отримання прайсу
router.get('/', async (req, res) => {
  try {
    const services = await Service.find({ masterId: req.user.userId });
    res.status(200).json(services);
  } catch (error) {
    res.status(500).json({ message: 'Помилка сервера', error: error.message });
  }
});

// ДОДАВАННЯ ПОСЛУГИ В ПРАЙС (Виправлено типи даних для Express 5)
router.post('/', async (req, res) => {
  try {
    const { name, price, duration } = req.body;

    // Перевірка наявності даних
    if (!name || !price) {
      return res
        .status(400)
        .json({ message: 'Назва та ціна послуги обовʼязкові' });
    }

    const newService = new Service({
      name: String(name).trim(),
      price: Number(price),
      duration: duration ? Number(duration) : 60,
      masterId: req.user.userId, //
    });

    const savedService = await newService.save();
    res.status(201).json(savedService);
  } catch (error) {
    console.error('Помилка MongoDB при створенні послуги:', error.message);
    res
      .status(400)
      .json({ message: 'Помилка валідації послуги', error: error.message });
  }
});

// Оновлення послуги
router.put('/:id', async (req, res) => {
  try {
    const { name, price, duration } = req.body;
    const updateData = {};
    if (name !== undefined) updateData.name = String(name).trim();
    if (price !== undefined) updateData.price = Number(price);
    if (duration !== undefined) updateData.duration = Number(duration);
    const updatedService = await Service.findOneAndUpdate(
      { _id: req.params.id, masterId: req.user.userId },
      updateData,
      { new: true },
    );

    if (!updatedService)
      return res.status(404).json({ message: 'Послугу не знайдено' });

    res.status(200).json(updatedService);
  } catch (error) {
    console.error('Помилка MongoDB при оновленні послуги:', error.message);
    res
      .status(400)
      .json({ message: 'Помилка валідації послуги', error: error.message });
  }
});

// Видалення послуги
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Service.findOneAndDelete({
      _id: req.params.id,
      masterId: req.user.userId,
    });
    if (!deleted)
      return res.status(404).json({ message: 'Послугу не знайдено' });
    res.status(200).json({ message: 'Успішно видалено' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
