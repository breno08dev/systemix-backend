// src/app/api/clientes/route.ts
import { NextResponse } from 'next/server';
import { supabase } from '../../lib/supabase';

// Função GET para listar todos os clientes
export async function GET() {
  try {
    const { data: clientes, error } = await supabase
      .from('clientes')
      .select('*')
      .order('nome');

    if (error) {
      throw error;
    }

    return NextResponse.json(clientes);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// Função POST para criar um novo cliente
export async function POST(request: Request) {
  try {
    const { nome, telefone } = await request.json();

    // Validação simples
    if (!nome) {
      return NextResponse.json({ error: 'O nome é obrigatório' }, { status: 400 });
    }

    const { data: novoCliente, error } = await supabase
      .from('clientes')
      .insert({ nome, telefone: telefone || null })
      .select()
      .single();

    if (error) {
      throw error;
    }

    return NextResponse.json(novoCliente, { status: 201 }); // 201 Created
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}