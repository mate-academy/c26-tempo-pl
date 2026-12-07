TEMPO-731. Zwrot wejścia przy anulowaniu rezerwacji

1. Klient anuluje rezerwację 12 lub więcej godzin przed rozpoczęciem zajęć:
   na karnet wraca 1 wejście.
2. Anulowanie mniej niż 12 godzin przed rozpoczęciem: wejście nie wraca.
3. Jeśli klub już odwołał zajęcia (status cancelled_by_club),
   wejście wraca niezależnie od czasu do rozpoczęcia.
4. Odpowiedź POST /bookings/:id/cancel zawiera pole refundedVisit: boolean.
