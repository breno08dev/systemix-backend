// src/middleware.ts
import { NextResponse, type NextRequest } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function middleware(request: NextRequest) {
  // As rotas de login e as requisições OPTIONS (pre-flight) não precisam de autenticação
  if (
    request.nextUrl.pathname.startsWith('/api/auth/login') ||
    request.method === 'OPTIONS'
  ) {
    return NextResponse.next();
  }

  // Extrai o token do cabeçalho 'Authorization'
  const authHeader = request.headers.get('Authorization');
  const token = authHeader?.split('Bearer ')[1];

  if (!token) {
    return new NextResponse(
      JSON.stringify({ error: 'Autenticação necessária' }),
      { status: 401, headers: { 'Content-Type': 'application/json' } }
    );
  }

  // Verifica a validade do token com o Supabase
  const supabase = createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_ANON_KEY!
  );

  const { error } = await supabase.auth.getUser(token);

  if (error) {
    return new NextResponse(
      JSON.stringify({ error: 'Token inválido' }),
      { status: 401, headers: { 'Content-Type': 'application/json' } }
    );
  }

  // Se o token for válido, permite que a requisição continue
  return NextResponse.next();
}

// Configuração do Middleware: especifica que ele deve rodar em todas as rotas da API
export const config = {
  matcher: '/api/:path*',
};