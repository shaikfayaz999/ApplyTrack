import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { createApp } from '../server/app.js';
import { connectDatabase } from '../server/config/database.js';
import { Application } from '../server/models/Application.js';

const iso = offset => { const d = new Date(); d.setDate(d.getDate()+offset); return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-'); };
const sample = [
  {company:'Northstar Labs',role:'Software Developer Intern',location:'Hyderabad',status:'Interview',appliedOn:iso(-8),deadline:iso(2),notes:'Prepare JavaScript and REST API fundamentals.'},
  {company:'Blue Oak Systems',role:'Backend Engineer Intern',location:'Remote',status:'Assessment',appliedOn:iso(-4),deadline:iso(4)},
  {company:'Vertex Studio',role:'Frontend Developer',location:'Bengaluru',status:'Applied',appliedOn:iso(-2),deadline:iso(8),jobType:'Full-time'},
  {company:'Cedar Cloud',role:'Cloud Engineering Intern',location:'Hyderabad',status:'Saved',deadline:iso(11)},
  {company:'Arcway Digital',role:'QA Engineer Intern',location:'Remote',status:'Offer',appliedOn:iso(-16)},
  {company:'Meadow Tech',role:'Full Stack Intern',location:'Pune',status:'Rejected',appliedOn:iso(-21)}
];
let mongo, server;
async function shutdown() {
  if (server) await new Promise(resolve=>server.close(resolve));
  await mongoose.disconnect();
  await mongo?.stop();
}
try {
  mongo=await MongoMemoryServer.create({ instance: { args: [...(process.platform === 'win32' ? [] : ['--nounixsocket']), '--setParameter', 'diagnosticDataCollectionEnabled=false'] } });
  await connectDatabase(mongo.getUri('applytrack_demo'));
  await Application.insertMany(sample);
  server=createApp().listen(5000,'127.0.0.1',()=>console.log('Demo: http://127.0.0.1:5000 — real temporary MongoDB with fictional records. Changes disappear when stopped.'));
  process.once('SIGINT',()=>shutdown().then(()=>process.exit(0)));
  process.once('SIGTERM',()=>shutdown().then(()=>process.exit(0)));
} catch (error) {
  console.error('Demo startup failed:',error.message);
  await shutdown();
  process.exitCode=1;
}
