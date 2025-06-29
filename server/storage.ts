import {
  users,
  companyUsers,
  invoices,
  expenses,
  type User,
  type UpsertUser,
  type CompanyUser,
  type InsertCompanyUser,
  type Invoice,
  type InsertInvoice,
  type Expense,
  type InsertExpense,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and } from "drizzle-orm";

export interface IStorage {
  // User operations - mandatory for Replit Auth
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Company user operations
  getCompanyUserByEmail(email: string): Promise<CompanyUser | undefined>;
  createCompanyUser(user: InsertCompanyUser): Promise<CompanyUser>;
  
  // Invoice operations
  getInvoices(userId: string, isCompanyUser: boolean): Promise<Invoice[]>;
  getInvoice(id: string): Promise<Invoice | undefined>;
  createInvoice(invoice: InsertInvoice): Promise<Invoice>;
  updateInvoice(id: string, invoice: Partial<InsertInvoice>): Promise<Invoice>;
  
  // Expense operations
  getExpenses(userId: string, isCompanyUser: boolean): Promise<Expense[]>;
  createExpense(expense: InsertExpense): Promise<Expense>;
  
  // Statistics
  getFinancialStats(userId: string, isCompanyUser: boolean): Promise<{
    totalRevenue: string;
    activeInvoices: number;
    totalCustomers: number;
    monthlyExpenses: string;
  }>;
}

export class DatabaseStorage implements IStorage {
  // User operations - mandatory for Replit Auth
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Company user operations
  async getCompanyUserByEmail(email: string): Promise<CompanyUser | undefined> {
    const [user] = await db
      .select()
      .from(companyUsers)
      .where(eq(companyUsers.email, email));
    return user;
  }

  async createCompanyUser(userData: InsertCompanyUser): Promise<CompanyUser> {
    const [user] = await db
      .insert(companyUsers)
      .values(userData)
      .returning();
    return user;
  }

  // Invoice operations
  async getInvoices(userId: string, isCompanyUser: boolean): Promise<Invoice[]> {
    const condition = isCompanyUser
      ? eq(invoices.companyUserId, userId)
      : eq(invoices.replitUserId, userId);
    
    return await db
      .select()
      .from(invoices)
      .where(condition)
      .orderBy(desc(invoices.createdAt));
  }

  async getInvoice(id: string): Promise<Invoice | undefined> {
    const [invoice] = await db
      .select()
      .from(invoices)
      .where(eq(invoices.id, id));
    return invoice;
  }

  async createInvoice(invoiceData: InsertInvoice): Promise<Invoice> {
    const [invoice] = await db
      .insert(invoices)
      .values(invoiceData)
      .returning();
    return invoice;
  }

  async updateInvoice(id: string, invoiceData: Partial<InsertInvoice>): Promise<Invoice> {
    const [invoice] = await db
      .update(invoices)
      .set({ ...invoiceData, updatedAt: new Date() })
      .where(eq(invoices.id, id))
      .returning();
    return invoice;
  }

  // Expense operations
  async getExpenses(userId: string, isCompanyUser: boolean): Promise<Expense[]> {
    const condition = isCompanyUser
      ? eq(expenses.companyUserId, userId)
      : eq(expenses.replitUserId, userId);
    
    return await db
      .select()
      .from(expenses)
      .where(condition)
      .orderBy(desc(expenses.createdAt));
  }

  async createExpense(expenseData: InsertExpense): Promise<Expense> {
    const [expense] = await db
      .insert(expenses)
      .values(expenseData)
      .returning();
    return expense;
  }

  // Statistics
  async getFinancialStats(userId: string, isCompanyUser: boolean): Promise<{
    totalRevenue: string;
    activeInvoices: number;
    totalCustomers: number;
    monthlyExpenses: string;
  }> {
    const invoiceCondition = isCompanyUser
      ? eq(invoices.companyUserId, userId)
      : eq(invoices.replitUserId, userId);
    
    const expenseCondition = isCompanyUser
      ? eq(expenses.companyUserId, userId)
      : eq(expenses.replitUserId, userId);

    // Get all invoices for this user
    const userInvoices = await db
      .select()
      .from(invoices)
      .where(invoiceCondition);

    // Get all expenses for this user
    const userExpenses = await db
      .select()
      .from(expenses)
      .where(expenseCondition);

    // Calculate statistics
    const totalRevenue = userInvoices
      .filter(inv => inv.status === 'paid')
      .reduce((sum, inv) => sum + parseFloat(inv.totalAmount), 0);

    const activeInvoices = userInvoices.filter(inv => inv.status !== 'paid').length;

    const totalCustomers = new Set(userInvoices.map(inv => inv.clientEmail)).size;

    const now = new Date();
    const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthlyExpenses = userExpenses
      .filter(exp => exp.date >= thisMonth)
      .reduce((sum, exp) => sum + parseFloat(exp.amount), 0);

    return {
      totalRevenue: totalRevenue.toFixed(2),
      activeInvoices,
      totalCustomers,
      monthlyExpenses: monthlyExpenses.toFixed(2),
    };
  }
}

export const storage = new DatabaseStorage();
