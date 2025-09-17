import { createClient } from '@supabase/supabase-js';

// As duas linhas abaixo são cruciais. Elas leem os valores do arquivo .env.local
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;

// Adicione este console.log para depuração
console.log('URL do Supabase lida pelo backend:', supabaseUrl);

// O '!' no final das variáveis garante ao TypeScript que elas não serão nulas.
export const supabase = createClient(supabaseUrl!, supabaseKey!);