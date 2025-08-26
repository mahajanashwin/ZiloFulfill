import { sql } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  boolean,
  decimal,
  pgEnum,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table - mandatory for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table - mandatory for Replit Auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  role: varchar("role").notNull().default("scanner"), // scanner, packer, dispatcher, manager, admin, cc
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Order status enum
export const orderStatusEnum = pgEnum("order_status", [
  "pending",
  "awaiting_items", 
  "ready_to_pack",
  "packed",
  "out_for_delivery",
  "delivered",
  "cancelled"
]);

// Fulfillment type enum
export const fulfillmentTypeEnum = pgEnum("fulfillment_type", [
  "dark_store",
  "omni",
  "mixed"
]);

// Orders table
export const orders = pgTable("orders", {
  id: varchar("id").primaryKey(),
  medusaOrderId: varchar("medusa_order_id").unique(),
  customerName: varchar("customer_name").notNull(),
  customerPhone: varchar("customer_phone").notNull(),
  customerEmail: varchar("customer_email"),
  fulfillmentType: fulfillmentTypeEnum("fulfillment_type").notNull(),
  status: orderStatusEnum("status").notNull().default("pending"),
  totalItems: integer("total_items").notNull().default(0),
  scannedItems: integer("scanned_items").notNull().default(0),
  assignedRiderId: varchar("assigned_rider_id"),
  riderId: varchar("rider_id"),
  deliveryAddress: text("delivery_address"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Order items table
export const orderItems = pgTable("order_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  orderId: varchar("order_id").notNull().references(() => orders.id),
  productName: varchar("product_name").notNull(),
  sku: varchar("sku").notNull(),
  quantity: integer("quantity").notNull().default(1),
  trackingId: varchar("tracking_id").unique(),
  source: varchar("source").notNull(), // dark_store, brand_store
  isScanned: boolean("is_scanned").notNull().default(false),
  scannedAt: timestamp("scanned_at"),
  scannedBy: varchar("scanned_by").references(() => users.id),
  binId: varchar("bin_id").references(() => bins.id),
  createdAt: timestamp("created_at").defaultNow(),
});

// Bins table
export const bins = pgTable("bins", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull().unique(),
  orderId: varchar("order_id").references(() => orders.id),
  status: varchar("status").notNull().default("available"), // available, in_progress, ready_to_pack, packed
  assignedBy: varchar("assigned_by").references(() => users.id),
  packedBy: varchar("packed_by").references(() => users.id),
  packedAt: timestamp("packed_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Return status enum
export const returnStatusEnum = pgEnum("return_status", [
  "created",
  "awaiting_approval",
  "approved",
  "rejected",
  "pickup_scheduled",
  "picked_up",
  "received",
  "processed",
  "rtv_scheduled",
  "rtv_completed"
]);

// Return type enum
export const returnTypeEnum = pgEnum("return_type", [
  "customer_return",
  "wpr", // warranty/product return
  "rto", // return to origin
  "damaged"
]);

// Returns table
export const returns = pgTable("returns", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  returnId: varchar("return_id").notNull().unique(),
  originalOrderId: varchar("original_order_id").notNull().references(() => orders.id),
  customerId: varchar("customer_id"),
  returnType: returnTypeEnum("return_type").notNull(),
  status: returnStatusEnum("status").notNull().default("created"),
  reason: text("reason"),
  returnValue: decimal("return_value", { precision: 10, scale: 2 }),
  approvedBy: varchar("approved_by").references(() => users.id),
  approvedAt: timestamp("approved_at"),
  processedBy: varchar("processed_by").references(() => users.id),
  processedAt: timestamp("processed_at"),
  rtvScheduledAt: timestamp("rtv_scheduled_at"),
  destination: varchar("destination"), // omni, ds, wh
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Return items table
export const returnItems = pgTable("return_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  returnId: varchar("return_id").notNull().references(() => returns.id),
  orderItemId: varchar("order_item_id").notNull().references(() => orderItems.id),
  productName: varchar("product_name").notNull(),
  sku: varchar("sku").notNull(),
  quantity: integer("quantity").notNull().default(1),
  condition: varchar("condition"), // good, damaged, defective
  createdAt: timestamp("created_at").defaultNow(),
});

// Configuration table
export const configurations = pgTable("configurations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  key: varchar("key").notNull().unique(),
  value: text("value").notNull(),
  category: varchar("category").notNull(), // routing, integration, system
  description: text("description"),
  updatedBy: varchar("updated_by").references(() => users.id),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  scannedItems: many(orderItems),
  assignedBins: many(bins, { relationName: "assignedBins" }),
  packedBins: many(bins, { relationName: "packedBins" }),
  approvedReturns: many(returns, { relationName: "approvedReturns" }),
  processedReturns: many(returns, { relationName: "processedReturns" }),
  configurations: many(configurations),
}));

export const ordersRelations = relations(orders, ({ many, one }) => ({
  items: many(orderItems),
  bins: many(bins),
  returns: many(returns),
}));

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, {
    fields: [orderItems.orderId],
    references: [orders.id],
  }),
  scannedByUser: one(users, {
    fields: [orderItems.scannedBy],
    references: [users.id],
  }),
  bin: one(bins, {
    fields: [orderItems.binId],
    references: [bins.id],
  }),
  returnItems: one(returnItems, {
    fields: [orderItems.id],
    references: [returnItems.orderItemId],
  }),
}));

export const binsRelations = relations(bins, ({ one, many }) => ({
  order: one(orders, {
    fields: [bins.orderId],
    references: [orders.id],
  }),
  assignedByUser: one(users, {
    fields: [bins.assignedBy],
    references: [users.id],
    relationName: "assignedBins",
  }),
  packedByUser: one(users, {
    fields: [bins.packedBy],
    references: [users.id],
    relationName: "packedBins",
  }),
  items: many(orderItems),
}));

export const returnsRelations = relations(returns, ({ one, many }) => ({
  originalOrder: one(orders, {
    fields: [returns.originalOrderId],
    references: [orders.id],
  }),
  approvedByUser: one(users, {
    fields: [returns.approvedBy],
    references: [users.id],
    relationName: "approvedReturns",
  }),
  processedByUser: one(users, {
    fields: [returns.processedBy],
    references: [users.id],
    relationName: "processedReturns",
  }),
  items: many(returnItems),
}));

export const returnItemsRelations = relations(returnItems, ({ one }) => ({
  return: one(returns, {
    fields: [returnItems.returnId],
    references: [returns.id],
  }),
  orderItem: one(orderItems, {
    fields: [returnItems.orderItemId],
    references: [orderItems.id],
  }),
}));

export const configurationsRelations = relations(configurations, ({ one }) => ({
  updatedByUser: one(users, {
    fields: [configurations.updatedBy],
    references: [users.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertOrderSchema = createInsertSchema(orders).omit({
  createdAt: true,
  updatedAt: true,
});

export const insertOrderItemSchema = createInsertSchema(orderItems).omit({
  id: true,
  createdAt: true,
});

export const insertBinSchema = createInsertSchema(bins).omit({
  id: true,
  createdAt: true,
});

export const insertReturnSchema = createInsertSchema(returns).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertReturnItemSchema = createInsertSchema(returnItems).omit({
  id: true,
  createdAt: true,
});

export const insertConfigurationSchema = createInsertSchema(configurations).omit({
  id: true,
  updatedAt: true,
});

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Order = typeof orders.$inferSelect;
export type InsertOrder = z.infer<typeof insertOrderSchema>;

export type OrderItem = typeof orderItems.$inferSelect;
export type InsertOrderItem = z.infer<typeof insertOrderItemSchema>;

export type Bin = typeof bins.$inferSelect;
export type InsertBin = z.infer<typeof insertBinSchema>;

export type Return = typeof returns.$inferSelect;
export type InsertReturn = z.infer<typeof insertReturnSchema>;

export type ReturnItem = typeof returnItems.$inferSelect;
export type InsertReturnItem = z.infer<typeof insertReturnItemSchema>;

export type Configuration = typeof configurations.$inferSelect;
export type InsertConfiguration = z.infer<typeof insertConfigurationSchema>;
