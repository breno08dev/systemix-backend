// systmix-backend/src/app/api/auth/login/route.ts
import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// Criamos um Supabase Admin Client aqui para ter privilégios de autenticação
// É seguro usar a SERVICE_ROLE_KEY aqui pois este código só roda no servidor
const supabaseAdmin = createClient(
  process.env.SUPABASE_URL || '',
  process.env.SUPABASE_SERVICE_ROLE_KEY || ''
);

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json({ error: 'Email e senha são obrigatórios' }, { status: 400 });
    }

    const { data, error } = await supabaseAdmin.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      return NextResponse.json({ error: 'Credenciais inválidas' }, { status: 401 });
    }

    return NextResponse.json({ user: data.user, session: data.session });

  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}