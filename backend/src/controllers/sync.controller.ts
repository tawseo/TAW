import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { ApiError } from '../middleware/errorHandler';
import { logger } from '../utils/logger';
import syncService from '../services/sync.service';

const prisma = new PrismaClient();

/**
 * Trigger full data sync
 * POST /api/sync
 */
export const triggerSync = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      throw new ApiError(401, 'Unauthorized');
    }

    // Get user's OAuth token
    const oauthToken = await prisma.oAuthToken.findFirst({
      where: { userId: req.user.userId },
      orderBy: { createdAt: 'desc' },
    });

    if (!oauthToken) {
      throw new ApiError(401, 'No OAuth token found');
    }

    // Check if token is expired
    if (oauthToken.expiresAt && new Date() > oauthToken.expiresAt) {
      throw new ApiError(401, 'OAuth token expired. Please login again.');
    }

    logger.info(`Sync triggered by user: ${req.user.email}`);

    // Trigger async sync (don't wait for completion)
    syncService.syncAll(oauthToken.accessToken)
      .then((results) => {
        logger.info('Sync completed successfully', results);
      })
      .catch((error) => {
        logger.error('Sync failed:', error);
      });

    res.json({
      success: true,
      message: 'Sync started in background',
    });
  } catch (error: any) {
    logger.error('Trigger sync error:', error);
    if (error instanceof ApiError) throw error;
    throw new ApiError(500, 'Failed to trigger sync');
  }
};

/**
 * Get sync status
 * GET /api/sync/status
 */
export const getSyncStatus = async (req: Request, res: Response) => {
  try {
    const status = await syncService.getSyncStatus();

    res.json({
      success: true,
      data: status,
    });
  } catch (error: any) {
    logger.error('Get sync status error:', error);
    throw new ApiError(500, 'Failed to get sync status');
  }
};
