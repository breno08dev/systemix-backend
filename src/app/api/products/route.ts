// src/app/api/products/route.ts
import { NextResponse } from 'next/server';
import { supabase } from '../../lib/supabase';

// Função GET para listar todos os produtos
export async function GET() {
  try {
    const { data: products, error } = await supabase
      .from('produtos')
      .select('*')
      .order('nome');

    if (error) {
      throw error;
    }

    return NextResponse.json(products);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// Função POST para criar um novo produto
export async function POST(request: Request) {
    try {
      const produtoData = await request.json();
  
      const { data, error } = await supabase
        .from('produtos')
        .insert(produtoData)
        .select()
        .single();
  
      if (error) throw error;
  
      return NextResponse.json(data, { status: 201 });
    } catch (error: any) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
  }