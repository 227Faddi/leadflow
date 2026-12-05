import {
  createLeadSchema,
  updateLeadSchema,
  updateLeadStatusSchema,
} from '@leadflow/shared';
import express from 'express';
import leadsControllers from '../controllers/leadsControllers.js';
import { validate } from '../middleware/validate.js';
import verifyJWT from '../middleware/verifyJWT.js';

const router = express.Router();

router.use(verifyJWT);

router.get('/', leadsControllers.getLeads);
router.post('/', validate(createLeadSchema), leadsControllers.addLead);
router.delete('/', leadsControllers.deleteAllLeads);

router.get('/industry-count', leadsControllers.getIndustryCount);
router.get('/status-count', leadsControllers.getStatusCount);
router.get('/insights', leadsControllers.getInsights);

router.delete('/:id', leadsControllers.deleteLead);
router.get('/:id', leadsControllers.getLead);
router.put('/:id', validate(updateLeadSchema), leadsControllers.updateLead);

router.get('/:id/message', leadsControllers.getLeadMessage);

router.put(
  '/:id/status',
  validate(updateLeadStatusSchema),
  leadsControllers.updateLeadStatus
);

export default router;
