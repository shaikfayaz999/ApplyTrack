import mongoose from 'mongoose';
import { Application, STATUSES } from '../models/Application.js';
import { HttpError, validateApplication } from '../utils/validation.js';

function checkId(id) {
  if (!mongoose.isObjectIdOrHexString(id)) throw new HttpError(400, 'Invalid application ID.');
}
function requireRecord(record) {
  if (!record) throw new HttpError(404, 'Application not found.');
  return record;
}

export async function listApplications(req, res) {
  const { status, q } = req.query;
  const filter = {};
  if (status !== undefined) {
    if (typeof status !== 'string' || !STATUSES.includes(status)) throw new HttpError(400, 'Invalid status filter.');
    filter.status = status;
  }
  if (q !== undefined) {
    if (typeof q !== 'string' || q.length > 100) throw new HttpError(400, 'Search must be at most 100 characters.');
    const term = q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (term) filter.$or = ['company', 'role', 'location'].map(field => ({ [field]: { $regex: term, $options: 'i' } }));
  }
  const items = await Application.find(filter).sort({ createdAt: -1, _id: -1 }).lean();
  res.json({ data: items });
}
export async function getApplication(req, res) {
  checkId(req.params.id);
  res.json({ data: requireRecord(await Application.findById(req.params.id).lean()) });
}
export async function createApplication(req, res) {
  const data = validateApplication(req.body);
  res.status(201).json({ data: await Application.create(data) });
}
export async function updateApplication(req, res) {
  checkId(req.params.id);
  const data = validateApplication(req.body, { partial: true });
  const item = await Application.findByIdAndUpdate(req.params.id, { $set: data }, { new: true, runValidators: true });
  res.json({ data: requireRecord(item) });
}
export async function deleteApplication(req, res) {
  checkId(req.params.id);
  requireRecord(await Application.findByIdAndDelete(req.params.id));
  res.status(204).end();
}
