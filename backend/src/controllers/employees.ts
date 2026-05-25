import { db } from '../db/index.js';
import { employee } from '../db/schema.js';
import { eq, ilike, or, like, asc, desc, max, count } from 'drizzle-orm';
import type { Request, Response } from 'express';

/* Generate next auto ID: YYYYMMnnnnn */
async function generateId(): Promise<string> {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const prefix = `${year}${month}`;

  const result = await db
    .select({ maxId: max(employee.ID) })
    .from(employee)
    .where(like(employee.ID, `${prefix}%`));

  const maxId = result[0]?.maxId;
  const seq = maxId ? parseInt(maxId.slice(6)) + 1 : 1;
  return `${prefix}${String(seq).padStart(5, '0')}`;
}

export async function listEmployees(req: Request, res: Response) {
  try {
    const {
      search = '',
      sortBy = 'Name',
      sortDir = 'asc',
      page = '1',
      limit = '10',
    } = req.query as Record<string, string>;

    const sortColumns = {
      Name: employee.Name,
      Birthdate: employee.Birthdate,
      Sex: employee.Sex,
      Salary: employee.Salary,
    };
    type SortKey = keyof typeof sortColumns;
    const sortCol = sortColumns[sortBy as SortKey] ?? employee.Name;
    const orderExpr = sortDir.toLowerCase() === 'desc' ? desc(sortCol) : asc(sortCol);

    const pageLimit = parseInt(limit);
    const offset = (parseInt(page) - 1) * pageLimit;
    const searchParam = `%${search}%`;
    const whereClause = or(ilike(employee.Name, searchParam), ilike(employee.NIK, searchParam));

    const [{ total }] = await db.select({ total: count() }).from(employee).where(whereClause);

    const rows = await db
      .select()
      .from(employee)
      .where(whereClause)
      .orderBy(orderExpr)
      .limit(pageLimit)
      .offset(offset);

    res.json({ data: rows, total, page: parseInt(page), limit: pageLimit });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function getEmployee(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const rows = await db.select().from(employee).where(eq(employee.ID, id));
    if (!rows.length) return res.status(404).json({ error: 'Not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function createEmployee(req: Request, res: Response) {
  try {
    const { Name, Birthdate, Sex, Address, Salary, NIK } = req.body;

    if (!Name || Name.length > 30) return res.status(400).json({ error: 'Name required and max 30 chars' });
    if (Address && Address.length > 200) return res.status(400).json({ error: 'Address max 200 chars' });
    if (!NIK || NIK.length > 10) return res.status(400).json({ error: 'NIK required and max 10 chars' });

    // Age >= 15
    const bdate = new Date(Birthdate);
    const ageDiff = Date.now() - bdate.getTime();
    const ageDate = new Date(ageDiff);
    const age = Math.abs(ageDate.getUTCFullYear() - 1970);
    if (age < 15) return res.status(400).json({ error: 'Employee must be at least 15 years old' });

    const id = await generateId();
    const now = new Date();

    await db.insert(employee).values({
      ID: id,
      Name,
      Birthdate,
      Sex,
      Address: Address ?? null,
      Salary,
      NIK,
      EntryDate: now,
    });

    res.status(201).json({ ID: id });
  } catch (err: unknown) {
    if (typeof err === 'object' && err !== null && 'code' in err && (err as { code: string }).code === '23505') {
      return res.status(409).json({ error: 'NIK must be unique' });
    }
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function updateEmployee(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const { Name, Birthdate, Sex, Address, Salary } = req.body;

    if (!Name || Name.length > 30) return res.status(400).json({ error: 'Name required and max 30 chars' });
    if (Address && Address.length > 200) return res.status(400).json({ error: 'Address max 200 chars' });

    // Age >= 15
    const bdate = new Date(Birthdate);
    const ageDiff = Date.now() - bdate.getTime();
    const ageDate = new Date(ageDiff);
    const age = Math.abs(ageDate.getUTCFullYear() - 1970);
    if (age < 15) return res.status(400).json({ error: 'Employee must be at least 15 years old' });

    const updated = await db
      .update(employee)
      .set({ Name, Birthdate, Sex, Address: Address ?? null, Salary, UpdateDate: new Date() })
      .where(eq(employee.ID, id))
      .returning({ ID: employee.ID });

    if (!updated.length) return res.status(404).json({ error: 'Not found' });
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function deleteEmployee(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const deleted = await db
      .delete(employee)
      .where(eq(employee.ID, id))
      .returning({ ID: employee.ID });
    if (!deleted.length) return res.status(404).json({ error: 'Not found' });
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
}
