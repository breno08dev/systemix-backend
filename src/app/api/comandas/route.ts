// src/app/api/comandas/route.ts
import { NextResponse } from 'next/server';
import { supabase } from '../../lib/supabase';

// Função GET para listar comandas abertas
export async function GET() {
  try {
    const { data, error } = await supabase
      .from('comandas')
      .select(`
        id,
        numero,
        status,
        criado_em,
        cliente:clientes(id, nome, telefone),
        itens:itens_comanda(
          id,
          quantidade,
          valor_unit,
          produto:produtos(id, nome)
        )
      `)
      .eq('status', 'aberta')
      .order('numero');
    
    if (error) throw error;
    
    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// Função POST para criar uma nova comanda
export async function POST(request: Request) {
  try {
    const { numero, id_cliente } = await request.json();

    if (!numero) {
      return NextResponse.json({ error: 'O número da comanda é obrigatório' }, { status: 400 });
    }

    const { data, error } = await supabase
      .from('comandas')
      .insert({
        numero,
        id_cliente: id_cliente || null,
        status: 'aberta'
      })
      .select()
      .single();

    if (error) {
      // Trata o erro de comanda já aberta com o mesmo número
      if (error.code === '23505') { // Código de violação de unicidade
        return NextResponse.json({ error: `A comanda de número ${numero} já está aberta.` }, { status: 409 });
      }
      throw error;
    }

    return NextResponse.json(data, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}