import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { ApiError } from '../middleware/errorHandler';
import { logger } from '../utils/logger';
import { generateTokenPair } from '../utils/jwt';
import propellerService from '../services/propeller.service';

const prisma = new PrismaClient();

/**
 * Login with Propeller OAuth
 * POST /api/auth/login
 */
export const login = async (req: Request, res: Response) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      throw new ApiError(400, 'Username and password are required');
    }

    // Authenticate with Propeller API
    const propellerAuth = await propellerService.authenticate(username, password);

    // Get user info from Propeller
    const propellerUser = await propellerService.getCurrentUser(propellerAuth.access_token);

    // Find or create user in local database
    let user = await prisma.user.findUnique({
      where: { email: propellerUser.email },
    });

    if (!user) {
      // Create new user
      user = await prisma.user.create({
        data: {
          propellerUserId: propellerUser.id,
          email: propellerUser.email,
          username: propellerUser.username,
          firstName: propellerUser.firstName,
          lastName: propellerUser.lastName,
          role: propellerUser.role || 'field_user',
        },
      });

      logger.info(`New user created: ${user.email}`);
    } else {
      // Update last login
      user = await prisma.user.update({
        where: { id: user.id },
        data: { lastLogin: new Date() },
      });
    }

    // Store Propeller OAuth token
    await prisma.oAuthToken.create({
      data: {
        userId: user.id,
        accessToken: propellerAuth.access_token,
        refreshToken: propellerAuth.refresh_token,
        tokenType: propellerAuth.token_type,
        expiresAt: new Date(Date.now() + propellerAuth.expires_in * 1000),
        scope: propellerAuth.scope,
      },
    });

    // Generate our own JWT tokens
    const tokens = generateTokenPair(user);

    logger.info(`User logged in: ${user.email}`);

    res.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
      },
      tokens,
    });
  } catch (error: any) {
    logger.error('Login error:', error);
    throw new ApiError(401, error.message || 'Authentication failed');
  }
};

/**
 * Refresh JWT token
 * POST /api/auth/refresh
 */
export const refreshToken = async (req: Request, res: Response) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      throw new ApiError(400, 'Refresh token is required');
    }

    // Verify refresh token
    const { verifyToken } = await import('../utils/jwt');
    const payload = verifyToken(refreshToken);

    // Get user
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
    });

    if (!user || !user.isActive) {
      throw new ApiError(401, 'User not found or inactive');
    }

    // Generate new tokens
    const tokens = generateTokenPair(user);

    logger.info(`Token refreshed for user: ${user.email}`);

    res.json({
      success: true,
      tokens,
    });
  } catch (error: any) {
    logger.error('Token refresh error:', error);
    throw new ApiError(401, 'Invalid refresh token');
  }
};

/**
 * Logout
 * POST /api/auth/logout
 */
export const logout = async (req: Request, res: Response) => {
  try {
    if (req.user) {
      // Delete OAuth tokens for this user
      await prisma.oAuthToken.deleteMany({
        where: { userId: req.user.userId },
      });

      logger.info(`User logged out: ${req.user.email}`);
    }

    res.json({
      success: true,
      message: 'Logged out successfully',
    });
  } catch (error: any) {
    logger.error('Logout error:', error);
    throw new ApiError(500, 'Logout failed');
  }
};

/**
 * Get current user
 * GET /api/auth/me
 */
export const getCurrentUser = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      throw new ApiError(401, 'Unauthorized');
    }

    const user = await prisma.user.findUnique({
      where: { id: req.user.userId },
      select: {
        id: true,
        email: true,
        username: true,
        firstName: true,
        lastName: true,
        role: true,
        avatarUrl: true,
        createdAt: true,
        lastLogin: true,
      },
    });

    if (!user) {
      throw new ApiError(404, 'User not found');
    }

    res.json({
      success: true,
      user,
    });
  } catch (error: any) {
    logger.error('Get current user error:', error);
    throw new ApiError(500, 'Failed to get user info');
  }
};
