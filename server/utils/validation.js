import { JOB_TYPES, STATUSES, validDate } from '../models/Application.js';

export class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

const limits = { company: 100, role: 120, location: 100, jobType: 20, status: 20, appliedOn: 10, deadline: 10, link: 500, notes: 1500 };

export function validateApplication(body, { partial = false } = {}) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Send a JSON object.');
  const result = {};
  for (const [field, value] of Object.entries(body)) {
    if (!Object.hasOwn(limits, field)) throw new HttpError(400, 'Unexpected field: ' + field);
    if (typeof value !== 'string') throw new HttpError(400, field + ' must be text.');
    result[field] = value.trim();
    if (result[field].length > limits[field]) throw new HttpError(400, field + ' is too long.');
  }
  for (const field of ['company', 'role']) {
    if ((!partial || Object.hasOwn(result, field)) && !result[field]) {
      throw new HttpError(400, field[0].toUpperCase() + field.slice(1) + ' is required.');
    }
  }
  if (Object.hasOwn(result, 'status') && !STATUSES.includes(result.status)) throw new HttpError(400, 'Invalid status.');
  if (Object.hasOwn(result, 'jobType') && !JOB_TYPES.includes(result.jobType)) throw new HttpError(400, 'Invalid job type.');
  for (const field of ['appliedOn', 'deadline']) {
    if (Object.hasOwn(result, field) && !validDate(result[field])) throw new HttpError(400, field + ' must be a valid YYYY-MM-DD date.');
  }
  if (result.link) {
    try { if (!['http:', 'https:'].includes(new URL(result.link).protocol)) throw new Error(); }
    catch { throw new HttpError(400, 'Use a valid HTTP or HTTPS URL.'); }
  }
  if (partial && Object.keys(result).length === 0) throw new HttpError(400, 'Provide at least one field to update.');
  return result;
}
