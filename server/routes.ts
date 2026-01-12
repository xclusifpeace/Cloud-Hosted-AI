import type { Express } from "express";
import { createServer, type Server } from "http";
import { setupAuth } from "./auth";
import { storage } from "./storage";
import { api, errorSchemas } from "@shared/routes";
import { z } from "zod";
import passport from "passport";

// Seed function
async function seedDatabase() {
  const users = await storage.getUsers();
  if (users.length === 0) {
    const { hashPassword } = await import("./auth");
    const password = await hashPassword("password123");

    // 1. Create Stations
    const station1 = await storage.createStation({
      name: "Expanse Central - Lagos",
      location: "Victoria Island, Lagos",
    });
    const station2 = await storage.createStation({
      name: "Expanse Port Harcourt",
      location: "Trans-Amadi, Port Harcourt",
    });
    const station3 = await storage.createStation({
      name: "Expanse Abuja North",
      location: "Maitama, Abuja",
    });

    // 2. Create Users
    await storage.createUser({
      username: "ceo",
      password,
      role: "ceo",
      name: "Alhaji Aliko",
      stationId: null,
    });

    await storage.createUser({
      username: "admin",
      password,
      role: "admin",
      name: "Oluwaseun Admin",
      stationId: null,
    });

    await storage.createUser({
      username: "manager1",
      password,
      role: "manager",
      name: "Chidi Manager",
      stationId: station1.id,
    });
    
    await storage.createUser({
      username: "accountant",
      password,
      role: "accountant",
      name: "Mrs. Ngozi",
      stationId: null,
    });

    // 3. Create Products
    await storage.createProduct({ name: "PMS (Petrol)", type: "pms", currentPrice: "650", stationId: station1.id });
    await storage.createProduct({ name: "AGO (Diesel)", type: "ago", currentPrice: "1100", stationId: station1.id });
    await storage.createProduct({ name: "DPK (Kerosene)", type: "dpk", currentPrice: "950", stationId: station1.id });
    await storage.createProduct({ name: "PMS (Petrol)", type: "pms", currentPrice: "655", stationId: station2.id });
    await storage.createProduct({ name: "AGO (Diesel)", type: "ago", currentPrice: "1150", stationId: station2.id });

    console.log("Database seeded successfully!");
  }
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Setup Auth
  setupAuth(app);

  // Auth Routes
  app.post(api.auth.login.path, passport.authenticate("local"), (req, res) => {
    res.json(req.user);
  });

  app.post(api.auth.logout.path, (req, res, next) => {
    req.logout((err) => {
      if (err) return next(err);
      res.json({ message: "Logged out successfully" });
    });
  });

  app.get(api.auth.me.path, (req, res) => {
    if (req.isAuthenticated()) {
      res.json(req.user);
    } else {
      res.status(401).json({ message: "Not authenticated" });
    }
  });

  // === Users ===
  app.get(api.users.list.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const users = await storage.getUsers();
    res.json(users);
  });

  app.post(api.users.create.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401); 
    // Add RBAC check here (only admin/ceo)
    try {
      const input = api.users.create.input.parse(req.body);
      const { hashPassword } = await import("./auth");
      const hashedPassword = await hashPassword(input.password);
      
      const user = await storage.createUser({
        ...input,
        password: hashedPassword,
      });
      res.status(201).json(user);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        res.status(500).json({ message: "Internal server error" });
      }
    }
  });

  // === Stations ===
  app.get(api.stations.list.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const stations = await storage.getStations();
    res.json(stations);
  });

  app.post(api.stations.create.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    try {
      const input = api.stations.create.input.parse(req.body);
      const station = await storage.createStation(input);
      res.status(201).json(station);
    } catch (err) {
      res.status(400).json({ message: "Invalid input" });
    }
  });

  app.get(api.stations.get.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const station = await storage.getStation(Number(req.params.id));
    if (!station) return res.status(404).json({ message: "Station not found" });
    res.json(station);
  });

  // === Products ===
  app.get(api.products.list.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const products = await storage.getProducts();
    res.json(products);
  });

  app.post(api.products.create.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const input = api.products.create.input.parse(req.body);
    const product = await storage.createProduct(input);
    res.status(201).json(product);
  });

  // === Reports ===
  app.get(api.reports.list.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    // @ts-ignore
    const reports = await storage.getReports(req.query.stationId ? Number(req.query.stationId) : undefined, req.query.status as string);
    res.json(reports);
  });

  app.get(api.reports.get.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const report = await storage.getReport(Number(req.params.id));
    if (!report) return res.status(404).json({ message: "Report not found" });
    res.json(report);
  });

  app.post(api.reports.create.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    try {
      const input = api.reports.create.input.parse(req.body);
      
      const reportId = await storage.createFullReport(
        { 
          date: input.report.date,
          stationId: input.report.stationId,
          status: input.report.status,
          notes: input.report.notes,
          submittedBy: (req.user as any).id 
        },
        input.sales,
        input.expenses,
        input.inventory
      );
      
      res.status(201).json({ id: reportId, message: "Report submitted successfully" });
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        console.error(err);
        res.status(500).json({ message: "Failed to create report" });
      }
    }
  });

  app.patch(api.reports.updateStatus.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const { status } = req.body;
    const updated = await storage.updateReportStatus(Number(req.params.id), status, (req.user as any).id);
    res.json(updated);
  });

  // === Dashboard ===
  app.get(api.dashboard.stats.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const stationId = req.query.stationId ? Number(req.query.stationId) : undefined;
    const stats = await storage.getDashboardStats(stationId);
    res.json(stats);
  });

    // Seed data on startup (fire and forget)
    // Wipe existing data if we want to refresh mock data (be careful in production)
    // For now just seed if empty
    seedDatabase().catch(console.error);

  return httpServer;
}
