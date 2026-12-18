import { test, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';
import { connectDatabase } from '../server/config/database.js';
import { createApp } from '../server/app.js';
import { Application } from '../server/models/Application.js';

let mongo, app;
const fixture = { company: 'Example Labs', role: 'Developer Intern', status: 'Applied', jobType: 'Internship', deadline: '2026-12-31', appliedOn: '2026-12-18' };
before(async () => {
  mongo = await MongoMemoryServer.create({ instance: { args: [...(process.platform === 'win32' ? [] : ['--nounixsocket']), '--setParameter', 'diagnosticDataCollectionEnabled=false'] } });
  await connectDatabase(mongo.getUri('applytrack_test'));
  app = createApp();
});
beforeEach(async () => { await Application.deleteMany({}); });
after(async () => { await mongoose.disconnect(); await mongo?.stop(); });

test('health endpoint confirms real MongoDB connection', async () => {
  const res = await request(app).get('/api/health').expect(200);
  assert.equal(res.body.database, 'connected');
});
test('creates an application and writes it into MongoDB', async () => {
  const res = await request(app).post('/api/applications').send(fixture).expect(201);
  assert.equal(res.body.data.company, fixture.company);
  assert.equal((await Application.findById(res.body.data._id)).role, fixture.role);
});
test('retrieves all applications and returns empty collection initially', async () => {
  assert.deepEqual((await request(app).get('/api/applications').expect(200)).body.data, []);
  await Application.create(fixture);
  assert.equal((await request(app).get('/api/applications').expect(200)).body.data.length, 1);
});
test('fetches a stored application by ID', async () => {
  const row = await Application.create(fixture);
  const res = await request(app).get('/api/applications/'+row._id).expect(200);
  assert.equal(res.body.data._id, row.id);
});
test('patch updates status and persists while preserving other fields', async () => {
  const row = await Application.create(fixture);
  const res = await request(app).patch('/api/applications/'+row._id).send({ status:'Interview' }).expect(200);
  assert.equal(res.body.data.status,'Interview');
  assert.equal((await Application.findById(row._id)).company,fixture.company);
  assert.equal((await Application.findById(row._id)).status,'Interview');
});
test('delete removes a document from MongoDB', async () => {
  const row = await Application.create(fixture);
  await request(app).delete('/api/applications/'+row._id).expect(204);
  assert.equal(await Application.findById(row._id),null);
});
test('rejects missing and whitespace-only required input', async () => {
  await request(app).post('/api/applications').send({role:'Intern',company:'   '}).expect(400);
  await request(app).post('/api/applications').send({company:'A'}).expect(400);
  assert.equal(await Application.countDocuments(),0);
});
test('rejects invalid status, date, job type and unsafe URL', async () => {
  for(const bad of [{status:'Wrong'},{deadline:'2026-02-30'},{jobType:'Wrong'},{link:'javascript:alert(1)'}]){
    await request(app).post('/api/applications').send({...fixture,...bad}).expect(400);
  }
  assert.equal(await Application.countDocuments(),0);
});
test('rejects unknown fields and non-text query objects', async () => {
  await request(app).post('/api/applications').send({...fixture,extra:'x'}).expect(400);
  await request(app).post('/api/applications').send({...fixture,company:{$ne:''}}).expect(400);
});
test('status filter and case-insensitive literal search select correct results', async () => {
  await Application.create([fixture,{...fixture,company:'Other Inc',status:'Offer'}]);
  const a=await request(app).get('/api/applications?status=Offer').expect(200);
  assert.equal(a.body.data[0].company,'Other Inc');
  const b=await request(app).get('/api/applications?q=example').expect(200);
  assert.equal(b.body.data.length,1);
  const c=await request(app).get('/api/applications?q=.*').expect(200);
  assert.equal(c.body.data.length,0);
});
test('rejects invalid IDs and returns 404 for a missing valid ID', async () => {
  await request(app).get('/api/applications/bad').expect(400);
  const missing = new mongoose.Types.ObjectId();
  await request(app).get('/api/applications/'+missing).expect(404);
  await request(app).patch('/api/applications/'+missing).send({ status:'Saved' }).expect(404);
  await request(app).delete('/api/applications/'+missing).expect(404);
});
test('rejects an empty PATCH without changing the MongoDB record', async () => {
  const row = await Application.create(fixture);
  const original = await Application.findById(row._id).lean();
  await request(app).patch('/api/applications/'+row._id).send({}).expect(400);
  assert.deepEqual(await Application.findById(row._id).lean(), original);
});
test('rejects an invalid patch without modifying stored data', async () => {
  const row=await Application.create(fixture);
  await request(app).patch('/api/applications/'+row._id).send({company:'',status:'Offer'}).expect(400);
  const unchanged=await Application.findById(row._id);
  assert.equal(unchanged.status,'Applied');
  assert.equal(unchanged.company,fixture.company);
});
test('invalid JSON and unknown API routes report controlled errors', async () => {
  await request(app).post('/api/applications').set('Content-Type','application/json').send('{ broken').expect(400);
  await request(app).get('/api/not-found').expect(404);
});
