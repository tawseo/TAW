import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth';
import * as customerController from '../controllers/customer.controller';

const router = Router();

// All customer routes require authentication
router.use(authenticate);

/**
 * GET /api/customers/stats
 * Get customer statistics
 */
router.get('/stats', async (req, res, next) => {
  try {
    await customerController.getCustomerStats(req, res);
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/customers
 * Get all customers with pagination and filtering
 */
router.get('/', async (req, res, next) => {
  try {
    await customerController.getCustomers(req, res);
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/customers/:id
 * Get single customer by ID
 */
router.get('/:id', async (req, res, next) => {
  try {
    await customerController.getCustomer(req, res);
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/customers
 * Create new customer
 */
router.post('/', authorize('super_admin', 'admin', 'manager', 'field_user'), async (req, res, next) => {
  try {
    await customerController.createCustomer(req, res);
  } catch (error) {
    next(error);
  }
});

/**
 * PUT /api/customers/:id
 * Update customer
 */
router.put('/:id', authorize('super_admin', 'admin', 'manager', 'field_user'), async (req, res, next) => {
  try {
    await customerController.updateCustomer(req, res);
  } catch (error) {
    next(error);
  }
});

/**
 * DELETE /api/customers/:id
 * Delete customer
 */
router.delete('/:id', authorize('super_admin', 'admin'), async (req, res, next) => {
  try {
    await customerController.deleteCustomer(req, res);
  } catch (error) {
    next(error);
  }
});

export default router;
