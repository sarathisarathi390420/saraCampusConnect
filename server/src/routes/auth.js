import crypto from 'node:crypto';
import express from 'express';
import rateLimit from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import { supabase } from '../config/supabase.js';
import { requireAuth, signToken } from '../middleware/auth.js';
import { sendMail } from '../utils/email.js';
import { formatUser } from '../utils/formatters.js';

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many attempts. Please wait a few minutes and try again.' },
});

function hashToken(rawToken) {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

function setAuthCookie(res, token) {
  res.cookie('cc_token', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

// POST /api/auth/register
router.post('/register', authLimiter, async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      role,
      collegeId,
      department,
      year,
      companyName,
      companyWebsite,
      recruiterTitle,
    } = req.body;

    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required.' });
    }

    if (password.length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters long.' });
    }

    if (!['student', 'college_admin', 'company'].includes(role)) {
      return res.status(400).json({ message: 'Please choose student, college admin, or company.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const { data: existing } = await supabase
      .from('users')
      .select('id')
      .eq('email', normalizedEmail)
      .maybeSingle();

    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const userData = {
      name: name.trim(),
      email: normalizedEmail,
      password_hash: passwordHash,
      role,
      is_email_verified: false,
    };

    if (role === 'student') {
      if (!collegeId || !department?.trim() || !year?.trim()) {
        return res.status(400).json({
          message: 'Students need to pick their college, department, and year.',
        });
      }
      const { data: college } = await supabase
        .from('colleges')
        .select('id')
        .eq('id', collegeId)
        .maybeSingle();

      if (!college) {
        return res.status(400).json({ message: 'Selected college was not found.' });
      }
      userData.college_id = college.id;
      userData.department = department.trim();
      userData.year = year.trim();
      userData.college_approval_status = 'pending';
    }

    if (role === 'college_admin') {
      if (!collegeId) {
        return res.status(400).json({ message: 'Please select the college you administer.' });
      }
      const { data: college } = await supabase
        .from('colleges')
        .select('id')
        .eq('id', collegeId)
        .maybeSingle();

      if (!college) {
        return res.status(400).json({ message: 'Selected college was not found.' });
      }
      userData.college_id = college.id;
      userData.college_approval_status = 'approved';
    }

    if (role === 'company') {
      if (!companyName?.trim() || !companyWebsite?.trim()) {
        return res.status(400).json({
          message: 'Company name and website link are required.',
        });
      }
      try {
        const parsed = new URL(companyWebsite.trim());
        if (!['http:', 'https:'].includes(parsed.protocol)) {
          throw new Error('Invalid protocol');
        }
      } catch {
        return res.status(400).json({
          message: 'Please enter a valid company website URL (starting with https:// or http://).',
        });
      }
      userData.company_name = companyName.trim();
      userData.company_website = companyWebsite.trim();
      userData.recruiter_title = recruiterTitle?.trim() || 'Recruiter';
      userData.company_approval_status = 'pending';
    }

    const rawVerifyToken = crypto.randomBytes(32).toString('hex');
    userData.email_verify_token_hash = hashToken(rawVerifyToken);
    userData.email_verify_expires = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

    const { data: user, error: insertError } = await supabase
      .from('users')
      .insert(userData)
      .select('*, college:colleges(id, name, short_code, city, departments, created_at)')
      .single();

    if (insertError) {
      throw insertError;
    }

    const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
    const verifyUrl = `${clientUrl}/verify-email?token=${rawVerifyToken}`;

    const mailResult = await sendMail({
      to: user.email,
      subject: 'Verify your CampusConnect email',
      text: `Hi ${user.name},\n\nClick this link to verify your email for CampusConnect:\n${verifyUrl}\n\nThis link expires in 24 hours.`,
      html: `<p>Hi ${user.name},</p><p>Click the link below to verify your email for CampusConnect:</p><p><a href="${verifyUrl}">${verifyUrl}</a></p><p>This link expires in 24 hours.</p>`,
      previewUrl: verifyUrl,
    });

    const token = signToken(user);
    setAuthCookie(res, token);

    res.status(201).json({
      message: 'Account created. Please check your email to verify your address.',
      token,
      user: formatUser(user),
      devPreviewLink: mailResult.delivered ? undefined : mailResult.previewUrl,
    });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ message: 'Could not create account right now.' });
  }
});

// POST /api/auth/verify-email
router.post('/verify-email', async (req, res) => {
  try {
    const { token } = req.body;
    if (!token) {
      return res.status(400).json({ message: 'Verification token is missing.' });
    }

    const tokenHash = hashToken(token);
    const { data: user } = await supabase
      .from('users')
      .select('*, college:colleges(id, name, short_code, city, departments, created_at)')
      .eq('email_verify_token_hash', tokenHash)
      .gt('email_verify_expires', new Date().toISOString())
      .maybeSingle();

    if (!user) {
      return res.status(400).json({ message: 'This verification link is invalid or has expired.' });
    }

    const { data: updated, error } = await supabase
      .from('users')
      .update({
        is_email_verified: true,
        email_verify_token_hash: null,
        email_verify_expires: null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', user.id)
      .select('*, college:colleges(id, name, short_code, city, departments, created_at)')
      .single();

    if (error) throw error;

    res.json({
      message: 'Email verified! You are good to go.',
      user: formatUser(updated),
    });
  } catch (err) {
    console.error('Verify email error:', err);
    res.status(500).json({ message: 'Could not verify email.' });
  }
});

// POST /api/auth/resend-verification
router.post('/resend-verification', requireAuth, async (req, res) => {
  try {
    if (req.user.is_email_verified) {
      return res.json({ message: 'Your email is already verified.' });
    }

    const rawVerifyToken = crypto.randomBytes(32).toString('hex');
    const { error } = await supabase
      .from('users')
      .update({
        email_verify_token_hash: hashToken(rawVerifyToken),
        email_verify_expires: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', req.user.id);

    if (error) throw error;

    const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
    const verifyUrl = `${clientUrl}/verify-email?token=${rawVerifyToken}`;

    const mailResult = await sendMail({
      to: req.user.email,
      subject: 'Verify your CampusConnect email',
      text: `Hi ${req.user.name},\n\nHere is your new verification link:\n${verifyUrl}\n\nThis link expires in 24 hours.`,
      html: `<p>Hi ${req.user.name},</p><p>Here is your new verification link:</p><p><a href="${verifyUrl}">${verifyUrl}</a></p>`,
      previewUrl: verifyUrl,
    });

    res.json({
      message: 'Verification email sent.',
      devPreviewLink: mailResult.delivered ? undefined : mailResult.previewUrl,
    });
  } catch (err) {
    console.error('Resend verification error:', err);
    res.status(500).json({ message: 'Could not resend verification email.' });
  }
});

// POST /api/auth/login
router.post('/login', authLimiter, async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email?.trim() || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const { data: user } = await supabase
      .from('users')
      .select('*, college:colleges(id, name, short_code, city, departments, created_at)')
      .eq('email', email.trim().toLowerCase())
      .maybeSingle();

    if (!user) {
      return res.status(401).json({ message: 'Wrong email or password.' });
    }

    const matches = await bcrypt.compare(password, user.password_hash);
    if (!matches) {
      return res.status(401).json({ message: 'Wrong email or password.' });
    }

    const token = signToken(user);
    setAuthCookie(res, token);

    res.json({
      message: 'Signed in.',
      token,
      user: formatUser(user),
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Could not sign in right now.' });
  }
});

// POST /api/auth/logout
router.post('/logout', (_req, res) => {
  res.clearCookie('cc_token');
  res.json({ message: 'Signed out.' });
});

// GET /api/auth/me
router.get('/me', requireAuth, (req, res) => {
  res.json({ user: formatUser(req.user) });
});

// POST /api/auth/forgot-password
router.post('/forgot-password', authLimiter, async (req, res) => {
  try {
    const { email } = req.body;
    if (!email?.trim()) {
      return res.status(400).json({ message: 'Please enter your email address.' });
    }

    const { data: user } = await supabase
      .from('users')
      .select('id, name, email')
      .eq('email', email.trim().toLowerCase())
      .maybeSingle();

    if (!user) {
      return res.json({
        message: 'If an account exists for that email, a reset link has been sent.',
      });
    }

    const rawResetToken = crypto.randomBytes(32).toString('hex');
    const { error } = await supabase
      .from('users')
      .update({
        reset_password_token_hash: hashToken(rawResetToken),
        reset_password_expires: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', user.id);

    if (error) throw error;

    const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
    const resetUrl = `${clientUrl}/reset-password?token=${rawResetToken}`;

    const mailResult = await sendMail({
      to: user.email,
      subject: 'Reset your CampusConnect password',
      text: `Hi ${user.name},\n\nUse this link to set a new password (valid for 1 hour):\n${resetUrl}`,
      html: `<p>Hi ${user.name},</p><p>Use this link to set a new password (valid for 1 hour):</p><p><a href="${resetUrl}">${resetUrl}</a></p>`,
      previewUrl: resetUrl,
    });

    res.json({
      message: 'If an account exists for that email, a reset link has been sent.',
      devPreviewLink: mailResult.delivered ? undefined : mailResult.previewUrl,
    });
  } catch (err) {
    console.error('Forgot password error:', err);
    res.status(500).json({ message: 'Could not process password reset.' });
  }
});

// POST /api/auth/reset-password
router.post('/reset-password', authLimiter, async (req, res) => {
  try {
    const { token, password } = req.body;
    if (!token || !password) {
      return res.status(400).json({ message: 'Reset token and new password are required.' });
    }

    if (password.length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters long.' });
    }

    const tokenHash = hashToken(token);
    const { data: user } = await supabase
      .from('users')
      .select('id')
      .eq('reset_password_token_hash', tokenHash)
      .gt('reset_password_expires', new Date().toISOString())
      .maybeSingle();

    if (!user) {
      return res.status(400).json({ message: 'This reset link is invalid or has expired.' });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const { error } = await supabase
      .from('users')
      .update({
        password_hash: passwordHash,
        reset_password_token_hash: null,
        reset_password_expires: null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', user.id);

    if (error) throw error;

    res.json({ message: 'Password updated. You can sign in with your new password now.' });
  } catch (err) {
    console.error('Reset password error:', err);
    res.status(500).json({ message: 'Could not reset password.' });
  }
});

export default router;
