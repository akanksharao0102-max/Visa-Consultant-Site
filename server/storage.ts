import {
  type User,
  type InsertUser,
  type UpdateProfile,
  type Application,
  type InsertApplication,
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateProfile(id: string, profile: UpdateProfile): Promise<User | undefined>;
  listApplications(userId: string): Promise<Application[]>;
  createApplication(app: InsertApplication): Promise<Application>;
  cancelApplication(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private applications: Map<string, Application>;

  constructor() {
    this.users = new Map();
    this.applications = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username.toLowerCase() === username.toLowerCase(),
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = {
      address: "",
      city: "",
      country: "",
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      ...insertUser,
      id,
    } as User;
    this.users.set(id, user);
    return user;
  }

  async updateProfile(id: string, profile: UpdateProfile): Promise<User | undefined> {
    const existing = this.users.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...profile } as User;
    this.users.set(id, updated);
    return updated;
  }

  async listApplications(userId: string): Promise<Application[]> {
    return Array.from(this.applications.values())
      .filter((a) => a.userId === userId)
      .sort((a, b) => b.submittedAt.getTime() - a.submittedAt.getTime());
  }

  async createApplication(app: InsertApplication): Promise<Application> {
    const id = `APP-${Math.floor(100000 + Math.random() * 900000)}`;
    const created = { ...app, id, status: "Submitted", submittedAt: new Date() } as Application;
    this.applications.set(id, created);
    return created;
  }

  async cancelApplication(id: string): Promise<boolean> {
    const app = this.applications.get(id);
    if (!app || app.status !== "Submitted") return false;
    return this.applications.delete(id);
  }
}

export const storage = new MemStorage();
