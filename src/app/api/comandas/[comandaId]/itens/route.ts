// src/app/api/comandas/[comandaId]/itens/route.ts
import { NextResponse } from 'next/server';
import { supabase } from '../../../../lib/supabase'; // Ajuste o caminho para voltar 5 níveis

interface Params {
  comandaId: string;
}

// Função POST para adicionar um item a uma comanda específica
export async function POST(request: Request, context: { params: Params }) {
  try {
    const { comandaId } = context.params;
    const { id_produto, quantidade, valor_unit } = await request.json();

    // Validação
    if (!id_produto || !quantidade || valor_unit === undefined) {
      return NextResponse.json({ error: 'Dados do item incompletos' }, { status: 400 });
    }

    // Lógica para verificar se o item já existe e somar a quantidade
    const { data: itemExistente, error: findError } = await supabase
      .from('itens_comanda')
      .select('id, quantidade')
      .eq('id_comanda', comandaId)
      .eq('id_produto', id_produto)
      .single();

    if (findError && findError.code !== 'PGRST116') { // PGRST116 = not found, o que é ok
        throw findError;
    }

    if (itemExistente) {
      // Se o item já existe, atualiza a quantidade
      const novaQuantidade = itemExistente.quantidade + quantidade;
      const { data: itemAtualizado, error: updateError } = await supabase
        .from('itens_comanda')
        .update({ quantidade: novaQuantidade })
        .eq('id', itemExistente.id)
        .select('*, produto:produtos(*)')
        .single();
        
      if (updateError) throw updateError;
      return NextResponse.json(itemAtualizado);

    } else {
      // Se não existe, insere um novo item
      const { data: novoItem, error: insertError } = await supabase
        .from('itens_comanda')
        .insert({
          id_comanda: comandaId,
          id_produto,
          quantidade,
          valor_unit,
        })
        .select('*, produto:produtos(*)')
        .single();

      if (insertError) throw insertError;
      return NextResponse.json(novoItem, { status: 201 });
    }

  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
