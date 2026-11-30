import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/admin';

/**
 * GET /api/debug
 * Diagnostic endpoint - HAPUS setelah production stabil!
 */
export async function GET() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  const r2AccountId = process.env.R2_ACCOUNT_ID || '';

  // Cek env vars (masked)
  const envCheck = {
    NEXT_PUBLIC_SUPABASE_URL: supabaseUrl ? `${supabaseUrl.slice(0, 30)}...` : '❌ KOSONG',
    SUPABASE_SERVICE_ROLE_KEY: serviceKey ? `${serviceKey.slice(0, 15)}...` : '❌ KOSONG',
    R2_ACCOUNT_ID: r2AccountId ? `${r2AccountId.slice(0, 8)}...` : '❌ KOSONG',
  };

  // Coba query ke Supabase
  let supabaseStatus = '';
  let supabaseError = '';
  try {
    const { data, error } = await supabaseAdmin
      .from('users')
      .select('id, username, role')
      .limit(3);

    if (error) {
      supabaseStatus = '❌ ERROR';
      supabaseError = JSON.stringify(error);
    } else {
      supabaseStatus = `✅ OK - ${data?.length ?? 0} user(s) found`;
    }
  } catch (err) {
    supabaseStatus = '❌ EXCEPTION';
    supabaseError = String(err);
  }

  return NextResponse.json({
    env: envCheck,
    supabase: { status: supabaseStatus, error: supabaseError },
    timestamp: new Date().toISOString(),
  });
}
