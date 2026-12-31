import jwt from 'jsonwebtoken';
import { supabase } from '../config/supabase.js';

function getJwtSecret() {
  return process.env.JWT_SECRET || 'dev-campusconnect-secret-change-me';
}

export function signToken(user) {
  return jwt.sign(
    { sub: user.id, role: user.role },
    getJwtSecret(),
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

/**
 * Extracts and verifies JWT from Authorization Bearer header or httpOnly cookie.
 */
export async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    const token =
      (authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null) ||
      req.cookies?.cc_token;

    if (!token) {
      return res.status(401).json({ message: 'Please sign in to continue.' });
    }

    const payload = jwt.verify(token, getJwtSecret());
    const { data: user, error } = await supabase
      .from('users')
      .select('*, college:colleges(id, name, short_code, city, departments, created_at)')
      .eq('id', payload.sub)
      .maybeSingle();

    if (error || !user) {
      return res.status(401).json({ message: 'Session is no longer valid. Please sign in again.' });
    }

    req.user = user;
    next();
  } catch {
    return res.status(401).json({ message: 'Your session expired. Please sign in again.' });
  }
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'You do not have permission for this action.' });
    }
    next();
  };
}

/**
 * Attaches req.user if a valid token is present, otherwise continues anonymously.
 */
export async function optionalAuth(req, _res, next) {
  try {
    const authHeader = req.headers.authorization;
    const token =
      (authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null) ||
      req.cookies?.cc_token;

    if (!token) return next();

    const payload = jwt.verify(token, getJwtSecret());
    const { data: user } = await supabase
      .from('users')
      .select('*, college:colleges(id, name, short_code, city, departments, created_at)')
      .eq('id', payload.sub)
      .maybeSingle();

    if (user) req.user = user;
  } catch {
    // Ignore invalid/expired token for optional routes
  }
  next();
}
