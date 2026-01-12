import { pgTable, text, serial, integer, boolean, timestamp, numeric, decimal, date, pgEnum } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// === ENUMS ===
export const roleEnum = pgEnum("role", ["manager", "accountant", "admin", "ceo"]);
export const reportStatusEnum = pgEnum("report_status", ["draft", "submitted", "approved", "rejected"]);
export const paymentMethodEnum = pgEnum("payment_method", ["cash", "pos", "transfer", "credit", "other"]);
export const productTypeEnum = pgEnum("product_type", ["pms", "ago", "dpk", "lpg", "lubricants"]);

// === TABLES ===

export const stations = pgTable("stations", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  location: text("location").notNull(),
  managerId: integer("manager_id"), // Can be linked later
  createdAt: timestamp("created_at").defaultNow(),
});

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  role: roleEnum("role").notNull().default("manager"),
  stationId: integer("station_id").references(() => stations.id), // Nullable for Head Office users (Admin/CEO/Accountant)
  name: text("name").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(), // e.g., PMS, AGO
  type: productTypeEnum("type").notNull(),
  currentPrice: decimal("current_price", { precision: 10, scale: 2 }).notNull().default("0"),
  stationId: integer("station_id").references(() => stations.id), // Products might have station-specific pricing/tracking
  createdAt: timestamp("created_at").defaultNow(),
});

export const dailyReports = pgTable("daily_reports", {
  id: serial("id").primaryKey(),
  stationId: integer("station_id").notNull().references(() => stations.id),
  date: date("date").notNull(),
  status: reportStatusEnum("status").notNull().default("draft"),
  submittedBy: integer("submitted_by").references(() => users.id),
  approvedBy: integer("approved_by").references(() => users.id),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const sales = pgTable("sales", {
  id: serial("id").primaryKey(),
  reportId: integer("report_id").notNull().references(() => dailyReports.id),
  productId: integer("product_id").notNull().references(() => products.id),
  quantitySold: decimal("quantity_sold", { precision: 10, scale: 2 }).notNull(),
  rate: decimal("rate", { precision: 10, scale: 2 }).notNull(),
  totalAmount: decimal("total_amount", { precision: 12, scale: 2 }).notNull(),
  paymentMethod: paymentMethodEnum("payment_method").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const expenses = pgTable("expenses", {
  id: serial("id").primaryKey(),
  reportId: integer("report_id").notNull().references(() => dailyReports.id),
  description: text("description").notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  category: text("category").notNull(), // e.g., "Operations", "Salary", "Maintenance"
  createdAt: timestamp("created_at").defaultNow(),
});

export const inventory = pgTable("inventory", {
  id: serial("id").primaryKey(),
  reportId: integer("report_id").notNull().references(() => dailyReports.id),
  productId: integer("product_id").notNull().references(() => products.id),
  openingStock: decimal("opening_stock", { precision: 10, scale: 2 }).notNull(),
  addedStock: decimal("added_stock", { precision: 10, scale: 2 }).notNull().default("0"),
  closingStock: decimal("closing_stock", { precision: 10, scale: 2 }).notNull(),
  soldStock: decimal("sold_stock", { precision: 10, scale: 2 }).notNull(), // Calculated or meter reading
  discrepancy: decimal("discrepancy", { precision: 10, scale: 2 }).notNull().default("0"),
  createdAt: timestamp("created_at").defaultNow(),
});

// === RELATIONS ===
export const stationsRelations = relations(stations, ({ many }) => ({
  users: many(users),
  products: many(products),
  dailyReports: many(dailyReports),
}));

export const usersRelations = relations(users, ({ one }) => ({
  station: one(stations, {
    fields: [users.stationId],
    references: [stations.id],
  }),
}));

export const dailyReportsRelations = relations(dailyReports, ({ one, many }) => ({
  station: one(stations, {
    fields: [dailyReports.stationId],
    references: [stations.id],
  }),
  submittedByUser: one(users, {
    fields: [dailyReports.submittedBy],
    references: [users.id],
  }),
  sales: many(sales),
  expenses: many(expenses),
  inventory: many(inventory),
}));

export const salesRelations = relations(sales, ({ one }) => ({
  report: one(dailyReports, {
    fields: [sales.reportId],
    references: [dailyReports.id],
  }),
  product: one(products, {
    fields: [sales.productId],
    references: [products.id],
  }),
}));

export const inventoryRelations = relations(inventory, ({ one }) => ({
  report: one(dailyReports, {
    fields: [inventory.reportId],
    references: [dailyReports.id],
  }),
  product: one(products, {
    fields: [inventory.productId],
    references: [products.id],
  }),
}));

// === INSERTS ===
export const insertStationSchema = createInsertSchema(stations).omit({ id: true, createdAt: true });
export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true });
export const insertProductSchema = createInsertSchema(products).omit({ id: true, createdAt: true });
export const insertDailyReportSchema = createInsertSchema(dailyReports).omit({ id: true, createdAt: true, updatedAt: true, submittedBy: true, approvedBy: true });
export const insertSaleSchema = createInsertSchema(sales).omit({ id: true, createdAt: true });
export const insertExpenseSchema = createInsertSchema(expenses).omit({ id: true, createdAt: true });
export const insertInventorySchema = createInsertSchema(inventory).omit({ id: true, createdAt: true });

// === TYPES ===
export type Station = typeof stations.$inferSelect;
export type User = typeof users.$inferSelect;
export type Product = typeof products.$inferSelect;
export type DailyReport = typeof dailyReports.$inferSelect;
export type Sale = typeof sales.$inferSelect;
export type Expense = typeof expenses.$inferSelect;
export type Inventory = typeof inventory.$inferSelect;

export type InsertStation = z.infer<typeof insertStationSchema>;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertProduct = z.infer<typeof insertProductSchema>;
export type InsertDailyReport = z.infer<typeof insertDailyReportSchema>;
export type InsertSale = z.infer<typeof insertSaleSchema>;
export type InsertExpense = z.infer<typeof insertExpenseSchema>;
export type InsertInventory = z.infer<typeof insertInventorySchema>;

// Complex Types for API
export type DailyReportWithDetails = DailyReport & {
  sales: Sale[];
  expenses: Expense[];
  inventory: Inventory[];
  station: Station;
  submittedByUser?: User;
};

export type DashboardStats = {
  totalSales: number;
  totalExpenses: number;
  netProfit: number;
  stationCount: number;
  recentAlerts: { id: number; message: string; type: 'warning' | 'info' | 'error' }[];
};
