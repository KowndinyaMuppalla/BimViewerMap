import { sql } from "drizzle-orm";
import { pgTable, text, varchar, real, json, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const buildings = pgTable("buildings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  latitude: real("latitude").notNull(),
  longitude: real("longitude").notNull(),
  ifcFileUrl: text("ifc_file_url"),
  floorCount: integer("floor_count").notNull().default(1),
});

export const floors = pgTable("floors", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  buildingId: varchar("building_id").notNull().references(() => buildings.id),
  floorNumber: integer("floor_number").notNull(),
  floorName: text("floor_name").notNull(),
  elevation: real("elevation"),
});

export const ifcElements = pgTable("ifc_elements", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  buildingId: varchar("building_id").notNull().references(() => buildings.id),
  floorId: varchar("floor_id").references(() => floors.id),
  expressId: integer("express_id").notNull(),
  type: text("type").notNull(),
  name: text("name"),
  properties: json("properties").$type<Record<string, any>>(),
});

export const insertBuildingSchema = createInsertSchema(buildings).omit({ id: true });
export const insertFloorSchema = createInsertSchema(floors).omit({ id: true });
export const insertIfcElementSchema = createInsertSchema(ifcElements).omit({ id: true });

export type InsertBuilding = z.infer<typeof insertBuildingSchema>;
export type Building = typeof buildings.$inferSelect;

export type InsertFloor = z.infer<typeof insertFloorSchema>;
export type Floor = typeof floors.$inferSelect;

export type InsertIfcElement = z.infer<typeof insertIfcElementSchema>;
export type IfcElement = typeof ifcElements.$inferSelect;

export interface FloorInfo {
  id: string;
  floorNumber: number;
  floorName: string;
  elevation?: number;
}

export interface BuildingData {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  floors: FloorInfo[];
  ifcFileUrl?: string;
}

export interface ModelElement {
  expressId: number;
  type: string;
  name?: string;
  properties: Record<string, any>;
  floorId?: string;
}

export interface ViewState {
  mode: 'orbit' | 'pan';
  selectedFloorId?: string | 'all';
  selectedElementId?: number;
}
