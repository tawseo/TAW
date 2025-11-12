import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { ApiError } from '../middleware/errorHandler';
import { logger } from '../utils/logger';
import { z } from 'zod';

const prisma = new PrismaClient();

// Validation schemas
const createCustomerSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  companyType: z.string().optional(),
  industry: z.string().optional(),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  website: z.string().url().optional().or(z.literal('')),
  addressLine1: z.string().optional(),
  addressLine2: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  postalCode: z.string().optional(),
  country: z.string().optional(),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  status: z.string().optional(),
  priority: z.string().optional(),
  assignedUserId: z.string().uuid().optional(),
});

const updateCustomerSchema = createCustomerSchema.partial();

/**
 * Get all customers with pagination and filtering
 * GET /api/customers
 */
export const getCustomers = async (req: Request, res: Response) => {
  try {
    const {
      page = '1',
      limit = '20',
      search = '',
      status,
      priority,
      assignedUserId
    } = req.query;

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    // Build filter conditions
    const where: any = {};

    if (search) {
      where.OR = [
        { name: { contains: search as string, mode: 'insensitive' } },
        { email: { contains: search as string, mode: 'insensitive' } },
        { phone: { contains: search as string, mode: 'insensitive' } },
      ];
    }

    if (status) {
      where.status = status;
    }

    if (priority) {
      where.priority = priority;
    }

    if (assignedUserId) {
      where.assignedUserId = assignedUserId;
    }

    // Get total count
    const total = await prisma.customer.count({ where });

    // Get customers
    const customers = await prisma.customer.findMany({
      where,
      skip,
      take: limitNum,
      include: {
        assignedUser: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        _count: {
          select: {
            contacts: true,
            opportunities: true,
            tasks: true,
          },
        },
      },
      orderBy: {
        updatedAt: 'desc',
      },
    });

    logger.info(`Retrieved ${customers.length} customers`);

    res.json({
      success: true,
      data: customers,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (error: any) {
    logger.error('Get customers error:', error);
    throw new ApiError(500, 'Failed to retrieve customers');
  }
};

/**
 * Get single customer by ID
 * GET /api/customers/:id
 */
export const getCustomer = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const customer = await prisma.customer.findUnique({
      where: { id },
      include: {
        assignedUser: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        contacts: {
          orderBy: { isPrimary: 'desc' },
        },
        opportunities: {
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
        tasks: {
          where: { status: { not: 'completed' } },
          orderBy: { dueDate: 'asc' },
          take: 10,
        },
        activities: {
          orderBy: { activityDate: 'desc' },
          take: 20,
        },
      },
    });

    if (!customer) {
      throw new ApiError(404, 'Customer not found');
    }

    logger.info(`Retrieved customer: ${customer.id}`);

    res.json({
      success: true,
      data: customer,
    });
  } catch (error: any) {
    logger.error('Get customer error:', error);
    if (error instanceof ApiError) throw error;
    throw new ApiError(500, 'Failed to retrieve customer');
  }
};

/**
 * Create new customer
 * POST /api/customers
 */
export const createCustomer = async (req: Request, res: Response) => {
  try {
    // Validate input
    const validatedData = createCustomerSchema.parse(req.body);

    const customer = await prisma.customer.create({
      data: {
        ...validatedData,
      },
      include: {
        assignedUser: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
    });

    logger.info(`Customer created: ${customer.id}`);

    res.status(201).json({
      success: true,
      data: customer,
    });
  } catch (error: any) {
    logger.error('Create customer error:', error);
    if (error instanceof z.ZodError) {
      throw new ApiError(400, 'Validation error', true);
    }
    throw new ApiError(500, 'Failed to create customer');
  }
};

/**
 * Update customer
 * PUT /api/customers/:id
 */
export const updateCustomer = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // Validate input
    const validatedData = updateCustomerSchema.parse(req.body);

    // Check if customer exists
    const existingCustomer = await prisma.customer.findUnique({
      where: { id },
    });

    if (!existingCustomer) {
      throw new ApiError(404, 'Customer not found');
    }

    const customer = await prisma.customer.update({
      where: { id },
      data: {
        ...validatedData,
      },
      include: {
        assignedUser: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
    });

    logger.info(`Customer updated: ${customer.id}`);

    res.json({
      success: true,
      data: customer,
    });
  } catch (error: any) {
    logger.error('Update customer error:', error);
    if (error instanceof ApiError) throw error;
    if (error instanceof z.ZodError) {
      throw new ApiError(400, 'Validation error', true);
    }
    throw new ApiError(500, 'Failed to update customer');
  }
};

/**
 * Delete customer
 * DELETE /api/customers/:id
 */
export const deleteCustomer = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // Check if customer exists
    const existingCustomer = await prisma.customer.findUnique({
      where: { id },
    });

    if (!existingCustomer) {
      throw new ApiError(404, 'Customer not found');
    }

    await prisma.customer.delete({
      where: { id },
    });

    logger.info(`Customer deleted: ${id}`);

    res.json({
      success: true,
      message: 'Customer deleted successfully',
    });
  } catch (error: any) {
    logger.error('Delete customer error:', error);
    if (error instanceof ApiError) throw error;
    throw new ApiError(500, 'Failed to delete customer');
  }
};

/**
 * Get customer statistics
 * GET /api/customers/stats
 */
export const getCustomerStats = async (req: Request, res: Response) => {
  try {
    const { assignedUserId } = req.query;

    const where: any = assignedUserId ? { assignedUserId: assignedUserId as string } : {};

    const [
      total,
      byStatus,
      byPriority,
      recentlyAdded,
    ] = await Promise.all([
      prisma.customer.count({ where }),
      prisma.customer.groupBy({
        by: ['status'],
        where,
        _count: true,
      }),
      prisma.customer.groupBy({
        by: ['priority'],
        where,
        _count: true,
      }),
      prisma.customer.count({
        where: {
          ...where,
          createdAt: {
            gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // Last 30 days
          },
        },
      }),
    ]);

    res.json({
      success: true,
      stats: {
        total,
        byStatus,
        byPriority,
        recentlyAdded,
      },
    });
  } catch (error: any) {
    logger.error('Get customer stats error:', error);
    throw new ApiError(500, 'Failed to retrieve customer statistics');
  }
};
