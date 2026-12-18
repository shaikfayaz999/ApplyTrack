import { Router } from 'express';
import { listApplications, getApplication, createApplication, updateApplication, deleteApplication } from '../controllers/applications.js';

const router = Router();
router.get('/', listApplications);
router.post('/', createApplication);
router.get('/:id', getApplication);
router.patch('/:id', updateApplication);
router.delete('/:id', deleteApplication);
export default router;
