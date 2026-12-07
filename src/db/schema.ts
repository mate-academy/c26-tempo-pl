import {
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';

export const classStatus = pgEnum('class_status', [
  'scheduled',
  'cancelled_by_club',
]);

export const bookingStatus = pgEnum('booking_status', ['active', 'cancelled']);

export const classes = pgTable('classes', {
  id: uuid('id').primaryKey().defaultRandom(),
  title: text('title').notNull(),
  startsAt: timestamp('starts_at', { withTimezone: true }).notNull(),
  status: classStatus('status').notNull().default('scheduled'),
});

export const subscriptions = pgTable('subscriptions', {
  id: uuid('id').primaryKey().defaultRandom(),
  clientId: uuid('client_id').notNull(),
  visitsLeft: integer('visits_left').notNull(),
});

export const bookings = pgTable('bookings', {
  id: uuid('id').primaryKey().defaultRandom(),
  classId: uuid('class_id')
    .notNull()
    .references(() => classes.id),
  subscriptionId: uuid('subscription_id')
    .notNull()
    .references(() => subscriptions.id),
  status: bookingStatus('status').notNull().default('active'),
  cancelledAt: timestamp('cancelled_at', { withTimezone: true }),
});
