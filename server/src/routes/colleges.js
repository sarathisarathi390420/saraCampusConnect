import express from 'express';
import { supabase } from '../config/supabase.js';
import { formatCollege } from '../utils/formatters.js';

const router = express.Router();

// GET /api/colleges - list all colleges for sign-up & filters
router.get('/', async (_req, res) => {
  try {
    const { data, error } = await supabase
      .from('colleges')
      .select('*')
      .order('name', { ascending: true });

    if (error) throw error;

    res.json({ colleges: (data || []).map(formatCollege) });
  } catch (err) {
    console.error('Fetch colleges error:', err);
    res.status(500).json({ message: 'Could not load colleges.' });
  }
});

export default router;
