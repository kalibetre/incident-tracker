import { sql, type SQL } from "drizzle-orm";
import {
  check,
  integer,
  sqliteTable,
  text,
  type AnySQLiteColumn,
} from "drizzle-orm/sqlite-core";

/**
 * Drizzle's `text({ enum })` is a compile-time constraint only. This pins the
 * same values in the database, so a bad write fails rather than being stored.
 */
function oneOf(column: AnySQLiteColumn, values: ReadonlyArray<string>): SQL {
  // Literals, not bound parameters — this lands in DDL, where `?` has no value.
  const list = values.map((value) => `'${value}'`).join(", ");
  return sql`${column} IN (${sql.raw(list)})`;
}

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

export const users = sqliteTable(
  "users",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    email: text("email").notNull().unique(),
    passwordHash: text("password_hash").notNull(),
    role: text("role", { enum: userRoles }).notNull(),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .default(sql`(unixepoch() * 1000)`),
  },
  (table) => [check("users_role_check", oneOf(table.role, userRoles))],
);

export const incidents = sqliteTable(
  "incidents",
  {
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
  },
  (table) => [
    check("incidents_type_check", oneOf(table.type, incidentTypes)),
    check("incidents_severity_check", oneOf(table.severity, incidentSeverities)),
    check("incidents_status_check", oneOf(table.status, incidentStatuses)),
  ],
);

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Incident = typeof incidents.$inferSelect;
export type NewIncident = typeof incidents.$inferInsert;
