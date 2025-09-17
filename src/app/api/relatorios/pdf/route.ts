// src/app/api/relatorios/pdf/route.ts
import { NextResponse } from 'next/server';
import { supabase } from '../../../lib/supabase';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { RelatorioVendas } from '@/types'; // Assumindo que você copiará o types/index.ts

// Função auxiliar para buscar os dados detalhados para o PDF
const obterDadosDetalhadosParaPDF = async (dataInicio: string, dataFim: string) => {
  const { data, error } = await supabase
    .from('comandas')
    .select(`
      numero, fechado_em,
      cliente:clientes(nome),
      itens:itens_comanda(quantidade, valor_unit, produto:produtos(nome))
    `)
    .eq('status', 'fechada')
    .gte('fechado_em', dataInicio)
    .lte('fechado_em', dataFim)
    .order('fechado_em', { ascending: true });

  if (error) throw error;
  return data || [];
};

export async function POST(request: Request) {
  try {
    const { relatorio, dataInicio, dataFim } = (await request.json()) as { 
      relatorio: RelatorioVendas;
      dataInicio: string;
      dataFim: string;
    };

    if (!relatorio || !dataInicio || !dataFim) {
        return NextResponse.json({ error: 'Dados do relatório e período são obrigatórios.' }, { status: 400 });
    }

    const dadosDetalhados = await obterDadosDetalhadosParaPDF(dataInicio, dataFim);
    
    const doc = new jsPDF();
    
    const formatarData = (dataString: string) => {
      const [ano, mes, dia] = dataString.split('T')[0].split('-');
      return `${dia}/${mes}/${ano}`;
    };

    const dataInicioFormatada = formatarData(dataInicio);
    const dataFimFormatada = formatarData(dataFim);

    doc.setFontSize(18);
    doc.text('Relatório de Vendas', 14, 22);
    doc.setFontSize(11);
    doc.setTextColor(100);
    doc.text(`Período de ${dataInicioFormatada} a ${dataFimFormatada}`, 14, 29);

    autoTable(doc, {
      startY: 40,
      head: [['Resumo do Período']],
      body: [
        [`Total de Vendas: R$ ${relatorio.total_vendas.toFixed(2)}`],
        [`Total de Comandas: ${relatorio.total_comandas}`],
        [`Ticket Médio: R$ ${relatorio.ticket_medio.toFixed(2)}`],
        [`Item Mais Vendido: ${relatorio.item_mais_vendido}`],
      ],
      theme: 'grid'
    });

    const corpoTabela = dadosDetalhados.flatMap((comanda: any) => 
      (comanda.itens || []).map((item: any) => {
        const cliente = Array.isArray(comanda.cliente) ? comanda.cliente[0] : comanda.cliente;
        const produto = Array.isArray(item.produto) ? item.produto[0] : item.produto;
        return [
          comanda.numero,
          cliente?.nome || 'N/A',
          new Date(comanda.fechado_em!).toLocaleDateString('pt-BR'),
          produto?.nome || 'N/A',
          item.quantidade,
          `R$ ${item.valor_unit.toFixed(2)}`,
          `R$ ${(item.quantidade * item.valor_unit).toFixed(2)}`
        ];
      })
    );

    autoTable(doc, {
      startY: (doc as any).lastAutoTable.finalY + 10,
      head: [['Comanda', 'Cliente', 'Data', 'Item', 'Qtd', 'Vlr. Unit.', 'Total Item']],
      body: corpoTabela,
      theme: 'striped',
      headStyles: { fillColor: [34, 197, 94] },
    });

    // Gera o PDF como um buffer de dados
    const pdfOutput = doc.output('arraybuffer');
    
    return new NextResponse(pdfOutput, {
        status: 200,
        headers: {
            'Content-Type': 'application/pdf',
            'Content-Disposition': `attachment; filename="relatorio_vendas_${dataInicioFormatada}_a_${dataFimFormatada}.pdf"`,
        },
    });

  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}