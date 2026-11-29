const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res
      .status(401)
      .json({ message: 'Доступ заборонено. Увійдіть в систему' });
  }
  const token = authHeader.split('Bearer ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    console.error('[Auth Middleware] Помилка:', error);
    return res
      .status(401)
      .json({ message: 'Невірний або закінчився термін дії токена' });
  }
};

module.exports = authMiddleware;
