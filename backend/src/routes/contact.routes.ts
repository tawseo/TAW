import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth';
import * as contactController from '../controllers/contact.controller';

const router = Router();

// All contact routes require authentication
router.use(authenticate);

/**
 * GET /api/contacts
 * Get all contacts with pagination and filtering
 */
router.get('/', async (req, res, next) => {
  try {
    await contactController.getContacts(req, res);
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/contacts/:id
 * Get single contact by ID
 */
router.get('/:id', async (req, res, next) => {
  try {
    await contactController.getContact(req, res);
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/contacts
 * Create new contact
 */
router.post('/', authorize('super_admin', 'admin', 'manager', 'field_user'), async (req, res, next) => {
  try {
    await contactController.createContact(req, res);
  } catch (error) {
    next(error);
  }
});

/**
 * PUT /api/contacts/:id
 * Update contact
 */
router.put('/:id', authorize('super_admin', 'admin', 'manager', 'field_user'), async (req, res, next) => {
  try {
    await contactController.updateContact(req, res);
  } catch (error) {
    next(error);
  }
});

/**
 * DELETE /api/contacts/:id
 * Delete contact
 */
router.delete('/:id', authorize('super_admin', 'admin'), async (req, res, next) => {
  try {
    await contactController.deleteContact(req, res);
  } catch (error) {
    next(error);
  }
});

export default router;
