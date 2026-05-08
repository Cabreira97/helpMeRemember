# 🧠 Help Me Remember

> Gerenciador de tarefas e lembretes pessoais — sua segunda memória na web.

Uma aplicação web moderna para gerenciar tarefas, acompanhar progresso, manter o foco e nunca mais esquecer o que precisa ser feito.

---

## ✨ Funcionalidades

### Tarefas
- Criação com título, descrição, **prioridade** (🔴 Urgente / 🟠 Alta / 🟡 Média / 🟢 Baixa) e **status** (Pendente / Em Andamento / Aguardando / Concluída / Cancelada)
- Agrupamento por **projeto** e **tags** personalizadas
- Estimativa de tempo e link para PR/Issue do GitHub
- Ações rápidas de mudança de status direto na listagem

### Dashboard Diário
- Resumo do dia ao abrir o app: urgentes em destaque, tarefas em andamento, pendentes e lembretes do dia
- Cards de estatísticas em tempo real

### Kanban
- Quadro visual com 4 colunas: Pendente → Em Andamento → Aguardando → Concluída
- **Drag & drop** para mover tarefas entre colunas

### Lembretes
- Sugestões automáticas de intervalo baseadas na prioridade da tarefa
- Horário absoluto personalizado (`15/05 às 10h`)
- Sistema de notificações in-app com sino e contador de não lidas

### Subtarefas
- Checklist dentro de cada tarefa com barra de progresso visual

### Notas de Progresso
- Log cronológico de atualizações em cada tarefa — útil para tarefas longas com múltiplos bloqueios

### Pomodoro 🍅
- Timer de foco vinculado a uma tarefa
- Configuração de duração do foco, pausa curta e pausa longa
- Contador automático: a cada 4 pomodoros, pausa longa
- Histórico completo de sessões com tempo total de foco

### Dependências entre Tarefas
- Marque que uma tarefa depende da conclusão de outra
- Notificação automática quando a tarefa predecessora é concluída

### Cron Jobs (via API protegida)
| Endpoint | Schedule | Função |
|---|---|---|
| `POST /api/cron/daily-summary` | `0 9 * * *` | Notificação de resumo diário |
| `POST /api/cron/fire-reminders` | `* * * * *` | Dispara lembretes vencidos |
| `POST /api/cron/weekly-report` | `0 20 * * 0` | Relatório semanal de produtividade |

---

## 🛠️ Stack

| Camada | Tecnologia |
|---|---|
| Framework | [Next.js 16](https://nextjs.org/) (App Router + Turbopack) |
| Linguagem | TypeScript |
| UI | [Tailwind CSS v4](https://tailwindcss.com/) |
| Banco de dados | [Turso](https://turso.tech/) (SQLite na nuvem) |
| ORM | [Drizzle ORM](https://orm.drizzle.team/) |
| Auth | [NextAuth.js v4](https://next-auth.js.org/) (credentials) |
| Ícones | [Lucide React](https://lucide.dev/) |
| Validação | [Zod](https://zod.dev/) |
| Datas | [date-fns](https://date-fns.org/) |
| Deploy sugerido | [Fly.io](https://fly.io/) (gratuito permanente) |

---

## 🚀 Como Rodar

### Pré-requisitos
- Node.js 20+
- Conta no [Turso](https://turso.tech/) (free tier: 500MB, 1B reads/mês)

### 1. Instalar dependências
```bash
npm install
```

### 2. Configurar variáveis de ambiente
```bash
cp .env.example .env.local
```

Edite o `.env.local`:
```env
# Banco Turso
TURSO_URL=libsql://seu-banco.turso.io
TURSO_TOKEN=seu-token-turso

# NextAuth
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=sua-chave-secreta   # openssl rand -base64 32

# Protege os endpoints de cron
CRON_SECRET=sua-chave-cron
```

### 3. Criar o banco de dados
```bash
npm run db:generate   # gera as migrations
npm run db:migrate    # aplica no Turso
```

### 4. Rodar em desenvolvimento
```bash
npm run dev
```

Acesse: [http://localhost:3000](http://localhost:3000)

---

## 📁 Estrutura do Projeto

```
src/
├── app/
│   ├── (auth)/              # login e registro
│   ├── (dashboard)/         # área autenticada
│   │   ├── dashboard/       # resumo diário
│   │   ├── tasks/           # listagem, criação, detalhe
│   │   ├── kanban/          # quadro kanban
│   │   ├── pomodoro/        # timer pomodoro
│   │   └── settings/        # configurações do usuário
│   └── api/
│       ├── auth/            # nextauth handler
│       └── cron/            # jobs agendados
├── components/
│   ├── ui/                  # botão, input, badge, card...
│   ├── layout/              # sidebar, header
│   ├── tasks/               # cards, form, filtros, subtarefas...
│   ├── kanban/              # board com drag & drop
│   ├── pomodoro/            # timer interativo
│   ├── dashboard/           # resumo diário
│   └── notifications/       # sino de notificações
└── lib/
    ├── actions/             # server actions (tarefas, lembretes, notas...)
    ├── db/                  # schema drizzle + conexão turso
    ├── auth.ts              # configuração nextauth
    ├── utils.ts             # helpers (cn, formatDate, PRIORITY_CONFIG...)
    └── constants.ts         # sugestões de lembrete por prioridade
```

---

## 🗃️ Schema do Banco

```
users            → perfil + configurações (timezone, horário resumo)
tasks            → tarefas com prioridade, status, tags, projeto
reminders        → lembretes agendados por tarefa
notifications    → notificações in-app (lembretes, resumo, dependências)
task_notes       → notas de progresso cronológicas
task_subtasks    → checklist dentro de cada tarefa
task_dependencies→ dependências entre tarefas
pomodoro_sessions→ histórico de sessões pomodoro
recurrences      → (estrutura pronta) tarefas recorrentes
```

---

## 🗺️ Roadmap de Funcionalidades Futuras

### Fase 2 — Qualidade de Vida
- [ ] **Modo rápido (Quick Add):** adicionar tarefa com linguagem natural — `"revisar PR urgente daqui 1h"` — interpretando prioridade e lembrete automaticamente
- [ ] **Filtros avançados:** salvar filtros favoritos e criar views customizadas (ex: "Meu dia", "Sprint atual")
- [ ] **Arrastar para reordenar** dentro de colunas no Kanban
- [ ] **Histórico de status:** log completo de quando cada tarefa mudou de estado
- [ ] **Atalhos de teclado:** navegar entre páginas, criar tarefa (`N`), buscar (`/`), etc.

### Fase 3 — Produtividade Avançada
- [ ] **Tarefas recorrentes:** diária, semanal ou mensal com dia e horário configuráveis
- [ ] **Escalada automática de prioridade:** tarefa urgente parada por X horas gera alerta extra
- [ ] **Detecção de acúmulo passivo:** aviso semanal de tarefas "baixa prioridade" paradas há mais de 2 semanas
- [ ] **Sugestão de reagendamento inteligente:** ao adiar 3+ vezes, bot pergunta: *"Ainda faz sentido? Cancelar, reagendar ou aumentar prioridade?"*
- [ ] **Tempo estimado vs. real:** ao concluir mostra diferença e registra para calibrar estimativas futuras
- [ ] **Relatório de produtividade pessoal:** gráficos de conclusão por semana, por prioridade e por projeto
- [ ] **Modo Foco (Do Not Disturb):** silencia lembretes por período; ao terminar, entrega fila de notificações acumuladas

### Fase 4 — Colaboração
- [ ] **Times e espaços compartilhados:** múltiplos usuários num mesmo workspace
- [ ] **Delegação de tarefas:** transferir ou compartilhar tarefa com outro membro
- [ ] **Comentários com menções:** `@fulano` dentro de tarefas com notificação
- [ ] **Permissões por projeto:** admin, editor, visualizador

### Fase 5 — Integrações
- [ ] **GitHub Webhooks:** vincula tarefa a PR/Issue → ao fazer merge o app pergunta se pode marcar como concluída
- [ ] **Google Calendar / Outlook:** sincroniza tarefas com prazo como eventos
- [ ] **Slack / Discord:** receber notificações e criar tarefas via slash command
- [ ] **Zapier / n8n:** webhooks de entrada e saída para automações externas
- [ ] **API pública:** para integrar com qualquer outra ferramenta

### Fase 6 — Mobile & PWA
- [ ] **PWA (Progressive Web App):** instalar no celular, funcionar offline, receber push notifications nativas
- [ ] **Notificações push:** lembretes aparecem no celular mesmo com o app fechado
- [ ] **Interface otimizada para mobile:** gestos de swipe para mudar status, menu bottom navigation

### Fase 7 — IA
- [ ] **Sugestão inteligente de prioridade:** ao criar tarefa, IA analisa o título e sugere prioridade e estimativa de tempo
- [ ] **Resumo semanal gerado por IA:** análise de padrões de produtividade com insights personalizados
- [ ] **Detecção de tarefas duplicadas:** avisa quando você cria algo parecido com o que já existe
- [ ] **Divisão automática de tarefas grandes:** IA sugere subtarefas para tarefas com mais de X horas estimadas

---

## 📄 Licença

MIT — use, modifique e distribua à vontade.

---

*Construído com Next.js 16 + Turso. Projeto open source.*
