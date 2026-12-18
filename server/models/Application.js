import mongoose from 'mongoose';

export const STATUSES = ['Saved', 'Applied', 'Assessment', 'Interview', 'Offer', 'Rejected'];
export const JOB_TYPES = ['Internship', 'Full-time', 'Part-time', 'Contract'];

export function validDate(value) {
  if (value === '') return true;
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(value + 'T00:00:00Z');
  return !Number.isNaN(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === value;
}

const shortText = (limit, required = false) => ({
  type: String, trim: true, maxlength: limit, required, ...(required ? {} : { default: '' })
});
const dateField = () => ({ type: String, default: '', validate: { validator: validDate, message: 'Use a valid YYYY-MM-DD date.' } });
const applicationSchema = new mongoose.Schema({
  company: shortText(100, true),
  role: shortText(120, true),
  location: shortText(100),
  jobType: { type: String, enum: JOB_TYPES, default: 'Internship' },
  status: { type: String, enum: STATUSES, default: 'Saved' },
  appliedOn: dateField(),
  deadline: dateField(),
  link: { ...shortText(500), validate: { validator: v => {
    if (!v) return true;
    try { return ['http:', 'https:'].includes(new URL(v).protocol); } catch { return false; }
  }, message: 'Use a valid HTTP or HTTPS URL.' } },
  notes: shortText(1500)
}, { timestamps: true, versionKey: false });

applicationSchema.index({ status: 1, deadline: 1 });
export const Application = mongoose.model('Application', applicationSchema);
