import jwt from 'jsonwebtoken';

// ─── Verify JWT Token ─────────────────────────────────────────
export const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'No token provided' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
};

// ─── Require Hospital Role ────────────────────────────────────
export const requireHospital = (req, res, next) => {
  if (!req.user || req.user.role !== 'hospital') {
    return res.status(403).json({ success: false, message: 'Hospital access required' });
  }
  next();
};

// ─── Require Patient Role ─────────────────────────────────────
export const requirePatient = (req, res, next) => {
  if (!req.user || req.user.role !== 'patient') {
    return res.status(403).json({ success: false, message: 'Patient access required' });
  }
  next();
};

// ─── Generate JWT Token ───────────────────────────────────────
export const generateToken = (payload, expiresIn = '8h') => {
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn });
};
