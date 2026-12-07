import { and, eq, sql } from 'drizzle-orm';
import { db } from '../db/client';
import {
  bookings,
  classes,
  subscriptions as subscriptionsTable,
} from '../db/schema';

export type ClassStatus = 'scheduled' | 'cancelled_by_club';

export interface Booking {
  id: string;
  subscriptionId: string;
  status: 'active' | 'cancelled';
  /** Początek zajęć. */
  startsAt: Date;
  /** Status zajęć: cancelled_by_club, jeśli klub odwołał zajęcia. */
  classStatus: ClassStatus;
}

export class BookingNotFoundError extends Error {
  constructor(id: string) {
    super(`Booking ${id} not found`);
    this.name = 'BookingNotFoundError';
  }
}

export class BookingAlreadyCancelledError extends Error {
  constructor(id: string) {
    super(`Booking ${id} is already cancelled`);
    this.name = 'BookingAlreadyCancelledError';
  }
}

export const repo = {
  async getBooking(id: string): Promise<Booking> {
    const [row] = await db
      .select({
        id: bookings.id,
        subscriptionId: bookings.subscriptionId,
        status: bookings.status,
        startsAt: classes.startsAt,
        classStatus: classes.status,
      })
      .from(bookings)
      .innerJoin(classes, eq(bookings.classId, classes.id))
      .where(eq(bookings.id, id));
    if (!row) throw new BookingNotFoundError(id);
    return row;
  },

  /** Rzuca BookingAlreadyCancelledError, jeśli rezerwacja jest już anulowana. */
  async markCancelled(id: string, at: Date): Promise<void> {
    const updated = await db
      .update(bookings)
      .set({ status: 'cancelled', cancelledAt: at })
      .where(and(eq(bookings.id, id), eq(bookings.status, 'active')))
      .returning({ id: bookings.id });
    if (updated.length === 0) throw new BookingAlreadyCancelledError(id);
  },
};

export const subscriptions = {
  /** Zwraca 1 wejście na karnet. */
  async returnVisit(subscriptionId: string): Promise<void> {
    await db
      .update(subscriptionsTable)
      .set({ visitsLeft: sql`${subscriptionsTable.visitsLeft} + 1` })
      .where(eq(subscriptionsTable.id, subscriptionId));
  },
};
