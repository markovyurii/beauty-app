const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Client = require('../models/Client');
const { sendTelegramNotification, escapeHtml } = require('../utils/telegram');

// Спільна логіка обробки вхідного повідомлення (працює і для Webhook, і для локального Polling)
const handleTelegramMessage = async (message) => {
  if (!message || !message.text) return;

  const chatId = String(message.chat.id);
  const text = message.text.trim();

  if (text.startsWith('/start')) {
    const param = text.split(' ')[1]; // наприклад: master_6b0c... або client_6b0d...

    if (param?.startsWith('user_')) {
      const masterId = param.replace('user_', '');
      const master = await User.findByIdAndUpdate(
        masterId,
        { telegramChatId: chatId },
        { new: true },
      );
      if (master) {
        await sendTelegramNotification(
          chatId,
          `✅ <b>${escapeHtml(master.name)}</b>, ваш кабінет майстра <b>Студії 23</b> успішно підключено!\n\nТепер сюди миттєво приходитимуть нові онлайн-записи з сайту 🔔`,
        );
      }
    } else if (param?.startsWith('client_')) {
      const clientId = param.replace('client_', '');
      const client = await Client.findById(clientId);
      if (client) {
        await Client.updateMany(
          { phone: client.phone },
          { $set: { telegramChatId: chatId } },
        );
        await sendTelegramNotification(
          chatId,
          `💖 Вітаємо у <b>Студії 23</b> (Тернопіль), ${escapeHtml(client.name)}!\n\nВи успішно підключили сповіщення. Тепер ви отримуватимете підтвердження запису та нагадування про візити прямо сюди ✨`,
        );
      }
    } else {
      await sendTelegramNotification(
        chatId,
        `👋 Вітаємо у боті <b>Студії 23</b> (м. Тернопіль)!\n\nЩоб підключити сповіщення про ваші візити, натисніть кнопку <b>«Отримувати сповіщення у Telegram»</b> після оформлення запису на нашому сайті 💅`,
      );
    }
  }
};

// 1. Endpoint для живого сервера (Vercel Webhook)
router.post('/webhook', async (req, res) => {
  try {
    await handleTelegramMessage(req.body?.message);
    res.sendStatus(200);
  } catch (error) {
    console.error('[Telegram Webhook] Помилка:', error);
    res.sendStatus(200);
  }
});

// 2. Автоматичний Polling для локальної розробки (localhost)
if (process.env.NODE_ENV !== 'production' && process.env.TELEGRAM_BOT_TOKEN) {
  let lastUpdateId = 0;

  const pollTelegramUpdates = async () => {
    try {
      const token = process.env.TELEGRAM_BOT_TOKEN;
      const res = await fetch(
        `https://api.telegram.org/bot${token}/getUpdates?offset=${lastUpdateId + 1}&timeout=10`,
      );
      const data = await res.json();

      if (data.ok && Array.isArray(data.result)) {
        for (const update of data.result) {
          lastUpdateId = update.update_id;
          if (update.message) {
            await handleTelegramMessage(update.message);
          }
        }
      }
    } catch (err) {
      // Ігноруємо тимчасові обриви мережі при локальному тестуванні
    } finally {
      setTimeout(pollTelegramUpdates, 2000);
    }
  };

  pollTelegramUpdates();
  console.log('🤖 [Telegram] Локальний Polling бота запущено');
}

module.exports = router;
