import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import type { CreateWithdrawalRequest, Withdrawal } from '@/types/withdrawal';

export async function POST(request: NextRequest) {
  try {
    const body: CreateWithdrawalRequest = await request.json();
    const { amount, destination, idempotency_key } = body;

    if (!amount || amount <= 0) {
      return NextResponse.json(
        { error: 'Amount must be greater than 0' },
        { status: 400 }
      );
    }

    if (!destination || destination.trim() === '') {
      return NextResponse.json(
        { error: 'Destination is required' },
        { status: 400 }
      );
    }

    if (!idempotency_key) {
      return NextResponse.json(
        { error: 'Idempotency key is required' },
        { status: 400 }
      );
    }

    const { data: existing, error: checkError } = await supabase
      .from('withdrawals')
      .select('*')
      .eq('idempotency_key', idempotency_key)
      .maybeSingle();

    if (checkError) {
      console.error('Database error:', checkError);
      return NextResponse.json(
        { error: 'Failed to check existing withdrawal' },
        { status: 500 }
      );
    }

    if (existing) {
      return NextResponse.json(
        {
          error: 'Withdrawal with this idempotency key already exists',
          code: 'DUPLICATE_REQUEST',
          withdrawal_id: existing.id
        },
        { status: 409 }
      );
    }

    const { data: withdrawal, error: insertError } = await supabase
      .from('withdrawals')
      .insert({
        amount,
        destination,
        idempotency_key,
        status: 'pending',
        user_id: 'demo-user'
      })
      .select()
      .single();

    if (insertError) {
      console.error('Insert error:', insertError);

      if (insertError.code === '23505') {
        const { data: conflictWithdrawal } = await supabase
          .from('withdrawals')
          .select('id')
          .eq('idempotency_key', idempotency_key)
          .maybeSingle();

        return NextResponse.json(
          {
            error: 'Withdrawal with this idempotency key already exists',
            code: 'DUPLICATE_REQUEST',
            withdrawal_id: conflictWithdrawal?.id
          },
          { status: 409 }
        );
      }

      return NextResponse.json(
        { error: 'Failed to create withdrawal' },
        { status: 500 }
      );
    }

    setTimeout(async () => {
      await supabase
        .from('withdrawals')
        .update({ status: 'completed' })
        .eq('id', withdrawal.id);
    }, 3000);

    return NextResponse.json(
      {
        id: withdrawal.id,
        status: withdrawal.status,
        amount: withdrawal.amount,
        destination: withdrawal.destination,
        created_at: withdrawal.created_at
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
