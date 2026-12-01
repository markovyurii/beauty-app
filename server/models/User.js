const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Імʼя користувача обовʼязкове'],
      trim: true,
    },
    login: {
      type: String,
      required: [true, 'Логін користувача обовʼязковий'],
      lowercase: true,
      unique: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Пароль користувача обовʼязковий'],
    },
    role: {
      type: String,
      enum: ['admin', 'user'],
      default: 'user',
    },
    telegramChatId: {
      type: String,
      default: '',
      trim: true,
    },
    daysOff: { type: [String], default: [] },
  },
  {
    timestamps: true,
  },
);
module.exports = mongoose.model('User', UserSchema);
