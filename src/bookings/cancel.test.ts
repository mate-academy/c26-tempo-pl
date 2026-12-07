import { beforeEach, describe, expect, it, vi } from 'vitest';
import { cancelBooking } from './cancel';
import { repo } from './service';

vi.mock('./service', () => ({
  repo: { getBooking: vi.fn(), markCancelled: vi.fn() },
  subscriptions: { returnVisit: vi.fn() },
}));

const now = new Date('2026-12-01T08:00:00Z');

describe('cancelBooking', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(repo.getBooking).mockResolvedValue({
      id: 'b1',
      subscriptionId: 's1',
      status: 'active',
      startsAt: new Date('2026-12-02T08:00:00Z'),
      classStatus: 'scheduled',
    });
  });

  it('oznacza rezerwację jako anulowaną', async () => {
    const result = await cancelBooking('b1', now);

    expect(repo.markCancelled).toHaveBeenCalledWith('b1', now);
    expect(result).toMatchObject({ cancelled: true });
  });
});
