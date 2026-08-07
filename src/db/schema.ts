import { sql } from "drizzle-orm";
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const userRoles = ["driver", "manager"] as const;
export type UserRole = (typeof userRoles)[number];

export const incidentTypes = [
  "vehicle_collision",
  "mechanical_failure",
  "cargo_damage",
  "near_miss",
  "other",
] as const;
export type IncidentType = (typeof incidentTypes)[number];

export const incidentSeverities = ["low", "medium", "high", "critical"] as const;
export type IncidentSeverity = (typeof incidentSeverities)[number];

export const incidentStatuses = [
  "submitted",
  "under_review",
  "resolved",
  "dismissed",
] as const;
export type IncidentStatus = (typeof incidentStatuses)[number];

export const users = sqliteTable("users", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: text("role", { enum: userRoles }).notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .default(sql`(unixepoch() * 1000)`),
});

export const incidents = sqliteTable("incidents", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  type: text("type", { enum: incidentTypes }).notNull(),
  location: text("location").notNull(),
  description: text("description").notNull(),
  severity: text("severity", { enum: incidentSeverities }).notNull(),
  /** When the incident happened. Driver-supplied. */
  occurredAt: integer("occurred_at", { mode: "timestamp_ms" }).notNull(),
  /** Server-set from the session — never client-supplied. */
  submittedBy: integer("submitted_by")
    .notNull()
    .references(() => users.id),
  submittedAt: integer("submitted_at", { mode: "timestamp_ms" }).notNull(),
  status: text("status", { enum: incidentStatuses })
    .notNull()
    .default("submitted"),
  /** Required when transitioning to `resolved` or `dismissed`. */
  resolutionNote: text("resolution_note"),
});

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Incident = typeof incidents.$inferSelect;
export type NewIncident = typeof incidents.$inferInsert;
