import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { ApiError } from '../middleware/errorHandler';
import { logger } from '../utils/logger';
import { z } from 'zod';

const prisma = new PrismaClient();

// Validation schemas
const createContactSchema = z.object({
  customerId: z.string().uuid('Invalid customer ID'),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  mobile: z.string().optional(),
  position: z.string().optional(),
  department: z.string().optional(),
  isPrimary: z.boolean().optional().default(false),
  notes: z.string().optional(),
});

const updateContactSchema = createContactSchema.omit({ customerId: true }).partial();

/**
 * Get all contacts with pagination and filtering
 * GET /api/contacts
 */
export const getContacts = async (req: Request, res: Response) => {
  try {
    const {
      page = '1',
      limit = '20',
      search = '',
      customerId,
    } = req.query;

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    // Build filter conditions
    const where: any = {};

    if (search) {
      where.OR = [
        { firstName: { contains: search as string, mode: 'insensitive' } },
        { lastName: { contains: search as string, mode: 'insensitive' } },
        { email: { contains: search as string, mode: 'insensitive' } },
        { phone: { contains: search as string, mode: 'insensitive' } },
      ];
    }

    if (customerId) {
      where.customerId = customerId;
    }

    // Get total count
    const total = await prisma.contact.count({ where });

    // Get contacts
    const contacts = await prisma.contact.findMany({
      where,
      skip,
      take: limitNum,
      include: {
        customer: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: [
        { isPrimary: 'desc' },
        { updatedAt: 'desc' },
      ],
    });

    logger.info(`Retrieved ${contacts.length} contacts`);

    res.json({
      success: true,
      data: contacts,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (error: any) {
    logger.error('Get contacts error:', error);
    throw new ApiError(500, 'Failed to retrieve contacts');
  }
};

/**
 * Get single contact by ID
 * GET /api/contacts/:id
 */
export const getContact = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const contact = await prisma.contact.findUnique({
      where: { id },
      include: {
        customer: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            addressLine1: true,
            city: true,
            state: true,
            country: true,
          },
        },
        activities: {
          orderBy: { activityDate: 'desc' },
          take: 20,
        },
      },
    });

    if (!contact) {
      throw new ApiError(404, 'Contact not found');
    }

    logger.info(`Retrieved contact: ${contact.id}`);

    res.json({
      success: true,
      data: contact,
    });
  } catch (error: any) {
    logger.error('Get contact error:', error);
    if (error instanceof ApiError) throw error;
    throw new ApiError(500, 'Failed to retrieve contact');
  }
};

/**
 * Create new contact
 * POST /api/contacts
 */
export const createContact = async (req: Request, res: Response) => {
  try {
    // Validate input
    const validatedData = createContactSchema.parse(req.body);

    // Check if customer exists
    const customer = await prisma.customer.findUnique({
      where: { id: validatedData.customerId },
    });

    if (!customer) {
      throw new ApiError(404, 'Customer not found');
    }

    // If this is set as primary, unset other primary contacts for this customer
    if (validatedData.isPrimary) {
      await prisma.contact.updateMany({
        where: {
          customerId: validatedData.customerId,
          isPrimary: true,
        },
        data: {
          isPrimary: false,
        },
      });
    }

    const contact = await prisma.contact.create({
      data: validatedData,
      include: {
        customer: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    logger.info(`Contact created: ${contact.id}`);

    res.status(201).json({
      success: true,
      data: contact,
    });
  } catch (error: any) {
    logger.error('Create contact error:', error);
    if (error instanceof ApiError) throw error;
    if (error instanceof z.ZodError) {
      throw new ApiError(400, 'Validation error', true);
    }
    throw new ApiError(500, 'Failed to create contact');
  }
};

/**
 * Update contact
 * PUT /api/contacts/:id
 */
export const updateContact = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // Validate input
    const validatedData = updateContactSchema.parse(req.body);

    // Check if contact exists
    const existingContact = await prisma.contact.findUnique({
      where: { id },
    });

    if (!existingContact) {
      throw new ApiError(404, 'Contact not found');
    }

    // If setting as primary, unset other primary contacts
    if (validatedData.isPrimary) {
      await prisma.contact.updateMany({
        where: {
          customerId: existingContact.customerId,
          isPrimary: true,
          id: { not: id },
        },
        data: {
          isPrimary: false,
        },
      });
    }

    const contact = await prisma.contact.update({
      where: { id },
      data: validatedData,
      include: {
        customer: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    logger.info(`Contact updated: ${contact.id}`);

    res.json({
      success: true,
      data: contact,
    });
  } catch (error: any) {
    logger.error('Update contact error:', error);
    if (error instanceof ApiError) throw error;
    if (error instanceof z.ZodError) {
      throw new ApiError(400, 'Validation error', true);
    }
    throw new ApiError(500, 'Failed to update contact');
  }
};

/**
 * Delete contact
 * DELETE /api/contacts/:id
 */
export const deleteContact = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // Check if contact exists
    const existingContact = await prisma.contact.findUnique({
      where: { id },
    });

    if (!existingContact) {
      throw new ApiError(404, 'Contact not found');
    }

    await prisma.contact.delete({
      where: { id },
    });

    logger.info(`Contact deleted: ${id}`);

    res.json({
      success: true,
      message: 'Contact deleted successfully',
    });
  } catch (error: any) {
    logger.error('Delete contact error:', error);
    if (error instanceof ApiError) throw error;
    throw new ApiError(500, 'Failed to delete contact');
  }
};
