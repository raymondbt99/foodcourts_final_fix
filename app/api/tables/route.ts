// Alternatif: app/api/transactions/all/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET(request: NextRequest) {
  try {
    // Ambil semua data tanpa pagination (hati-hati jika data banyak)
    const { data: tables, error } = await supabase
      .from('tables')
      .select(`
        id,
        stand_id,
        table_number,
        table_name,
        is_available,
        created_at
      `)
      .order('created_at', { ascending: false });

    if (error) {
      throw error;
    }

    return NextResponse.json({
      success: true,
      count: tables?.length || 0,
      data: tables || [],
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
      error: 'Failed to fetch all tables',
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