# Checklist de funcionalidades – G Gestor Contábil

Verificação das funcionalidades implementadas no app.

---

## ✅ Cadastrar clientes

- **Onde:** Barra lateral → botão **+** ao lado de "Clientes".
- **O que faz:** Abre o modal com **Nome** e **Seletor de cor**.
- **Dados:** Guardados na tabela `clientes` (id, nome, cor).

---

## ✅ Incluir tarefas

- **Onde:** Dentro da página de um cliente (`/client/[id]`) → botão **Nova tarefa**.
- **Campos do formulário:**
  - **Cliente:** Fixo (cliente da página). Noutros contextos existe seleção a partir dos clientes cadastrados.
  - **Nome da tarefa (título):** Obrigatório.
  - **Descrição:** Opcional, máx. 500 caracteres (contador no formulário).
  - **Prioridade:** Crítica / Alta / Média / Baixa (campo “Prioridade”).
  - **Usuários atribuídos:** Opcional; multi-select com utilizadores da tabela `usuarios` (se existir).
  - **Prazo:** Data; depois mostrado como “Faltam X dias” ou “Atrasada há X dias”.
  - **Recorrência:**
    - Sem recorrência
    - Todo dia (ao concluir → próxima data = dia seguinte)
    - Toda semana (escolha dos dias: Seg–Sex); ao concluir → próxima ocorrência nesse(s) dia(s)
    - Todo dia X do mês (1–31); ao concluir → dia X do mês seguinte
    - Todos os anos em (dia + mês); ao concluir → mesma data no ano seguinte

- **Comportamento ao marcar como concluída:** Se houver recorrência, o prazo é atualizado para a próxima data da recorrência e a tarefa continua pendente; caso contrário, fica concluída.

---

## ✅ Barra lateral

- Lista de **clientes** com:
  - Nome em negrito (texto escuro).
  - **Badge (círculo)** com a cor do cliente.
  - **Vermelho:** número de tarefas atrasadas.
  - **Amarelo:** número de tarefas que vencem nos próximos 7 dias.
- Clique no cliente → navega para `/client/[id]`.

---

## ✅ Login e utilizadores

- **Tela de login:** `/login` (email + senha, Supabase Auth).
- **Utilizadores:** Criados no Supabase (Authentication → Users).
- **Exemplo para desenvolvimento:**

| Nome          | Senha  | Email (exemplo)              |
|---------------|--------|-------------------------------|
| Lukas Torre   | lt1606 | e.g. lukas.torre@exemplo.com  |
| Diego Brandão | db1606 | e.g. diego.brandao@exemplo.com |

Ver `docs/login-supabase.md` para passos no painel do Supabase.

---

## ✅ Seletor de cores do cliente

- **Cadastro/edição de cliente:** Modal tem campo **Cor** (input tipo color + valor hex).
- **Na página do cliente:** Ícone de engrenagem ao lado do nome abre o modal de edição (nome + cor).
- A cor do cliente aparece na barra lateral (círculo) e nos detalhes das tarefas (tag do cliente).

---

## ✅ Tarefas só dentro dos clientes

- Tarefas são criadas **apenas** na página do cliente (`/client/[id]`).
- A lista de tarefas dessa página é filtrada por `client_name = cliente atual`.
- Uma tarefa do cliente X **não** aparece no grupo de outro cliente.

---

## ✅ Duplicar tarefa

- **Como:** Clicar no **título** da tarefa (não no checkbox) → abre o modal de edição.
- **No rodapé do modal:** Botão **Duplicar Tarefa** (minimalista).
- **Comportamento:** Cria nova tarefa com os mesmos dados (exceto id e concluída); fica no mesmo cliente.

---

## ✅ Excluir tarefa

- **Como:** No mesmo modal (ao clicar no título) → botão **Excluir Tarefa**.
- **Confirmação:** Ao clicar uma vez, o botão muda para **Sim, excluir**; segundo clique confirma e exclui.

---

## Tabelas Supabase necessárias

- **clientes:** id (uuid), nome (text), cor (text).
- **tarefas:** id, title, client_name, due_date, urgency, completed, description (text, opcional), recurrence, configuracao_recorrencia, assigned_user_ids (uuid[], opcional), etc.
- **usuarios:** id (uuid), nome (text) – opcional; para “Usuários atribuídos”. Pode ser sincronizada com Supabase Auth.

Se a tabela `usuarios` não existir, o campo “Usuários atribuídos” não é mostrado (lista vazia).
