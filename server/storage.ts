import {
  users,
  orders,
  orderItems,
  bins,
  returns,
  returnItems,
  configurations,
  type User,
  type UpsertUser,
  type Order,
  type InsertOrder,
  type OrderItem,
  type InsertOrderItem,
  type Bin,
  type InsertBin,
  type Return,
  type InsertReturn,
  type ReturnItem,
  type InsertReturnItem,
  type Configuration,
  type InsertConfiguration,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, or, count, sql } from "drizzle-orm";

export interface IStorage {
  // User operations - mandatory for Replit Auth
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  getUserByRole(role: string): Promise<User[]>;
  updateUserStatus(id: string, isActive: boolean): Promise<User>;

  // Order operations
  createOrder(order: InsertOrder): Promise<Order>;
  getOrder(id: string): Promise<Order | undefined>;
  getOrders(limit?: number, offset?: number): Promise<Order[]>;
  updateOrderStatus(id: string, status: string): Promise<Order>;
  getOrdersWithItems(): Promise<(Order & { items: OrderItem[] })[]>;
  assignRiderToOrder(orderId: string, riderId: string): Promise<Order>;

  // Order item operations
  createOrderItem(item: InsertOrderItem): Promise<OrderItem>;
  getOrderItems(orderId: string): Promise<OrderItem[]>;
  updateOrderItemScan(id: string, scannedBy: string): Promise<OrderItem>;
  assignItemToBin(itemId: string, binId: string): Promise<OrderItem>;

  // Bin operations
  createBin(bin: InsertBin): Promise<Bin>;
  getBins(): Promise<Bin[]>;
  getBinWithItems(id: string): Promise<(Bin & { items: OrderItem[] }) | undefined>;
  updateBinStatus(id: string, status: string): Promise<Bin>;
  packBin(id: string, packedBy: string): Promise<Bin>;

  // Return operations
  createReturn(returnData: InsertReturn): Promise<Return>;
  getReturns(status?: string): Promise<Return[]>;
  getReturnWithItems(id: string): Promise<(Return & { items: ReturnItem[] }) | undefined>;
  updateReturnStatus(id: string, status: string): Promise<Return>;
  approveReturn(id: string, approvedBy: string): Promise<Return>;
  processReturn(id: string, processedBy: string): Promise<Return>;

  // Return item operations
  createReturnItem(item: InsertReturnItem): Promise<ReturnItem>;
  getReturnItems(returnId: string): Promise<ReturnItem[]>;

  // Configuration operations
  getConfiguration(key: string): Promise<Configuration | undefined>;
  setConfiguration(config: InsertConfiguration): Promise<Configuration>;
  getConfigurationsByCategory(category: string): Promise<Configuration[]>;

  // Analytics operations
  getOrderStats(): Promise<{
    pendingOrders: number;
    readyToPack: number;
    outForDelivery: number;
    deliveredToday: number;
  }>;
  getReturnStats(): Promise<{
    pendingReturns: number;
    awaitingApproval: number;
    processedToday: number;
    rtvPending: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async getUserByRole(role: string): Promise<User[]> {
    return await db.select().from(users).where(and(eq(users.role, role), eq(users.isActive, true)));
  }

  async updateUserStatus(id: string, isActive: boolean): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ isActive, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  // Order operations
  async createOrder(order: InsertOrder): Promise<Order> {
    const [newOrder] = await db.insert(orders).values(order).returning();
    return newOrder;
  }

  async getOrder(id: string): Promise<Order | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    return order;
  }

  async getOrders(limit: number = 50, offset: number = 0): Promise<Order[]> {
    return await db
      .select()
      .from(orders)
      .orderBy(desc(orders.createdAt))
      .limit(limit)
      .offset(offset);
  }

  async updateOrderStatus(id: string, status: string): Promise<Order> {
    const [order] = await db
      .update(orders)
      .set({ status: status as any, updatedAt: new Date() })
      .where(eq(orders.id, id))
      .returning();
    return order;
  }

  async getOrdersWithItems(): Promise<(Order & { items: OrderItem[] })[]> {
    const ordersWithItems = await db.query.orders.findMany({
      with: {
        items: true,
      },
      orderBy: desc(orders.createdAt),
    });
    return ordersWithItems;
  }

  async assignRiderToOrder(orderId: string, riderId: string): Promise<Order> {
    const [order] = await db
      .update(orders)
      .set({ riderId, status: "out_for_delivery", updatedAt: new Date() })
      .where(eq(orders.id, orderId))
      .returning();
    return order;
  }

  // Order item operations
  async createOrderItem(item: InsertOrderItem): Promise<OrderItem> {
    const [newItem] = await db.insert(orderItems).values(item).returning();
    return newItem;
  }

  async getOrderItems(orderId: string): Promise<OrderItem[]> {
    return await db.select().from(orderItems).where(eq(orderItems.orderId, orderId));
  }

  async updateOrderItemScan(id: string, scannedBy: string): Promise<OrderItem> {
    const [item] = await db
      .update(orderItems)
      .set({ 
        isScanned: true, 
        scannedAt: new Date(), 
        scannedBy 
      })
      .where(eq(orderItems.id, id))
      .returning();

    // Update order scanned count
    const orderId = item.orderId;
    const scannedCount = await db
      .select({ count: count() })
      .from(orderItems)
      .where(and(eq(orderItems.orderId, orderId), eq(orderItems.isScanned, true)));

    await db
      .update(orders)
      .set({ scannedItems: scannedCount[0].count })
      .where(eq(orders.id, orderId));

    return item;
  }

  async assignItemToBin(itemId: string, binId: string): Promise<OrderItem> {
    const [item] = await db
      .update(orderItems)
      .set({ binId })
      .where(eq(orderItems.id, itemId))
      .returning();
    return item;
  }

  // Bin operations
  async createBin(bin: InsertBin): Promise<Bin> {
    const [newBin] = await db.insert(bins).values(bin).returning();
    return newBin;
  }

  async getBins(): Promise<Bin[]> {
    return await db.select().from(bins).orderBy(desc(bins.createdAt));
  }

  async getBinWithItems(id: string): Promise<(Bin & { items: OrderItem[] }) | undefined> {
    const binWithItems = await db.query.bins.findFirst({
      where: eq(bins.id, id),
      with: {
        items: true,
      },
    });
    return binWithItems;
  }

  async updateBinStatus(id: string, status: string): Promise<Bin> {
    const [bin] = await db
      .update(bins)
      .set({ status })
      .where(eq(bins.id, id))
      .returning();
    return bin;
  }

  async packBin(id: string, packedBy: string): Promise<Bin> {
    const [bin] = await db
      .update(bins)
      .set({ 
        status: "packed", 
        packedBy, 
        packedAt: new Date() 
      })
      .where(eq(bins.id, id))
      .returning();
    return bin;
  }

  // Return operations
  async createReturn(returnData: InsertReturn): Promise<Return> {
    const [newReturn] = await db.insert(returns).values(returnData).returning();
    return newReturn;
  }

  async getReturns(status?: string): Promise<Return[]> {
    const query = db.select().from(returns).orderBy(desc(returns.createdAt));
    if (status) {
      return await query.where(eq(returns.status, status as any));
    }
    return await query;
  }

  async getReturnWithItems(id: string): Promise<(Return & { items: ReturnItem[] }) | undefined> {
    const returnWithItems = await db.query.returns.findFirst({
      where: eq(returns.id, id),
      with: {
        items: true,
      },
    });
    return returnWithItems;
  }

  async updateReturnStatus(id: string, status: string): Promise<Return> {
    const [returnRecord] = await db
      .update(returns)
      .set({ status: status as any, updatedAt: new Date() })
      .where(eq(returns.id, id))
      .returning();
    return returnRecord;
  }

  async approveReturn(id: string, approvedBy: string): Promise<Return> {
    const [returnRecord] = await db
      .update(returns)
      .set({ 
        status: "approved", 
        approvedBy, 
        approvedAt: new Date(),
        updatedAt: new Date()
      })
      .where(eq(returns.id, id))
      .returning();
    return returnRecord;
  }

  async processReturn(id: string, processedBy: string): Promise<Return> {
    const [returnRecord] = await db
      .update(returns)
      .set({ 
        status: "processed", 
        processedBy, 
        processedAt: new Date(),
        updatedAt: new Date()
      })
      .where(eq(returns.id, id))
      .returning();
    return returnRecord;
  }

  // Return item operations
  async createReturnItem(item: InsertReturnItem): Promise<ReturnItem> {
    const [newItem] = await db.insert(returnItems).values(item).returning();
    return newItem;
  }

  async getReturnItems(returnId: string): Promise<ReturnItem[]> {
    return await db.select().from(returnItems).where(eq(returnItems.returnId, returnId));
  }

  // Configuration operations
  async getConfiguration(key: string): Promise<Configuration | undefined> {
    const [config] = await db.select().from(configurations).where(eq(configurations.key, key));
    return config;
  }

  async setConfiguration(config: InsertConfiguration): Promise<Configuration> {
    const [newConfig] = await db
      .insert(configurations)
      .values(config)
      .onConflictDoUpdate({
        target: configurations.key,
        set: {
          value: config.value,
          updatedAt: new Date(),
        },
      })
      .returning();
    return newConfig;
  }

  async getConfigurationsByCategory(category: string): Promise<Configuration[]> {
    return await db
      .select()
      .from(configurations)
      .where(eq(configurations.category, category));
  }

  // Analytics operations
  async getOrderStats(): Promise<{
    pendingOrders: number;
    readyToPack: number;
    outForDelivery: number;
    deliveredToday: number;
  }> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [pending] = await db
      .select({ count: count() })
      .from(orders)
      .where(or(eq(orders.status, "pending"), eq(orders.status, "awaiting_items")));

    const [ready] = await db
      .select({ count: count() })
      .from(orders)
      .where(eq(orders.status, "ready_to_pack"));

    const [ofd] = await db
      .select({ count: count() })
      .from(orders)
      .where(eq(orders.status, "out_for_delivery"));

    const [delivered] = await db
      .select({ count: count() })
      .from(orders)
      .where(and(eq(orders.status, "delivered"), sql`${orders.updatedAt} >= ${today}`));

    return {
      pendingOrders: pending.count,
      readyToPack: ready.count,
      outForDelivery: ofd.count,
      deliveredToday: delivered.count,
    };
  }

  async getReturnStats(): Promise<{
    pendingReturns: number;
    awaitingApproval: number;
    processedToday: number;
    rtvPending: number;
  }> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [pending] = await db
      .select({ count: count() })
      .from(returns)
      .where(or(eq(returns.status, "created"), eq(returns.status, "pickup_scheduled")));

    const [approval] = await db
      .select({ count: count() })
      .from(returns)
      .where(eq(returns.status, "awaiting_approval"));

    const [processed] = await db
      .select({ count: count() })
      .from(returns)
      .where(and(eq(returns.status, "processed"), sql`${returns.processedAt} >= ${today}`));

    const [rtv] = await db
      .select({ count: count() })
      .from(returns)
      .where(eq(returns.status, "rtv_scheduled"));

    return {
      pendingReturns: pending.count,
      awaitingApproval: approval.count,
      processedToday: processed.count,
      rtvPending: rtv.count,
    };
  }
}

export const storage = new DatabaseStorage();
