import type { FastifyInstance } from 'fastify';
import { cancelBooking } from './cancel';
import { BookingAlreadyCancelledError, BookingNotFoundError } from './service';

export async function bookingRoutes(app: FastifyInstance) {
  app.post<{ Params: { id: string } }>(
    '/bookings/:id/cancel',
    async (req, reply) => {
      try {
        return await cancelBooking(req.params.id, new Date());
      } catch (err) {
        if (err instanceof BookingNotFoundError) {
          return reply.code(404).send({ error: 'booking_not_found' });
        }
        if (err instanceof BookingAlreadyCancelledError) {
          return reply.code(409).send({ error: 'booking_already_cancelled' });
        }
        throw err;
      }
    },
  );
}
