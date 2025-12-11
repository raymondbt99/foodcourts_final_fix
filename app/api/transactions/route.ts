// Alternatif: app/api/transactions/all/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET(request: NextRequest) {
  try {
    // Ambil semua data tanpa pagination (hati-hati jika data banyak)
    const { data: transactions, error } = await supabase
      .from('transactions')
      .select(`
        id,
        stand_id,
        customer_name,
        status,
        total_amount,
        payment_method,
        payment_status,
        notes,
        created_at,
        updated_at,
        prepared_at,
        ready_at,
        completed_at,
        tables (
          id,
          table_number
        )
      `)
      .order('created_at', { ascending: false });

    if (error) {
      throw error;
    }

    return NextResponse.json({
      success: true,
      count: transactions?.length || 0,
      data: transactions || [],
      timestamp: new Date().toISOString()
    }, {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      }
    });

  } catch (error: any) {
    return NextResponse.json({
      success: false,
      error: 'Failed to fetch all transactions',
      message: error.message,
      timestamp: new Date().toISOString()
    }, {
      status: 500,
      headers: {
        'Access-Control-Allow-Origin': '*',
      }
    });
  }
}