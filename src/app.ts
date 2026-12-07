import Fastify from 'fastify';
import { bookingRoutes } from './bookings/routes';

export function buildApp() {
  const app = Fastify({ logger: true });
  app.register(bookingRoutes);
  return app;
}
