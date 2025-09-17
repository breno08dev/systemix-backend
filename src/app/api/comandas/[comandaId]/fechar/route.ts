// src/app/api/comandas/[comandaId]/fechar/route.ts
import { NextResponse } from 'next/server';
import { supabase } from '../../../../lib/supabase'; // Ajuste o caminho

interface Params {
  comandaId: string;
}

// Função POST para fechar uma comanda e registrar o pagamento
export async function POST(request: Request, context: { params: Params }) {
  try {
    const { comandaId } = context.params;
    const { pagamentos } = await request.json(); // Espera um array de pagamentos

    // Validação
    if (!pagamentos || !Array.isArray(pagamentos) || pagamentos.length === 0) {
      return NextResponse.json({ error: 'É necessário fornecer os dados de pagamento.' }, { status: 400 });
    }

    // 1. Inserir os pagamentos
    const pagamentosParaInserir = pagamentos.map(p => ({
      ...p,
      id_comanda: comandaId,
    }));

    const { error: paymentError } = await supabase
      .from('pagamentos')
      .insert(pagamentosParaInserir);
      
    if (paymentError) throw paymentError;

    // 2. Atualizar o status da comanda
    const { data: comandaFechada, error: updateError } = await supabase
      .from('comandas')
      .update({
        status: 'fechada',
        fechado_em: new Date().toISOString()
      })
      .eq('id', comandaId)
      .select()
      .single();

    if (updateError) throw updateError;

    return NextResponse.json(comandaFechada);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}