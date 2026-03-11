import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { useWithdrawalStore } from '@/store/withdrawalStore';

describe('Withdrawal Store', () => {
  beforeEach(() => {
    localStorage.clear();
    useWithdrawalStore.setState({
      state: 'idle',
      withdrawal: null,
      error: null,
      isSubmitting: false,
      lastSubmitTime: null,
    });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('Happy path - successful submission', () => {
    it('should submit withdrawal successfully and update state', async () => {
      global.fetch = vi.fn(() =>
        Promise.resolve({
          ok: true,
          status: 201,
          json: () =>
            Promise.resolve({
              id: 'test-id-123',
              status: 'pending',
              amount: 100,
              destination: '0x123abc',
              created_at: '2024-01-01T00:00:00Z',
            }),
        })
      ) as any;

      const store = useWithdrawalStore.getState();
      await store.submitWithdrawal(100, '0x123abc', 'idempotency-key-1');

      expect(useWithdrawalStore.getState().state).toBe('success');
      expect(useWithdrawalStore.getState().withdrawal).not.toBeNull();
      expect(useWithdrawalStore.getState().withdrawal?.amount).toBe(100);
      expect(useWithdrawalStore.getState().error).toBeNull();
    });
  });

  describe('API error - duplicate submission (409)', () => {
    it('should handle 409 conflict with user-friendly error message', async () => {
      global.fetch = vi.fn(() =>
        Promise.resolve({
          ok: false,
          status: 409,
          json: () =>
            Promise.resolve({
              error: 'Withdrawal with this idempotency key already exists',
              code: 'DUPLICATE_REQUEST',
              withdrawal_id: 'existing-id',
            }),
        })
      ) as any;

      const store = useWithdrawalStore.getState();

      try {
        await store.submitWithdrawal(100, '0x123abc', 'duplicate-key');
      } catch (error) {
        // Expected to throw
      }

      expect(useWithdrawalStore.getState().state).toBe('error');
      expect(useWithdrawalStore.getState().error).toContain('already been submitted');
      expect(useWithdrawalStore.getState().isSubmitting).toBe(false);
    });
  });

  describe('Double submit protection', () => {
    it('should prevent double submission by debouncing', async () => {
      let callCount = 0;

      global.fetch = vi.fn(() => {
        callCount++;
        return Promise.resolve({
          ok: true,
          status: 201,
          json: () =>
            Promise.resolve({
              id: 'test-id',
              status: 'pending',
              amount: 100,
              destination: '0x123abc',
              created_at: '2024-01-01T00:00:00Z',
            }),
        });
      }) as any;

      const store = useWithdrawalStore.getState();

      await store.submitWithdrawal(100, '0x123abc', 'key-1');
      await store.submitWithdrawal(100, '0x123abc', 'key-2');

      expect(callCount).toBe(1);
      expect(useWithdrawalStore.getState().state).toBe('success');
    });

    it('should prevent submission when already submitting', async () => {
      let callCount = 0;

      global.fetch = vi.fn(async () => {
        callCount++;
        await new Promise((resolve) => setTimeout(resolve, 10));
        return {
          ok: true,
          status: 201,
          json: () =>
            Promise.resolve({
              id: 'test-id',
              status: 'pending',
              amount: 100,
              destination: '0x123abc',
              created_at: '2024-01-01T00:00:00Z',
            }),
        };
      }) as any;

      const store = useWithdrawalStore.getState();

      const promise1 = store.submitWithdrawal(100, '0x123abc', 'key-1');
      const promise2 = store.submitWithdrawal(100, '0x123abc', 'key-2');

      await Promise.all([promise1, promise2]);

      expect(callCount).toBe(1);
      expect(useWithdrawalStore.getState().state).toBe('success');
    });
  });

  describe('State transitions', () => {
    it('should transition through idle -> loading -> success', async () => {
      global.fetch = vi.fn(() =>
        Promise.resolve({
          ok: true,
          status: 201,
          json: () =>
            Promise.resolve({
              id: 'test-id',
              status: 'pending',
              amount: 100,
              destination: '0x123abc',
              created_at: '2024-01-01T00:00:00Z',
            }),
        })
      ) as any;

      const store = useWithdrawalStore.getState();

      expect(useWithdrawalStore.getState().state).toBe('idle');

      const submitPromise = store.submitWithdrawal(100, '0x123abc', 'key-1');

      expect(useWithdrawalStore.getState().state).toBe('loading');

      await submitPromise;
      expect(useWithdrawalStore.getState().state).toBe('success');
    });

    it('should transition through idle -> loading -> error', async () => {
      global.fetch = vi.fn(() =>
        Promise.resolve({
          ok: false,
          status: 500,
          json: () => Promise.resolve({ error: 'Internal server error' }),
        })
      ) as any;

      const store = useWithdrawalStore.getState();

      expect(useWithdrawalStore.getState().state).toBe('idle');

      try {
        await store.submitWithdrawal(100, '0x123abc', 'key-1');
      } catch (error) {
        // Expected
      }

      expect(useWithdrawalStore.getState().state).toBe('error');
      expect(useWithdrawalStore.getState().error).not.toBeNull();
    });
  });

  describe('Reset functionality', () => {
    it('should clear all state on reset', async () => {
      global.fetch = vi.fn(() =>
        Promise.resolve({
          ok: true,
          status: 201,
          json: () =>
            Promise.resolve({
              id: 'test-id',
              status: 'pending',
              amount: 100,
              destination: '0x123abc',
              created_at: '2024-01-01T00:00:00Z',
            }),
        })
      ) as any;

      const store = useWithdrawalStore.getState();
      await store.submitWithdrawal(100, '0x123abc', 'key-1');

      expect(useWithdrawalStore.getState().state).toBe('success');
      expect(useWithdrawalStore.getState().withdrawal).not.toBeNull();

      store.reset();

      expect(useWithdrawalStore.getState().state).toBe('idle');
      expect(useWithdrawalStore.getState().withdrawal).toBeNull();
      expect(useWithdrawalStore.getState().error).toBeNull();
      expect(useWithdrawalStore.getState().isSubmitting).toBe(false);
    });
  });
});
