// src/app/api/products/[productId]/route.ts
import { NextResponse } from 'next/server';
import { supabase } from '../../../lib/supabase';

interface Params {
  productId: string;
}

// Função PATCH para atualizar um produto
export async function PATCH(request: Request, context: { params: Params }) {
  try {
    const { productId } = context.params;
    const productData = await request.json();

    const { data, error } = await supabase
      .from('produtos')
      .update(productData)
      .eq('id', productId)
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// Função DELETE para remover um produto
export async function DELETE(request: Request, context: { params: Params }) {
  try {
    const { productId } = context.params;

    // Antes de deletar, verifica se o produto está em uso
    const { count } = await supabase
      .from('itens_comanda')
      .select('*', { count: 'exact', head: true })
      .eq('id_produto', productId);

    if (count !== null && count > 0) {
      return NextResponse.json(
        { error: 'Produto não pode ser excluído pois já faz parte de comandas. Use a opção "Inativar".' },
        { status: 409 } // 409 Conflict
      );
    }

    const { error } = await supabase
      .from('produtos')
      .delete()
      .eq('id', productId);

    if (error) throw error;

    return new NextResponse(null, { status: 204 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}