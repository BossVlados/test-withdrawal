export type WithdrawalStatus = 'pending' | 'processing' | 'completed' | 'failed';

export interface Withdrawal {
  id: string;
  idempotency_key: string;
  amount: number;
  destination: string;
  status: WithdrawalStatus;
  user_id: string;
  created_at: string;
  updated_at: string;
  error_message?: string | null;
}

export interface CreateWithdrawalRequest {
  amount: number;
  destination: string;
  idempotency_key: string;
}

export interface CreateWithdrawalResponse {
  id: string;
  status: WithdrawalStatus;
  amount: number;
  destination: string;
  created_at: string;
}

export interface WithdrawalError {
  error: string;
  code?: string;
}
