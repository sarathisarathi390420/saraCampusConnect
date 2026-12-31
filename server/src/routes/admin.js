import express from 'express';
import { supabase } from '../config/supabase.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { formatCollege, formatUser } from '../utils/formatters.js';

const router = express.Router();

// --- COLLEGE ADMIN: confirm/reject students from their own college ---

router.get('/college/students', requireAuth, requireRole('college_admin'), async (req, res) => {
  try {
    const status = req.query.status;
    let query = supabase
      .from('users')
      .select(
        'id, name, email, role, department, year, is_email_verified, college_approval_status, college_approval_note, created_at'
      )
      .eq('role', 'student')
      .eq('college_id', req.user.college_id)
      .order('created_at', { ascending: false });

    if (status && ['pending', 'approved', 'rejected'].includes(status)) {
      query = query.eq('college_approval_status', status);
    }

    const { data, error } = await query;
    if (error) throw error;

    res.json({ students: (data || []).map(formatUser) });
  } catch (err) {
    console.error('Fetch college students error:', err);
    res.status(500).json({ message: 'Could not load student list.' });
  }
});

router.patch('/college/students/:id', requireAuth, requireRole('college_admin'), async (req, res) => {
  try {
    const { status, note } = req.body;
    if (!['approved', 'rejected', 'pending'].includes(status)) {
      return res.status(400).json({ message: 'Status must be approved, rejected, or pending.' });
    }

    const { data: student, error } = await supabase
      .from('users')
      .update({
        college_approval_status: status,
        college_approval_note: note?.trim() || '',
        updated_at: new Date().toISOString(),
      })
      .eq('id', req.params.id)
      .eq('role', 'student')
      .eq('college_id', req.user.college_id)
      .select(
        'id, name, email, role, department, year, is_email_verified, college_approval_status, college_approval_note, created_at'
      )
      .maybeSingle();

    if (error) throw error;
    if (!student) {
      return res.status(404).json({ message: 'Student not found in your college.' });
    }

    res.json({
      message: `Student marked as ${status}.`,
      student: formatUser(student),
    });
  } catch (err) {
    console.error('Update student approval error:', err);
    res.status(500).json({ message: 'Could not update student status.' });
  }
});

// --- PLATFORM ADMIN: approve/reject companies & manage colleges ---

router.get('/platform/companies', requireAuth, requireRole('platform_admin'), async (req, res) => {
  try {
    const status = req.query.status;
    let query = supabase
      .from('users')
      .select(
        'id, name, email, role, company_name, company_website, recruiter_title, is_email_verified, company_approval_status, company_approval_note, created_at'
      )
      .eq('role', 'company')
      .order('created_at', { ascending: false });

    if (status && ['pending', 'approved', 'rejected'].includes(status)) {
      query = query.eq('company_approval_status', status);
    }

    const { data, error } = await query;
    if (error) throw error;

    res.json({ companies: (data || []).map(formatUser) });
  } catch (err) {
    console.error('Fetch companies error:', err);
    res.status(500).json({ message: 'Could not load companies.' });
  }
});

router.patch('/platform/companies/:id', requireAuth, requireRole('platform_admin'), async (req, res) => {
  try {
    const { status, note } = req.body;
    if (!['approved', 'rejected', 'pending'].includes(status)) {
      return res.status(400).json({ message: 'Status must be approved, rejected, or pending.' });
    }

    const { data: company, error } = await supabase
      .from('users')
      .update({
        company_approval_status: status,
        company_approval_note: note?.trim() || '',
        updated_at: new Date().toISOString(),
      })
      .eq('id', req.params.id)
      .eq('role', 'company')
      .select(
        'id, name, email, role, company_name, company_website, recruiter_title, is_email_verified, company_approval_status, company_approval_note, created_at'
      )
      .maybeSingle();

    if (error) throw error;
    if (!company) {
      return res.status(404).json({ message: 'Company account not found.' });
    }

    res.json({
      message: `${company.company_name} marked as ${status}.`,
      company: formatUser(company),
    });
  } catch (err) {
    console.error('Update company approval error:', err);
    res.status(500).json({ message: 'Could not update company status.' });
  }
});

router.post('/platform/colleges', requireAuth, requireRole('platform_admin'), async (req, res) => {
  try {
    const { name, shortCode, city, departments } = req.body;
    if (!name?.trim() || !shortCode?.trim() || !city?.trim()) {
      return res.status(400).json({ message: 'College name, short code, and city are required.' });
    }

    const { data: existing } = await supabase
      .from('colleges')
      .select('id')
      .eq('name', name.trim())
      .maybeSingle();

    if (existing) {
      return res.status(409).json({ message: 'That college is already listed.' });
    }

    const insertPayload = {
      name: name.trim(),
      short_code: shortCode.trim().toUpperCase(),
      city: city.trim(),
    };
    if (Array.isArray(departments) && departments.length > 0) {
      insertPayload.departments = departments;
    }

    const { data: college, error } = await supabase
      .from('colleges')
      .insert(insertPayload)
      .select()
      .single();

    if (error) throw error;

    res.status(201).json({ message: 'College added.', college: formatCollege(college) });
  } catch (err) {
    console.error('Create college error:', err);
    res.status(500).json({ message: 'Could not add college.' });
  }
});

export default router;
