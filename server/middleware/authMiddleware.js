const jwt = require('jsonwebtoken');

/**
 * Resolve JWT secret consistently across middleware and authController.
 */
function getJwtSecret() {
  return process.env.JWT_SECRET || 'mediverse_prod_jwt_2026_secure_key';
}

/**
 * Strict JWT authentication middleware.
 * Rejects missing tokens with 401 and invalid/expired tokens with 401.
 */
function protect(req, res, next) {
  const authHeader = req.header('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Access denied. No token provided.' });
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return res.status(401).json({ error: 'Access denied. No token provided.' });
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret());
    req.user = decoded;
    return next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid or expired token.' });
  }
}

/**
 * Role-based authorization guard to chain after `protect`.
 */
protect.requireRole = (...roles) => (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Access denied. Authentication required.' });
  }
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ error: 'Forbidden. Insufficient role permissions.' });
  }
  return next();
};

/**
 * Optional auth parser for public/hybrid endpoints (e.g. discovery or filtered listings).
 * Attaches req.user when a valid Bearer token is supplied; continues anonymously otherwise.
 */
protect.optional = (req, res, next) => {
  const authHeader = req.header('Authorization');
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    if (token) {
      try {
        req.user = jwt.verify(token, getJwtSecret());
      } catch (err) {
        // Ignore invalid optional tokens on public discovery endpoints
      }
    }
  }
  return next();
};

module.exports = protect;
