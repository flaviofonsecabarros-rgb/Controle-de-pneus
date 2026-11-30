# Trocar senha de usuário pela tela de Usuários

O botão **Trocar senha** (aba Usuários, só para administradores) chama a função `admin-set-password`.
Ela precisa ser publicada **uma vez** no seu projeto do Supabase. Não precisa instalar nada no computador.

## Passo a passo (pelo painel do Supabase)

1. Abra o projeto no painel do Supabase e vá em **Edge Functions**.
2. Clique em **Deploy a new function** (ou **Create a new function**) e escolha **Via Editor**.
3. Nome da função: `admin-set-password` (exatamente assim).
4. Apague o código de exemplo, cole todo o conteúdo do arquivo `functions/admin-set-password/index.ts` e clique em **Deploy**.
5. Deixe a opção **Verify JWT** ligada (padrão).

Pronto. A chave secreta (service role) já é entregue automaticamente à função pelo próprio Supabase;
**não cole essa chave em nenhum arquivo do sistema**.

## Como usar

Aba **Usuários** → linha da pessoa → **Trocar senha** → digite a nova senha duas vezes → **Salvar senha**.
A pessoa precisa já ter criado a conta (primeiro acesso). Avise a nova senha e peça para ela trocar no primeiro acesso
(tela de entrada → "Esqueci a minha senha").

## Segurança

- Só administrador ativo consegue usar (a função confere o login e o perfil no servidor).
- Só troca senha de e-mails que estão na lista de usuários autorizados.
- A senha não é gravada em lugar nenhum, só enviada ao Supabase.
