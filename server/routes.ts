import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserSchema, updateProfileSchema, insertApplicationSchema } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Authentication
  app.post("/api/auth/register", async (req, res) => {
    const parsed = insertUserSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: "Invalid sign up details" });
    if (await storage.getUserByUsername(parsed.data.username)) {
      return res.status(409).json({ message: "Username already exists" });
    }
    const user = await storage.createUser(parsed.data);
    const { password, ...safe } = user;
    res.status(201).json(safe);
  });

  app.post("/api/auth/login", async (req, res) => {
    const { username, password } = req.body ?? {};
    const user = username ? await storage.getUserByUsername(username) : undefined;
    if (!user || user.password !== password) {
      return res.status(401).json({ message: "Invalid username or password" });
    }
    const { password: _pw, ...safe } = user;
    res.json(safe);
  });

  app.post("/api/auth/logout", (_req, res) => res.status(204).end());

  // Profile
  app.get("/api/profile/:id", async (req, res) => {
    const user = await storage.getUser(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    const { password, ...safe } = user;
    res.json(safe);
  });

  app.put("/api/profile/:id", async (req, res) => {
    const parsed = updateProfileSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: "First Name and Last Name are required" });
    const updated = await storage.updateProfile(req.params.id, parsed.data);
    if (!updated) return res.status(404).json({ message: "User not found" });
    const { password, ...safe } = updated;
    res.json(safe);
  });

  // Applications (orders)
  app.get("/api/applications", async (req, res) => {
    const userId = String(req.query.userId ?? "");
    res.json(await storage.listApplications(userId));
  });

  app.post("/api/applications", async (req, res) => {
    const parsed = insertApplicationSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: "Invalid application" });
    res.status(201).json(await storage.createApplication(parsed.data));
  });

  app.delete("/api/applications/:id", async (req, res) => {
    const ok = await storage.cancelApplication(req.params.id);
    if (!ok) return res.status(409).json({ message: "Only submitted applications can be cancelled" });
    res.status(204).end();
  });

  // Contact enquiries
  app.post("/api/contact", (req, res) => {
    const { name, email, phone, service, message } = req.body ?? {};
    if (!name || !email || !phone || !service || !message) {
      return res.status(400).json({ message: "All fields are required" });
    }
    res.status(201).json({ ok: true });
  });

  return httpServer;
}
