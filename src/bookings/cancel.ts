import { repo, subscriptions } from './service';

// Anulowanie rezerwacji na zajęcia grupowe przez klienta.
//
// Trasa POST /bookings/:id/cancel (routes.ts) zwraca klientowi to,
// co zwraca cancelBooking, bez zmian.
//
// repo.getBooking rzuca BookingNotFoundError, jeśli rezerwacji nie ma.
// repo.markCancelled rzuca BookingAlreadyCancelledError, jeśli rezerwacja
// jest już anulowana: ponowne anulowanie niczego nie zmienia.
//
// Wejście na karnet zwraca subscriptions.returnVisit. Zajęcia
// odwołuje klub w panelu administracyjnym (status cancelled_by_club), ten
// moduł nie zmienia statusu zajęć.
// Typy rezerwacji i zajęć są w service.ts.

export async function cancelBooking(id: string, now: Date) {
  const booking = await repo.getBooking(id);
  const hoursBefore = (booking.startsAt.getTime() - now.getTime()) / 3_600_000;
  const refund = hoursBefore > 12;
  await repo.markCancelled(id, now);
  if (refund) {
    await subscriptions.returnVisit(booking.subscriptionId);
  }
  return { cancelled: true, refundedVisit: refund };
}
