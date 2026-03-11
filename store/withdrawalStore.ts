import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Withdrawal, CreateWithdrawalResponse } from '@/types/withdrawal';

type WithdrawalState = 'idle' | 'loading' | 'success' | 'error';

interface WithdrawalStore {
  state: WithdrawalState;
  withdrawal: CreateWithdrawalResponse | null;
  error: string | null;
  isSubmitting: boolean;
  lastSubmitTime: number | null;

  submitWithdrawal: (amount: number, destination: string, idempotencyKey: string) => Promise<void>;
  fetchWithdrawal: (id: string) => Promise<void>;
  reset: () => void;
  clearError: () => void;
}

const SUBMIT_DEBOUNCE_MS = 1000;

export const useWithdrawalStore = create<WithdrawalStore>()(
  persist(
    (set, get) => ({
      state: 'idle',
      withdrawal: null,
      error: null,
      isSubmitting: false,
      lastSubmitTime: null,

      submitWithdrawal: async (amount: number, destination: string, idempotencyKey: string) => {
        const state = get();
        const now = Date.now();
        const lastSubmit = state.lastSubmitTime;

        if (lastSubmit && now - lastSubmit < SUBMIT_DEBOUNCE_MS) {
          return;
        }

        if (state.isSubmitting) {
          return;
        }

        set({ state: 'loading', isSubmitting: true, error: null, lastSubmitTime: now });

        try {
          const response = await fetch('/api/v1/withdrawals', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              amount,
              destination,
              idempotency_key: idempotencyKey,
            }),
          });

          if (!response.ok) {
            const errorData = await response.json();

            if (response.status === 409) {
              throw new Error('This withdrawal has already been submitted. Please check your recent withdrawals.');
            }

            throw new Error(errorData.error || 'Failed to submit withdrawal');
          }

          const data: CreateWithdrawalResponse = await response.json();

          set({
            state: 'success',
            withdrawal: data,
            error: null,
            isSubmitting: false,
          });
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : 'Network error. Please try again.';

          set({
            state: 'error',
            error: errorMessage,
            isSubmitting: false,
          });

          throw error;
        }
      },

      fetchWithdrawal: async (id: string) => {
        set({ state: 'loading', error: null });

        try {
          const response = await fetch(`/api/v1/withdrawals/${id}`);

          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to fetch withdrawal');
          }

          const data = await response.json();

          set({
            state: 'success',
            withdrawal: data,
            error: null,
          });
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : 'Failed to fetch withdrawal';

          set({
            state: 'error',
            error: errorMessage,
          });
        }
      },

      reset: () => {
        set({
          state: 'idle',
          withdrawal: null,
          error: null,
          isSubmitting: false,
          lastSubmitTime: null,
        });
      },

      clearError: () => {
        set({ error: null, state: 'idle' });
      },
    }),
    {
      name: 'withdrawal-storage',
      partialize: (state) => ({
        withdrawal: state.withdrawal,
        lastSubmitTime: state.lastSubmitTime,
      }),
    }
  )
);
