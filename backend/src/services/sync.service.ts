import { PrismaClient } from '@prisma/client';
import { logger } from '../utils/logger';
import propellerService from './propeller.service';

const prisma = new PrismaClient();

export interface SyncResult {
  entity: string;
  created: number;
  updated: number;
  failed: number;
  errors: string[];
}

/**
 * Data Synchronization Service
 * Syncs data between Propeller API and local database
 */
class SyncService {
  /**
   * Sync customers from Propeller API
   */
  async syncCustomers(accessToken: string): Promise<SyncResult> {
    const result: SyncResult = {
      entity: 'customers',
      created: 0,
      updated: 0,
      failed: 0,
      errors: [],
    };

    try {
      logger.info('Starting customer sync from Propeller API');

      // Fetch customers from Propeller API
      const propellerCustomers = await propellerService.get<any[]>(
        '/api/customers',
        accessToken
      );

      for (const propellerCustomer of propellerCustomers) {
        try {
          // Check if customer already exists
          const existing = await prisma.customer.findUnique({
            where: { propellerCustomerId: propellerCustomer.id },
          });

          if (existing) {
            // Update existing customer
            await prisma.customer.update({
              where: { id: existing.id },
              data: {
                name: propellerCustomer.name,
                email: propellerCustomer.email,
                phone: propellerCustomer.phone,
                addressLine1: propellerCustomer.address_line1,
                addressLine2: propellerCustomer.address_line2,
                city: propellerCustomer.city,
                state: propellerCustomer.state,
                postalCode: propellerCustomer.postal_code,
                country: propellerCustomer.country,
                latitude: propellerCustomer.latitude,
                longitude: propellerCustomer.longitude,
                status: propellerCustomer.status,
                syncedAt: new Date(),
              },
            });
            result.updated++;
          } else {
            // Create new customer
            await prisma.customer.create({
              data: {
                propellerCustomerId: propellerCustomer.id,
                name: propellerCustomer.name,
                email: propellerCustomer.email,
                phone: propellerCustomer.phone,
                addressLine1: propellerCustomer.address_line1,
                addressLine2: propellerCustomer.address_line2,
                city: propellerCustomer.city,
                state: propellerCustomer.state,
                postalCode: propellerCustomer.postal_code,
                country: propellerCustomer.country,
                latitude: propellerCustomer.latitude,
                longitude: propellerCustomer.longitude,
                status: propellerCustomer.status,
                syncedAt: new Date(),
              },
            });
            result.created++;
          }

          // Update sync status
          await prisma.syncStatus.upsert({
            where: {
              entityType_entityId: {
                entityType: 'customer',
                entityId: propellerCustomer.id,
              },
            },
            create: {
              entityType: 'customer',
              entityId: propellerCustomer.id,
              lastSync: new Date(),
              syncStatus: 'success',
            },
            update: {
              lastSync: new Date(),
              syncStatus: 'success',
              errorMessage: null,
            },
          });
        } catch (error: any) {
          result.failed++;
          result.errors.push(`Customer ${propellerCustomer.id}: ${error.message}`);
          logger.error(`Failed to sync customer ${propellerCustomer.id}:`, error);

          // Update sync status with error
          await prisma.syncStatus.upsert({
            where: {
              entityType_entityId: {
                entityType: 'customer',
                entityId: propellerCustomer.id,
              },
            },
            create: {
              entityType: 'customer',
              entityId: propellerCustomer.id,
              lastSync: new Date(),
              syncStatus: 'error',
              errorMessage: error.message,
            },
            update: {
              lastSync: new Date(),
              syncStatus: 'error',
              errorMessage: error.message,
            },
          });
        }
      }

      logger.info('Customer sync completed', result);
      return result;
    } catch (error: any) {
      logger.error('Customer sync failed:', error);
      throw new Error(`Customer sync failed: ${error.message}`);
    }
  }

  /**
   * Sync contacts from Propeller API
   */
  async syncContacts(accessToken: string): Promise<SyncResult> {
    const result: SyncResult = {
      entity: 'contacts',
      created: 0,
      updated: 0,
      failed: 0,
      errors: [],
    };

    try {
      logger.info('Starting contact sync from Propeller API');

      // Fetch contacts from Propeller API
      const propellerContacts = await propellerService.get<any[]>(
        '/api/contacts',
        accessToken
      );

      for (const propellerContact of propellerContacts) {
        try {
          // Find the customer by Propeller ID
          const customer = await prisma.customer.findUnique({
            where: { propellerCustomerId: propellerContact.customer_id },
          });

          if (!customer) {
            result.failed++;
            result.errors.push(`Contact ${propellerContact.id}: Customer not found`);
            continue;
          }

          // Check if contact already exists
          const existing = await prisma.contact.findUnique({
            where: { propellerContactId: propellerContact.id },
          });

          if (existing) {
            // Update existing contact
            await prisma.contact.update({
              where: { id: existing.id },
              data: {
                firstName: propellerContact.first_name,
                lastName: propellerContact.last_name,
                email: propellerContact.email,
                phone: propellerContact.phone,
                mobile: propellerContact.mobile,
                position: propellerContact.position,
                department: propellerContact.department,
                isPrimary: propellerContact.is_primary || false,
                syncedAt: new Date(),
              },
            });
            result.updated++;
          } else {
            // Create new contact
            await prisma.contact.create({
              data: {
                propellerContactId: propellerContact.id,
                customerId: customer.id,
                firstName: propellerContact.first_name,
                lastName: propellerContact.last_name,
                email: propellerContact.email,
                phone: propellerContact.phone,
                mobile: propellerContact.mobile,
                position: propellerContact.position,
                department: propellerContact.department,
                isPrimary: propellerContact.is_primary || false,
                syncedAt: new Date(),
              },
            });
            result.created++;
          }

          // Update sync status
          await prisma.syncStatus.upsert({
            where: {
              entityType_entityId: {
                entityType: 'contact',
                entityId: propellerContact.id,
              },
            },
            create: {
              entityType: 'contact',
              entityId: propellerContact.id,
              lastSync: new Date(),
              syncStatus: 'success',
            },
            update: {
              lastSync: new Date(),
              syncStatus: 'success',
              errorMessage: null,
            },
          });
        } catch (error: any) {
          result.failed++;
          result.errors.push(`Contact ${propellerContact.id}: ${error.message}`);
          logger.error(`Failed to sync contact ${propellerContact.id}:`, error);
        }
      }

      logger.info('Contact sync completed', result);
      return result;
    } catch (error: any) {
      logger.error('Contact sync failed:', error);
      throw new Error(`Contact sync failed: ${error.message}`);
    }
  }

  /**
   * Sync all entities
   */
  async syncAll(accessToken: string): Promise<SyncResult[]> {
    logger.info('Starting full data sync');

    const results: SyncResult[] = [];

    // Sync customers first (contacts depend on customers)
    results.push(await this.syncCustomers(accessToken));

    // Then sync contacts
    results.push(await this.syncContacts(accessToken));

    logger.info('Full sync completed', results);

    return results;
  }

  /**
   * Get sync status for all entities
   */
  async getSyncStatus() {
    const statuses = await prisma.syncStatus.groupBy({
      by: ['entityType', 'syncStatus'],
      _count: true,
    });

    const lastSync = await prisma.syncStatus.findFirst({
      orderBy: { lastSync: 'desc' },
      select: { lastSync: true },
    });

    return {
      statuses,
      lastSync: lastSync?.lastSync,
    };
  }
}

export default new SyncService();
