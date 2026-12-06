const HttpError = require('../utils/HttpError');
const { verifyToken } = require('../utils/token');

function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    throw new HttpError(401, 'Authentication required');
  }

  try {
    const payload = verifyToken(token);
    req.userId = Number(payload.sub);
  } catch {
    throw new HttpError(401, 'Invalid or expired token');
  }
  next();
}

module.exports = requireAuth;
