import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { error: 'Withdrawal ID is required' },
        { status: 400 }
      );
    }

    const { data: withdrawal, error } = await supabase
      .from('withdrawals')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) {
      console.error('Database error:', error);
      return NextResponse.json(
        { error: 'Failed to fetch withdrawal' },
        { status: 500 }
      );
    }

    if (!withdrawal) {
      return NextResponse.json(
        { error: 'Withdrawal not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      id: withdrawal.id,
      status: withdrawal.status,
      amount: withdrawal.amount,
      destination: withdrawal.destination,
      created_at: withdrawal.created_at,
      updated_at: withdrawal.updated_at,
      error_message: withdrawal.error_message
    });
  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
