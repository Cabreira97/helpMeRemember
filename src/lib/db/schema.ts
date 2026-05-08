import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core'
import { sql, relations } from 'drizzle-orm'

export const users = sqliteTable('users', {
  id: text('id').primaryKey(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  name: text('name').notNull(),
  timezone: text('timezone').default('America/Sao_Paulo').notNull(),
  dailySummaryTime: text('daily_summary_time').default('09:00').notNull(),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`).notNull(),
})

export const tasks = sqliteTable('tasks', {
  id: integer('id', { mode: 'number' }).primaryKey({ autoIncrement: true }),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  title: text('title').notNull(),
  description: text('description'),
  priority: text('priority', { enum: ['urgente', 'alta', 'media', 'baixa'] }).default('media').notNull(),
  status: text('status', {
    enum: ['pendente', 'em_andamento', 'aguardando', 'concluida', 'cancelada'],
  }).default('pendente').notNull(),
  project: text('project'),
  tags: text('tags').default('[]').notNull(),
  estimatedMinutes: integer('estimated_minutes'),
  githubLink: text('github_link'),
  snoozeCount: integer('snooze_count').default(0).notNull(),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`).notNull(),
  updatedAt: text('updated_at').default(sql`CURRENT_TIMESTAMP`).notNull(),
  completedAt: text('completed_at'),
})

export const reminders = sqliteTable('reminders', {
  id: integer('id', { mode: 'number' }).primaryKey({ autoIncrement: true }),
  taskId: integer('task_id').notNull().references(() => tasks.id, { onDelete: 'cascade' }),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  remindAt: text('remind_at').notNull(),
  fired: integer('fired', { mode: 'boolean' }).default(false).notNull(),
})

export const notifications = sqliteTable('notifications', {
  id: integer('id', { mode: 'number' }).primaryKey({ autoIncrement: true }),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  taskId: integer('task_id').references(() => tasks.id, { onDelete: 'set null' }),
  type: text('type').notNull(),
  message: text('message').notNull(),
  read: integer('read', { mode: 'boolean' }).default(false).notNull(),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`).notNull(),
})

export const taskNotes = sqliteTable('task_notes', {
  id: integer('id', { mode: 'number' }).primaryKey({ autoIncrement: true }),
  taskId: integer('task_id').notNull().references(() => tasks.id, { onDelete: 'cascade' }),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  content: text('content').notNull(),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`).notNull(),
})

export const taskSubtasks = sqliteTable('task_subtasks', {
  id: integer('id', { mode: 'number' }).primaryKey({ autoIncrement: true }),
  taskId: integer('task_id').notNull().references(() => tasks.id, { onDelete: 'cascade' }),
  title: text('title').notNull(),
  done: integer('done', { mode: 'boolean' }).default(false).notNull(),
  position: integer('position').default(0).notNull(),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`).notNull(),
})

export const taskDependencies = sqliteTable('task_dependencies', {
  id: integer('id', { mode: 'number' }).primaryKey({ autoIncrement: true }),
  taskId: integer('task_id').notNull().references(() => tasks.id, { onDelete: 'cascade' }),
  dependsOnId: integer('depends_on_id').notNull().references(() => tasks.id, { onDelete: 'cascade' }),
})

export const pomodoroSessions = sqliteTable('pomodoro_sessions', {
  id: integer('id', { mode: 'number' }).primaryKey({ autoIncrement: true }),
  taskId: integer('task_id').references(() => tasks.id, { onDelete: 'set null' }),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  durationMinutes: integer('duration_minutes').default(25).notNull(),
  startedAt: text('started_at').notNull(),
  endedAt: text('ended_at'),
  completed: integer('completed', { mode: 'boolean' }).default(false).notNull(),
})

export const recurrences = sqliteTable('recurrences', {
  id: integer('id', { mode: 'number' }).primaryKey({ autoIncrement: true }),
  taskId: integer('task_id').notNull().references(() => tasks.id, { onDelete: 'cascade' }),
  type: text('type', { enum: ['daily', 'weekly', 'monthly'] }).notNull(),
  dayOfWeek: integer('day_of_week'),
  time: text('time'),
})

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  tasks: many(tasks),
  reminders: many(reminders),
  notifications: many(notifications),
  pomodoroSessions: many(pomodoroSessions),
}))

export const tasksRelations = relations(tasks, ({ one, many }) => ({
  user: one(users, { fields: [tasks.userId], references: [users.id] }),
  reminders: many(reminders),
  notes: many(taskNotes),
  subtasks: many(taskSubtasks),
  dependencies: many(taskDependencies, { relationName: 'task_deps' }),
  blockedBy: many(taskDependencies, { relationName: 'depends_on' }),
  pomodoroSessions: many(pomodoroSessions),
  recurrence: many(recurrences),
  notifications: many(notifications),
}))

export const remindersRelations = relations(reminders, ({ one }) => ({
  task: one(tasks, { fields: [reminders.taskId], references: [tasks.id] }),
  user: one(users, { fields: [reminders.userId], references: [users.id] }),
}))

export const taskNotesRelations = relations(taskNotes, ({ one }) => ({
  task: one(tasks, { fields: [taskNotes.taskId], references: [tasks.id] }),
  user: one(users, { fields: [taskNotes.userId], references: [users.id] }),
}))

export const taskSubtasksRelations = relations(taskSubtasks, ({ one }) => ({
  task: one(tasks, { fields: [taskSubtasks.taskId], references: [tasks.id] }),
}))

export const taskDependenciesRelations = relations(taskDependencies, ({ one }) => ({
  task: one(tasks, { fields: [taskDependencies.taskId], references: [tasks.id], relationName: 'task_deps' }),
  dependsOn: one(tasks, { fields: [taskDependencies.dependsOnId], references: [tasks.id], relationName: 'depends_on' }),
}))

export const pomodoroSessionsRelations = relations(pomodoroSessions, ({ one }) => ({
  task: one(tasks, { fields: [pomodoroSessions.taskId], references: [tasks.id] }),
  user: one(users, { fields: [pomodoroSessions.userId], references: [users.id] }),
}))

export type User = typeof users.$inferSelect
export type NewUser = typeof users.$inferInsert
export type Task = typeof tasks.$inferSelect
export type NewTask = typeof tasks.$inferInsert
export type Reminder = typeof reminders.$inferSelect
export type Notification = typeof notifications.$inferSelect
export type TaskNote = typeof taskNotes.$inferSelect
export type TaskSubtask = typeof taskSubtasks.$inferSelect
export type PomodoroSession = typeof pomodoroSessions.$inferSelect
