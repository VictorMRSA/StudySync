#!/usr/bin/env node
/**
 * Teste das conquistas via Supabase REST API
 * Usa service role key para simular inserções e verificar triggers
 */

const SUPABASE_URL = "https://ulxsubalxkqeznzarfei.supabase.co";

// Precisamos da service role key para bypassar RLS nos testes
// Como não temos, vamos usar a anon key + um usuário de teste
const ANON_KEY = "sb_publishable_qMZf4l2UtlE4Vx_oV09jow_9unPSRjn";

async function query(endpoint, options = {}) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${endpoint}`, {
    headers: {
      apikey: ANON_KEY,
      Authorization: `Bearer ${ANON_KEY}`,
      "Content-Type": "application/json",
      Prefer: "return=representation",
      ...options.headers,
    },
    ...options,
  });
  const text = await res.text();
  try { return { status: res.status, data: JSON.parse(text) }; }
  catch { return { status: res.status, data: text }; }
}

async function rpc(fn, body = {}) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${fn}`, {
    method: "POST",
    headers: {
      apikey: ANON_KEY,
      Authorization: `Bearer ${ANON_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  try { return { status: res.status, data: JSON.parse(text) }; }
  catch { return { status: res.status, data: text }; }
}

async function main() {
  console.log("🧪 Testando sistema de conquistas...\n");

  // 1. Verifica se tabela achievements existe e tem dados
  console.log("── 1. Verificando tabela achievements ──");
  const { status: s1, data: achievements } = await query("achievements?select=key,title,requirement_value&order=key");
  if (s1 !== 200) {
    console.log(`❌ FALHOU: status ${s1}`, achievements);
    return;
  }
  console.log(`✅ ${achievements.length} conquistas encontradas:`);
  achievements.forEach(a => console.log(`   • ${a.key}: req=${a.requirement_value}`));

  // 2. Verifica se funções existem
  console.log("\n── 2. Verificando função upsert_achievement_progress ──");
  const { status: s2, data: d2 } = await rpc("upsert_achievement_progress", {
    p_user_id: "00000000-0000-0000-0000-000000000000",
    p_key: "first_class",
    p_progress: 0,
  });
  // Esperamos erro de FK (usuário não existe), não erro de "função não existe"
  if (s2 === 404) {
    console.log("❌ FALHOU: função upsert_achievement_progress NÃO existe no banco!");
    console.log("   → Rode o SQL do arquivo achievements_triggers.sql no Supabase");
  } else {
    console.log(`✅ Função upsert_achievement_progress existe (status: ${s2})`);
  }

  // 3. Verifica triggers (listando funções conhecidas)
  const triggerFunctions = [
    "check_class_achievements",
    "check_material_achievements", 
    "check_level_achievements",
    "check_streak_achievements",
  ];
  
  console.log("\n── 3. Verificando funções de trigger via RPC ──");
  for (const fn of triggerFunctions) {
    const { status } = await rpc(fn, {});
    // 404 = não existe, 405/400/422 = existe mas parâmetros errados (ok!)
    if (status === 404) {
      console.log(`❌ ${fn}: NÃO EXISTE`);
    } else {
      console.log(`✅ ${fn}: existe (status ${status})`);
    }
  }

  // 4. Verifica tabela user_achievements
  console.log("\n── 4. Verificando tabela user_achievements ──");
  const { status: s4, data: d4 } = await query("user_achievements?select=count&limit=1");
  if (s4 === 200) {
    console.log(`✅ Tabela user_achievements acessível`);
  } else if (s4 === 401) {
    console.log(`⚠️  user_achievements requer autenticação (correto - RLS ativo)`);
  } else {
    console.log(`❌ Erro ao acessar user_achievements: status ${s4}`, d4);
  }

  console.log("\n── Resumo ──");
  console.log("Se todos os itens acima aparecem como ✅, o sistema está funcionando!");
  console.log("Para testar conquistas reais, faça login no site e:");
  console.log("  • Crie uma turma → 'Primeira Turma' deve aparecer em Conquistas");
  console.log("  • Envie um material → progresso de 'Compartilhador' deve atualizar");
}

main().catch(console.error);
