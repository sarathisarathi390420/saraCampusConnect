export function formatCollege(row) {
  if (!row) return null;
  return {
    _id: row.id,
    id: row.id,
    name: row.name,
    shortCode: row.short_code,
    city: row.city,
    departments: row.departments || [],
    createdAt: row.created_at,
  };
}

export function formatUser(row) {
  if (!row) return null;
  return {
    _id: row.id,
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    isEmailVerified: row.is_email_verified,
    college: row.college ? formatCollege(row.college) : null,
    department: row.department || '',
    year: row.year || '',
    collegeApprovalStatus: row.college_approval_status,
    collegeApprovalNote: row.college_approval_note || '',
    companyName: row.company_name || '',
    companyWebsite: row.company_website || '',
    recruiterTitle: row.recruiter_title || '',
    companyApprovalStatus: row.company_approval_status,
    companyApprovalNote: row.company_approval_note || '',
    createdAt: row.created_at,
  };
}
