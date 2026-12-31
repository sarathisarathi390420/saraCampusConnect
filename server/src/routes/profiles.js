import express from 'express';
import { supabase } from '../config/supabase.js';
import { optionalAuth, requireAuth, requireRole } from '../middleware/auth.js';
import { uploadImage, uploadResume } from '../middleware/upload.js';
import {
  isValidImageBuffer,
  isValidPdfBuffer,
  uploadFileBuffer,
} from '../config/storage.js';
import { formatCollege } from '../utils/formatters.js';

const router = express.Router();

function canViewerSeeContact(viewer, studentUser, profile) {
  if (!viewer) return false;
  if (viewer.id === studentUser.id) return true;
  if (viewer.role === 'platform_admin') return true;
  if (
    viewer.role === 'company' &&
    viewer.company_approval_status === 'approved' &&
    Boolean(profile?.show_contact_to_companies)
  ) {
    return true;
  }
  return false;
}

function formatStudentProfile(userRow, profileRow, viewer) {
  const showContact = canViewerSeeContact(viewer, userRow, profileRow);
  return {
    id: userRow.id,
    _id: userRow.id,
    name: userRow.name,
    role: userRow.role,
    college: userRow.college ? formatCollege(userRow.college) : null,
    department: userRow.department || '',
    year: userRow.year || '',
    isCollegeVerified: userRow.college_approval_status === 'approved',
    bio: profileRow?.bio || '',
    photoUrl: profileRow?.photo_url || '',
    resumeUrl: profileRow?.resume_url || '',
    resumeFilename: profileRow?.resume_filename || '',
    skills: profileRow?.skills || [],
    githubUrl: profileRow?.github_url || '',
    linkedinUrl: profileRow?.linkedin_url || '',
    portfolioUrl: profileRow?.portfolio_url || '',
    graduationYear: profileRow?.graduation_year || '',
    gpa: profileRow?.gpa || '',
    showContactToCompanies: Boolean(profileRow?.show_contact_to_companies),
    contactVisible: showContact,
    email: showContact ? userRow.email : undefined,
    phone: showContact ? profileRow?.phone || '' : undefined,
  };
}

function normalizeOptionalUrl(value) {
  const trimmed = value?.trim();
  if (!trimmed) return '';
  const parsed = new URL(trimmed);
  if (!['http:', 'https:'].includes(parsed.protocol)) {
    throw new Error('Links must start with https:// or http://');
  }
  return trimmed;
}

// GET /api/profiles/me — current student's profile
router.get('/me', requireAuth, requireRole('student'), async (req, res) => {
  try {
    const { data: profile, error } = await supabase
      .from('student_profiles')
      .select('*')
      .eq('user_id', req.user.id)
      .maybeSingle();

    if (error) throw error;

    res.json({ profile: formatStudentProfile(req.user, profile, req.user) });
  } catch (err) {
    console.error('Get my profile error:', err);
    res.status(500).json({ message: 'Could not load your profile.' });
  }
});

// PUT /api/profiles/me — update bio, skills, social links, privacy
router.put('/me', requireAuth, requireRole('student'), async (req, res) => {
  try {
    const {
      bio,
      phone,
      skills,
      githubUrl,
      linkedinUrl,
      portfolioUrl,
      graduationYear,
      gpa,
      showContactToCompanies,
    } = req.body;

    let cleanGithub = '';
    let cleanLinkedin = '';
    let cleanPortfolio = '';
    try {
      cleanGithub = normalizeOptionalUrl(githubUrl);
      cleanLinkedin = normalizeOptionalUrl(linkedinUrl);
      cleanPortfolio = normalizeOptionalUrl(portfolioUrl);
    } catch (urlErr) {
      return res.status(400).json({ message: urlErr.message });
    }

    const cleanSkills = Array.isArray(skills)
      ? [...new Set(skills.map((s) => String(s).trim()).filter(Boolean))].slice(0, 25)
      : [];

    const payload = {
      user_id: req.user.id,
      bio: (bio || '').trim().slice(0, 600),
      phone: (phone || '').trim().slice(0, 30),
      skills: cleanSkills,
      github_url: cleanGithub,
      linkedin_url: cleanLinkedin,
      portfolio_url: cleanPortfolio,
      graduation_year: (graduationYear || '').trim().slice(0, 10),
      gpa: (gpa || '').trim().slice(0, 10),
      show_contact_to_companies: Boolean(showContactToCompanies),
      updated_at: new Date().toISOString(),
    };

    const { data: saved, error } = await supabase
      .from('student_profiles')
      .upsert(payload, { onConflict: 'user_id' })
      .select()
      .single();

    if (error) throw error;

    res.json({
      message: 'Profile saved.',
      profile: formatStudentProfile(req.user, saved, req.user),
    });
  } catch (err) {
    console.error('Update profile error:', err);
    res.status(500).json({ message: 'Could not save profile.' });
  }
});

// POST /api/profiles/me/photo — upload profile picture
router.post(
  '/me/photo',
  requireAuth,
  requireRole('student'),
  uploadImage.single('photo'),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: 'Please choose an image file.' });
      }
      if (!isValidImageBuffer(req.file.buffer)) {
        return res.status(400).json({ message: 'File contents do not match a valid JPG, PNG, or WEBP image.' });
      }

      const uploaded = await uploadFileBuffer({
        buffer: req.file.buffer,
        folder: 'avatars',
        originalName: req.file.originalname,
        resourceType: 'image',
      });

      const { data: saved, error } = await supabase
        .from('student_profiles')
        .upsert(
          {
            user_id: req.user.id,
            photo_url: uploaded.url,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'user_id' }
        )
        .select()
        .single();

      if (error) throw error;

      res.json({
        message: 'Profile photo updated.',
        photoUrl: saved.photo_url,
        profile: formatStudentProfile(req.user, saved, req.user),
      });
    } catch (err) {
      console.error('Upload photo error:', err);
      res.status(500).json({ message: 'Could not upload profile photo.' });
    }
  }
);

// POST /api/profiles/me/resume — upload PDF resume
router.post(
  '/me/resume',
  requireAuth,
  requireRole('student'),
  uploadResume.single('resume'),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: 'Please choose a PDF file.' });
      }
      if (!isValidPdfBuffer(req.file.buffer)) {
        return res.status(400).json({ message: 'File contents do not match a valid PDF document.' });
      }

      const uploaded = await uploadFileBuffer({
        buffer: req.file.buffer,
        folder: 'resumes',
        originalName: req.file.originalname,
        resourceType: 'raw',
      });

      const { data: saved, error } = await supabase
        .from('student_profiles')
        .upsert(
          {
            user_id: req.user.id,
            resume_url: uploaded.url,
            resume_filename: req.file.originalname.slice(0, 120),
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'user_id' }
        )
        .select()
        .single();

      if (error) throw error;

      res.json({
        message: 'Resume uploaded.',
        resumeUrl: saved.resume_url,
        resumeFilename: saved.resume_filename,
        profile: formatStudentProfile(req.user, saved, req.user),
      });
    } catch (err) {
      console.error('Upload resume error:', err);
      res.status(500).json({ message: 'Could not upload resume.' });
    }
  }
);

// GET /api/profiles — browse/search student profiles
router.get('/', optionalAuth, async (req, res) => {
  try {
    const { collegeId, department, skill, q } = req.query;

    let userQuery = supabase
      .from('users')
      .select('id, name, email, role, department, year, college_approval_status, college:colleges(id, name, short_code, city, departments, created_at)')
      .eq('role', 'student')
      .order('created_at', { ascending: false });

    if (collegeId) {
      userQuery = userQuery.eq('college_id', collegeId);
    }
    if (department) {
      userQuery = userQuery.ilike('department', `%${department.trim()}%`);
    }
    if (q?.trim()) {
      userQuery = userQuery.ilike('name', `%${q.trim()}%`);
    }

    const { data: users, error: userErr } = await userQuery;
    if (userErr) throw userErr;

    const userIds = (users || []).map((u) => u.id);
    let profilesByUserId = {};
    if (userIds.length > 0) {
      const { data: profiles, error: profErr } = await supabase
        .from('student_profiles')
        .select('*')
        .in('user_id', userIds);

      if (profErr) throw profErr;
      profilesByUserId = Object.fromEntries((profiles || []).map((p) => [p.user_id, p]));
    }

    let results = (users || []).map((u) =>
      formatStudentProfile(u, profilesByUserId[u.id], req.user)
    );

    if (skill?.trim()) {
      const needle = skill.trim().toLowerCase();
      results = results.filter((s) =>
        s.skills.some((sk) => sk.toLowerCase().includes(needle))
      );
    }

    res.json({ students: results });
  } catch (err) {
    console.error('List profiles error:', err);
    res.status(500).json({ message: 'Could not load student directory.' });
  }
});

// GET /api/profiles/:userId — view single student profile
router.get('/:userId', optionalAuth, async (req, res) => {
  try {
    const { data: studentUser, error: userErr } = await supabase
      .from('users')
      .select('id, name, email, role, department, year, college_approval_status, college:colleges(id, name, short_code, city, departments, created_at)')
      .eq('id', req.params.userId)
      .eq('role', 'student')
      .maybeSingle();

    if (userErr) throw userErr;
    if (!studentUser) {
      return res.status(404).json({ message: 'Student profile not found.' });
    }

    const { data: profile, error: profErr } = await supabase
      .from('student_profiles')
      .select('*')
      .eq('user_id', studentUser.id)
      .maybeSingle();

    if (profErr) throw profErr;

    res.json({ profile: formatStudentProfile(studentUser, profile, req.user) });
  } catch (err) {
    console.error('Get profile error:', err);
    res.status(500).json({ message: 'Could not load student profile.' });
  }
});

export default router;
