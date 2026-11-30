// Função do Supabase: o administrador define uma nova senha para outro usuário.
// A chave secreta (service role) fica só aqui no servidor do Supabase; nunca vai para o navegador.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Método não permitido." }, 405);
  try {
    const url = Deno.env.get("SUPABASE_URL")!;
    const anon = Deno.env.get("SUPABASE_ANON_KEY")!;
    const srv = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    // 1) Quem está chamando? (usa o login da pessoa)
    const caller = createClient(url, anon, { global: { headers: { Authorization: req.headers.get("Authorization") || "" } } });
    const { data: u, error: ue } = await caller.auth.getUser();
    if (ue || !u?.user?.email) return json({ error: "Sessão inválida. Entre de novo." }, 401);

    // 2) Só administrador ativo pode trocar senhas
    const admin = createClient(url, srv, { auth: { persistSession: false } });
    const me = u.user.email.toLowerCase();
    const { data: ad } = await admin.from("usuarios_autorizados").select("perfil,ativo").eq("email", me).maybeSingle();
    if (!ad || ad.perfil !== "administrador" || !ad.ativo) {
      return json({ error: "Somente administradores ativos podem trocar senhas." }, 403);
    }

    // 3) Valida os dados
    const body = await req.json().catch(() => ({}));
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    if (!email) return json({ error: "Informe o e-mail." }, 400);
    if (password.length < 8 || password.length > 72) return json({ error: "A senha precisa ter entre 8 e 72 caracteres." }, 400);

    const { data: alvo } = await admin.from("usuarios_autorizados").select("email").eq("email", email).maybeSingle();
    if (!alvo) return json({ error: "Usuário não autorizado neste sistema." }, 404);

    // 4) Acha a conta de login e troca a senha
    let found: { id: string } | null = null;
    for (let page = 1; page <= 20 && !found; page++) {
      const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 1000 });
      if (error) throw error;
      found = data.users.find((x) => (x.email || "").toLowerCase() === email) || null;
      if (data.users.length < 1000) break;
    }
    if (!found) {
      return json({ error: 'Este usuário ainda não criou a conta. Peça para ele clicar em "Primeiro acesso? Criar conta".' }, 404);
    }
    const { error: e2 } = await admin.auth.admin.updateUserById(found.id, { password });
    if (e2) return json({ error: e2.message }, 400);
    return json({ ok: true });
  } catch (e) {
    return json({ error: String((e as Error).message || e) }, 500);
  }
});
