// src/app/api/relatorios/route.ts
import { NextResponse } from 'next/server';
import { supabase } from '../../lib/supabase';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const dataInicio = searchParams.get('dataInicio');
    const dataFim = searchParams.get('dataFim');

    if (!dataInicio || !dataFim) {
      return NextResponse.json({ error: 'As datas de início e fim são obrigatórias' }, { status: 400 });
    }

    // Consultas para o relatório
    const { data: pagamentos, error: pagamentosError } = await supabase
      .from('pagamentos')
      .select('valor, metodo')
      .gte('data', dataInicio)
      .lte('data', dataFim);
    if (pagamentosError) throw pagamentosError;

    const { count: totalComandas, error: comandasError } = await supabase.from('comandas').select('*', { count: 'exact', head: true }).eq('status', 'fechada').gte('fechado_em', dataInicio).lte('fechado_em', dataFim);
    if (comandasError) throw comandasError;

    // Consulta de itens mais eficiente (usando a mesma lógica do seu front-end)
    const { data: itens, error: itensError } = await supabase
      .from('itens_comanda')
      .select(`quantidade, produto:produtos(nome), comanda:comandas!inner(fechado_em)`)
      .gte('comanda.fechado_em', dataInicio)
      .lte('comanda.fechado_em', dataFim);
    if (itensError) throw itensError;

    // Cálculos
    const totalVendas = pagamentos?.reduce((sum, p) => sum + p.valor, 0) || 0;
    const ticketMedio = totalComandas && totalComandas > 0 ? totalVendas / totalComandas : 0;
    
    const itemCount: Record<string, number> = {};
    itens?.forEach(item => {
      // ===== A CORREÇÃO ESTÁ AQUI =====
      // Verificamos se 'item.produto' é um array. Se for, pegamos o primeiro elemento.
      const produto = Array.isArray(item.produto) ? item.produto[0] : item.produto;
      const nome = produto?.nome || 'Desconhecido';
      // ===============================
      
      itemCount[nome] = (itemCount[nome] || 0) + item.quantidade;
    });
    const itemMaisVendido = Object.entries(itemCount).sort(([, a], [, b]) => b - a)[0]?.[0] || 'Nenhum';
    
    const pagamentosPorMetodo = (pagamentos || []).reduce((acc, pag) => {
        const metodo = pag.metodo.charAt(0).toUpperCase() + pag.metodo.slice(1);
        acc[metodo] = (acc[metodo] || 0) + pag.valor;
        return acc;
    }, {} as Record<string, number>);

    const relatorio = {
      total_vendas: totalVendas,
      total_comandas: totalComandas || 0,
      item_mais_vendido: itemMaisVendido,
      ticket_medio: ticketMedio,
      pagamentos_por_metodo: Object.entries(pagamentosPorMetodo).map(([metodo, total]) => ({ metodo, total })),
    };

    return NextResponse.json(relatorio);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}