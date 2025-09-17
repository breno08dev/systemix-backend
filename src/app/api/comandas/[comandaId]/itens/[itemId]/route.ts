// src/app/api/comandas/[comandaId]/itens/[itemId]/route.ts
import { NextResponse } from 'next/server';
import { supabase } from '../../../../../lib/supabase'; // Ajuste o caminho

interface Params {
  itemId: string;
}

// Função PATCH para atualizar a quantidade de um item
export async function PATCH(request: Request, context: { params: Params }) {
  try {
    const { itemId } = context.params;
    const { quantidade } = await request.json();

    if (!quantidade || quantidade < 1) {
      return NextResponse.json({ error: 'Quantidade inválida. Deve ser 1 ou mais.' }, { status: 400 });
    }

    const { data, error } = await supabase
      .from('itens_comanda')
      .update({ quantidade })
      .eq('id', itemId)
      .select('*, produto:produtos(*)')
      .single();

    if (error) throw error;

    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// Função DELETE para remover um item da comanda
export async function DELETE(request: Request, context: { params: Params }) {
  try {
    const { itemId } = context.params;

    const { error } = await supabase
      .from('itens_comanda')
      .delete()
      .eq('id', itemId);

    if (error) throw error;

    // Retorna uma resposta de sucesso sem conteúdo
    return new NextResponse(null, { status: 204 }); 
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}