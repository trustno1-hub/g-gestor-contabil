# Login – Cadastro manual de utilizadores no Supabase (desenvolvimento)

Para o login funcionar, os utilizadores têm de existir no **Supabase Auth**. Em desenvolvimento, podes criá-los manualmente no painel.

## Passos no painel do Supabase

1. Abre o teu projeto em [supabase.com/dashboard](https://supabase.com/dashboard).
2. No menu lateral, vai a **Authentication** → **Users**.
3. Clica em **Add user** → **Create new user**.
4. Preenche para cada utilizador:

### Lukas Torre
- **Email:** (usa um email válido, por exemplo `lukas.torre@exemplo.com`)
- **Password:** `lt1606`
- Em **User Metadata** adiciona `{"full_name": "Lukas Torre"}` para exibir o nome.

### Diego Brandão
- **Email:** (usa um email válido, por exemplo `diego.brandao@exemplo.com`)
- **Password:** `db1606`
- Em **User Metadata** adiciona `{"full_name": "Diego Brandão"}`.

5. Confirma com **Create user**.

## Utilizar o login na app

- Aceder a **http://localhost:3000/login** (ou à URL do teu ambiente).
- Inserir o **email** e a **senha** definidos acima.
- Após sucesso, és redirecionado para o dashboard (`/`).

## Nota

O Supabase Auth identifica utilizadores por **email**. O nome (Lukas Torre / Diego Brandão) é apenas para referência; o que importa no formulário de login é o **email** que configuraste em cada user no painel.
