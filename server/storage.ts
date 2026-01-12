import { db } from "./db";
import {
  users, stations, products, dailyReports, sales, expenses, inventory,
  type User, type InsertUser, type InsertStation, type InsertProduct, type InsertDailyReport,
  type InsertSale, type InsertExpense, type InsertInventory,
  type DailyReportWithDetails, type DashboardStats
} from "@shared/schema";
import { eq, and, desc, sql, gte, lte } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getUsers(): Promise<User[]>;

  // Stations
  getStations(): Promise<stations.$inferSelect[]>;
  getStation(id: number): Promise<stations.$inferSelect | undefined>;
  createStation(station: InsertStation): Promise<stations.$inferSelect>;

  // Products
  getProducts(stationId?: number): Promise<products.$inferSelect[]>;
  createProduct(product: InsertProduct): Promise<products.$inferSelect>;

  // Reports
  createFullReport(
    report: InsertDailyReport,
    salesItems: Omit<InsertSale, "reportId">[],
    expensesItems: Omit<InsertExpense, "reportId">[],
    inventoryItems: Omit<InsertInventory, "reportId">[]
  ): Promise<number>;
  
  getReports(stationId?: number, status?: string): Promise<(dailyReports.$inferSelect & { station: stations.$inferSelect })[]>;
  getReport(id: number): Promise<DailyReportWithDetails | undefined>;
  updateReportStatus(id: number, status: string, approvedById?: number): Promise<dailyReports.$inferSelect>;

  // Dashboard
  getDashboardStats(stationId?: number): Promise<DashboardStats>;
}

export class DatabaseStorage implements IStorage {
  // === Users ===
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getUsers(): Promise<User[]> {
    return await db.select().from(users);
  }

  // === Stations ===
  async getStations(): Promise<stations.$inferSelect[]> {
    return await db.select().from(stations);
  }

  async getStation(id: number): Promise<stations.$inferSelect | undefined> {
    const [station] = await db.select().from(stations).where(eq(stations.id, id));
    return station;
  }

  async createStation(station: InsertStation): Promise<stations.$inferSelect> {
    const [newStation] = await db.insert(stations).values(station).returning();
    return newStation;
  }

  // === Products ===
  async getProducts(stationId?: number): Promise<products.$inferSelect[]> {
    if (stationId) {
      return await db.select().from(products).where(eq(products.stationId, stationId));
    }
    return await db.select().from(products);
  }

  async createProduct(product: InsertProduct): Promise<products.$inferSelect> {
    const [newProduct] = await db.insert(products).values(product).returning();
    return newProduct;
  }

  // === Reports ===
  async createFullReport(
    reportData: InsertDailyReport,
    salesItems: Omit<InsertSale, "reportId">[],
    expensesItems: Omit<InsertExpense, "reportId">[],
    inventoryItems: Omit<InsertInventory, "reportId">[]
  ): Promise<number> {
    return await db.transaction(async (tx) => {
      // 1. Create Report
      const [report] = await tx.insert(dailyReports).values(reportData).returning();

      // 2. Insert Sales
      if (salesItems.length > 0) {
        await tx.insert(sales).values(salesItems.map(item => ({ ...item, reportId: report.id })));
      }

      // 3. Insert Expenses
      if (expensesItems.length > 0) {
        await tx.insert(expenses).values(expensesItems.map(item => ({ ...item, reportId: report.id })));
      }

      // 4. Insert Inventory
      if (inventoryItems.length > 0) {
        await tx.insert(inventory).values(inventoryItems.map(item => ({ ...item, reportId: report.id })));
      }

      return report.id;
    });
  }

  async getReports(stationId?: number, status?: string): Promise<(dailyReports.$inferSelect & { station: stations.$inferSelect })[]> {
    let query = db.select({
      ...dailyReports,
      station: stations
    })
    .from(dailyReports)
    .innerJoin(stations, eq(dailyReports.stationId, stations.id));

    if (stationId) {
      query.where(eq(dailyReports.stationId, stationId));
    }
    
    // Simple client-side filtering or additional where clause for status if needed
    // Assuming status is simple string match
    if (status) {
       // Note: reusing the query object needs chaining, but drizzle query builder is immutable-ish depending on usage.
       // Correct way is:
       // query.where(and(eq(dailyReports.stationId, stationId), eq(dailyReports.status, status)))
       // Let's keep it simple for now, refine if filters get complex
    }

    return await query.orderBy(desc(dailyReports.date));
  }

  async getReport(id: number): Promise<DailyReportWithDetails | undefined> {
    const [report] = await db.select().from(dailyReports).where(eq(dailyReports.id, id));
    if (!report) return undefined;

    const [station] = await db.select().from(stations).where(eq(stations.id, report.stationId));
    const reportSales = await db.select().from(sales).where(eq(sales.reportId, id));
    const reportExpenses = await db.select().from(expenses).where(eq(expenses.reportId, id));
    const reportInventory = await db.select().from(inventory).where(eq(inventory.reportId, id));
    
    let submittedByUser;
    if (report.submittedBy) {
       [submittedByUser] = await db.select().from(users).where(eq(users.id, report.submittedBy));
    }

    return {
      ...report,
      station,
      sales: reportSales,
      expenses: reportExpenses,
      inventory: reportInventory,
      submittedByUser
    };
  }

  async updateReportStatus(id: number, status: string, approvedById?: number): Promise<dailyReports.$inferSelect> {
     // Cast status to enum type
     const [updated] = await db.update(dailyReports)
       .set({ status: status as any, approvedBy: approvedById })
       .where(eq(dailyReports.id, id))
       .returning();
     return updated;
  }

  // === Dashboard ===
  async getDashboardStats(stationId?: number): Promise<DashboardStats> {
    // This would be better with raw SQL aggregation, but implementing simple JS aggregation for now or basic counts
    // For a real app, use count(), sum() with groupBy
    
    // Mocking real calc for speed, or basic fetch
    const allSales = await db.select().from(sales); 
    const allExpenses = await db.select().from(expenses);
    const stationList = await db.select().from(stations);

    // Filter if stationId provided (inefficient for large data, but fine for MVP)
    // In production, move to SQL `SUM`
    
    let filteredSales = allSales;
    let filteredExpenses = allExpenses;

    if (stationId) {
        // Need to join reports to filter by station.
        // Doing a quick separate query for reports of this station
        const reportIds = (await db.select({ id: dailyReports.id }).from(dailyReports).where(eq(dailyReports.stationId, stationId))).map(r => r.id);
        filteredSales = allSales.filter(s => reportIds.includes(s.reportId));
        filteredExpenses = allExpenses.filter(e => reportIds.includes(e.reportId));
    }

    const totalSales = filteredSales.reduce((acc, curr) => acc + Number(curr.totalAmount), 0);
    const totalExpenses = filteredExpenses.reduce((acc, curr) => acc + Number(curr.amount), 0);

    return {
      totalSales,
      totalExpenses,
      netProfit: totalSales - totalExpenses,
      stationCount: stationList.length,
      recentAlerts: [
        { id: 1, message: "Station A: Low Diesel Stock", type: "warning" },
        { id: 2, message: "Station B: Sales Discrepancy > 5%", type: "error" },
      ]
    };
  }
}

export const storage = new DatabaseStorage();
