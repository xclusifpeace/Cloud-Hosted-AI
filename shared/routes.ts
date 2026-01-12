import { z } from "zod";
import { 
  insertUserSchema, 
  insertStationSchema, 
  insertProductSchema, 
  insertDailyReportSchema,
  insertSaleSchema,
  insertExpenseSchema,
  insertInventorySchema,
  users,
  stations,
  products,
  dailyReports,
  sales,
  expenses,
  inventory,
  type DailyReportWithDetails
} from "./schema";

export { type DailyReportWithDetails };

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
};

// Custom Input Schemas
export const createReportSchema = z.object({
  report: insertDailyReportSchema,
  sales: z.array(insertSaleSchema.omit({ reportId: true })),
  expenses: z.array(insertExpenseSchema.omit({ reportId: true })),
  inventory: z.array(insertInventorySchema.omit({ reportId: true })),
});

export const loginSchema = z.object({
  username: z.string(),
  password: z.string(),
});

export const api = {
  auth: {
    login: {
      method: "POST" as const,
      path: "/api/login",
      input: loginSchema,
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        401: errorSchemas.unauthorized,
      },
    },
    logout: {
      method: "POST" as const,
      path: "/api/logout",
      responses: {
        200: z.object({ message: z.string() }),
      },
    },
    me: {
      method: "GET" as const,
      path: "/api/user",
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        401: errorSchemas.unauthorized,
      },
    },
  },
  users: {
    list: {
      method: "GET" as const,
      path: "/api/users",
      responses: {
        200: z.array(z.custom<typeof users.$inferSelect>()),
      },
    },
    create: {
      method: "POST" as const,
      path: "/api/users",
      input: insertUserSchema,
      responses: {
        201: z.custom<typeof users.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },
  stations: {
    list: {
      method: "GET" as const,
      path: "/api/stations",
      responses: {
        200: z.array(z.custom<typeof stations.$inferSelect>()),
      },
    },
    get: {
      method: "GET" as const,
      path: "/api/stations/:id",
      responses: {
        200: z.custom<typeof stations.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: "POST" as const,
      path: "/api/stations",
      input: insertStationSchema,
      responses: {
        201: z.custom<typeof stations.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },
  products: {
    list: {
      method: "GET" as const,
      path: "/api/products",
      responses: {
        200: z.array(z.custom<typeof products.$inferSelect>()),
      },
    },
    create: {
      method: "POST" as const,
      path: "/api/products",
      input: insertProductSchema,
      responses: {
        201: z.custom<typeof products.$inferSelect>(),
      },
    },
  },
  reports: {
    list: {
      method: "GET" as const,
      path: "/api/reports",
      input: z.object({
        stationId: z.coerce.number().optional(),
        startDate: z.string().optional(),
        endDate: z.string().optional(),
        status: z.string().optional(),
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof dailyReports.$inferSelect & { station: typeof stations.$inferSelect }>()),
      },
    },
    get: {
      method: "GET" as const,
      path: "/api/reports/:id",
      responses: {
        200: z.any(), // Returns report with nested relations
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: "POST" as const,
      path: "/api/reports",
      input: createReportSchema,
      responses: {
        201: z.object({ id: z.number(), message: z.string() }),
        400: errorSchemas.validation,
      },
    },
    updateStatus: {
      method: "PATCH" as const,
      path: "/api/reports/:id/status",
      input: z.object({ status: z.enum(["draft", "submitted", "approved", "rejected"]) }),
      responses: {
        200: z.custom<typeof dailyReports.$inferSelect>(),
      },
    },
  },
  dashboard: {
    stats: {
      method: "GET" as const,
      path: "/api/dashboard/stats",
      input: z.object({ stationId: z.coerce.number().optional() }).optional(),
      responses: {
        200: z.object({
          totalSales: z.number(),
          totalExpenses: z.number(),
          netProfit: z.number(),
          stationCount: z.number(),
          recentAlerts: z.array(z.object({ id: z.number(), message: z.string(), type: z.enum(['warning', 'info', 'error']) })),
        }),
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
