import { pgTable, varchar, date, boolean, numeric, timestamp, index } from 'drizzle-orm/pg-core';

export const employee = pgTable(
  'employee',
  {
    ID: varchar('ID', { length: 11 }).primaryKey(),
    Name: varchar('Name', { length: 30 }).notNull(),
    Birthdate: date('Birthdate').notNull(),
    Sex: boolean('Sex').notNull(),
    Address: varchar('Address', { length: 200 }),
    Salary: numeric('Salary', { precision: 12, scale: 4 }).notNull(),
    NIK: varchar('NIK', { length: 10 }).notNull().unique(),
    EntryDate: timestamp('EntryDate'),
    UpdateDate: timestamp('UpdateDate'),
  },
  (t) => [
    index('idx_employee_name').on(t.Name),
    index('idx_employee_birthdate').on(t.Birthdate),
    index('idx_employee_sex').on(t.Sex),
    index('idx_employee_salary').on(t.Salary),
  ],
);

export type Employee = typeof employee.$inferSelect;
export type NewEmployee = typeof employee.$inferInsert;
