// src/app/api/clientes/[clienteId]/route.ts
import { NextResponse } from 'next/server';
import { supabase } from '../../../lib/supabase';

interface Params {
  clienteId: string;
}

// Função PATCH para atualizar um cliente
export async function PATCH(request: Request, context: { params: Params }) {
  try {
    const { clienteId } = context.params;
    const clienteData = await request.json();

    const { data, error } = await supabase
      .from('clientes')
      .update(clienteData)
      .eq('id', clienteId)
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// Função DELETE para remover um cliente
export async function DELETE(request: Request, context: { params: Params }) {
  try {
    const { clienteId } = context.params;

    const { error } = await supabase
      .from('clientes')
      .delete()
      .eq('id', clienteId);

    // Erro de violação de chave estrangeira (cliente está em uma comanda)
    if (error && error.code === '23503') {
      return NextResponse.json(
        { error: 'Não é possível excluir este cliente, pois ele está associado a uma ou mais comandas.' },
        { status: 409 } // Conflict
      );
    }
    
    if (error) throw error;

    return new NextResponse(null, { status: 204 }); // Success, No Content
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}