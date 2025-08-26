import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { pidgeService } from "./services/pidgeService";
import { medusaService } from "./services/medusaService";
import { labelService } from "./services/labelService";
import { insertOrderSchema, insertOrderItemSchema, insertReturnSchema } from "@shared/schema";
import { WebSocketServer, WebSocket } from "ws";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Order management routes
  app.get('/api/orders', isAuthenticated, async (req, res) => {
    try {
      const orders = await storage.getOrdersWithItems();
      res.json(orders);
    } catch (error) {
      console.error("Error fetching orders:", error);
      res.status(500).json({ message: "Failed to fetch orders" });
    }
  });

  app.get('/api/orders/:id', isAuthenticated, async (req, res) => {
    try {
      const order = await storage.getOrder(req.params.id);
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }
      const items = await storage.getOrderItems(req.params.id);
      res.json({ ...order, items });
    } catch (error) {
      console.error("Error fetching order:", error);
      res.status(500).json({ message: "Failed to fetch order" });
    }
  });

  app.post('/api/orders/:id/assign-rider', isAuthenticated, async (req, res) => {
    try {
      const { riderId } = req.body;
      const order = await storage.assignRiderToOrder(req.params.id, riderId);
      
      // Trigger Pidge rider assignment
      await pidgeService.assignRider(req.params.id, riderId);
      
      res.json(order);
    } catch (error) {
      console.error("Error assigning rider:", error);
      res.status(500).json({ message: "Failed to assign rider" });
    }
  });

  // Scanning routes
  app.post('/api/scan/tracking-id', isAuthenticated, async (req, res) => {
    try {
      const { trackingId } = req.body;
      const userId = req.user.claims.sub;

      // Find order item by tracking ID
      const items = await storage.getOrderItems(''); // This needs to be refactored to search by tracking ID
      const item = items.find(i => i.trackingId === trackingId);
      
      if (!item) {
        return res.status(404).json({ message: "Item not found with this tracking ID" });
      }

      if (item.isScanned) {
        return res.status(400).json({ message: "Item already scanned" });
      }

      const updatedItem = await storage.updateOrderItemScan(item.id, userId);
      res.json(updatedItem);
    } catch (error) {
      console.error("Error scanning item:", error);
      res.status(500).json({ message: "Failed to scan item" });
    }
  });

  // Bin management routes
  app.get('/api/bins', isAuthenticated, async (req, res) => {
    try {
      const bins = await storage.getBins();
      res.json(bins);
    } catch (error) {
      console.error("Error fetching bins:", error);
      res.status(500).json({ message: "Failed to fetch bins" });
    }
  });

  app.post('/api/bins', isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.claims.sub;
      const bin = await storage.createBin({
        ...req.body,
        assignedBy: userId,
      });
      res.json(bin);
    } catch (error) {
      console.error("Error creating bin:", error);
      res.status(500).json({ message: "Failed to create bin" });
    }
  });

  app.post('/api/bins/:id/pack', isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.claims.sub;
      const bin = await storage.packBin(req.params.id, userId);
      
      // Generate shipping label
      const label = await labelService.generateShippingLabel(bin.orderId!);
      
      res.json({ bin, label });
    } catch (error) {
      console.error("Error packing bin:", error);
      res.status(500).json({ message: "Failed to pack bin" });
    }
  });

  app.post('/api/bins/:id/assign-item', isAuthenticated, async (req, res) => {
    try {
      const { itemId } = req.body;
      const item = await storage.assignItemToBin(itemId, req.params.id);
      res.json(item);
    } catch (error) {
      console.error("Error assigning item to bin:", error);
      res.status(500).json({ message: "Failed to assign item to bin" });
    }
  });

  // Return management routes
  app.get('/api/returns', isAuthenticated, async (req, res) => {
    try {
      const { status } = req.query;
      const returns = await storage.getReturns(status as string);
      res.json(returns);
    } catch (error) {
      console.error("Error fetching returns:", error);
      res.status(500).json({ message: "Failed to fetch returns" });
    }
  });

  app.post('/api/returns', isAuthenticated, async (req, res) => {
    try {
      const returnData = insertReturnSchema.parse(req.body);
      const newReturn = await storage.createReturn(returnData);
      res.json(newReturn);
    } catch (error) {
      console.error("Error creating return:", error);
      res.status(500).json({ message: "Failed to create return" });
    }
  });

  app.post('/api/returns/:id/approve', isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (user?.role !== 'cc' && user?.role !== 'admin') {
        return res.status(403).json({ message: "Insufficient permissions" });
      }

      const returnRecord = await storage.approveReturn(req.params.id, userId);
      res.json(returnRecord);
    } catch (error) {
      console.error("Error approving return:", error);
      res.status(500).json({ message: "Failed to approve return" });
    }
  });

  app.post('/api/returns/:id/process', isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.claims.sub;
      const returnRecord = await storage.processReturn(req.params.id, userId);
      res.json(returnRecord);
    } catch (error) {
      console.error("Error processing return:", error);
      res.status(500).json({ message: "Failed to process return" });
    }
  });

  // User management routes
  app.get('/api/users', isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (user?.role !== 'manager' && user?.role !== 'admin') {
        return res.status(403).json({ message: "Insufficient permissions" });
      }

      const { role } = req.query;
      const users = role ? await storage.getUserByRole(role as string) : [];
      res.json(users);
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  app.patch('/api/users/:id/status', isAuthenticated, async (req, res) => {
    try {
      const requestUserId = req.user.claims.sub;
      const requestUser = await storage.getUser(requestUserId);
      
      if (requestUser?.role !== 'admin') {
        return res.status(403).json({ message: "Insufficient permissions" });
      }

      const { isActive } = req.body;
      const user = await storage.updateUserStatus(req.params.id, isActive);
      res.json(user);
    } catch (error) {
      console.error("Error updating user status:", error);
      res.status(500).json({ message: "Failed to update user status" });
    }
  });

  // Analytics routes
  app.get('/api/analytics/order-stats', isAuthenticated, async (req, res) => {
    try {
      const stats = await storage.getOrderStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching order stats:", error);
      res.status(500).json({ message: "Failed to fetch order stats" });
    }
  });

  app.get('/api/analytics/return-stats', isAuthenticated, async (req, res) => {
    try {
      const stats = await storage.getReturnStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching return stats:", error);
      res.status(500).json({ message: "Failed to fetch return stats" });
    }
  });

  // Configuration routes
  app.get('/api/config/:category', isAuthenticated, async (req, res) => {
    try {
      const configs = await storage.getConfigurationsByCategory(req.params.category);
      res.json(configs);
    } catch (error) {
      console.error("Error fetching configurations:", error);
      res.status(500).json({ message: "Failed to fetch configurations" });
    }
  });

  app.post('/api/config', isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.claims.sub;
      const config = await storage.setConfiguration({
        ...req.body,
        updatedBy: userId,
      });
      res.json(config);
    } catch (error) {
      console.error("Error setting configuration:", error);
      res.status(500).json({ message: "Failed to set configuration" });
    }
  });

  // Webhook routes for external integrations
  app.post('/api/webhooks/medusa/orders', async (req, res) => {
    try {
      await medusaService.handleOrderWebhook(req.body);
      res.json({ success: true });
    } catch (error) {
      console.error("Error processing Medusa webhook:", error);
      res.status(500).json({ message: "Failed to process webhook" });
    }
  });

  app.post('/api/webhooks/pidge/delivery-update', async (req, res) => {
    try {
      await pidgeService.handleDeliveryUpdate(req.body);
      res.json({ success: true });
    } catch (error) {
      console.error("Error processing Pidge webhook:", error);
      res.status(500).json({ message: "Failed to process webhook" });
    }
  });

  const httpServer = createServer(app);

  // WebSocket setup for real-time updates
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  
  wss.on('connection', (ws: WebSocket) => {
    console.log('WebSocket client connected');
    
    ws.on('message', (message) => {
      try {
        const data = JSON.parse(message.toString());
        console.log('Received message:', data);
      } catch (error) {
        console.error('Invalid WebSocket message:', error);
      }
    });

    ws.on('close', () => {
      console.log('WebSocket client disconnected');
    });
  });

  // Broadcast function for real-time updates
  global.broadcastUpdate = (event: string, data: any) => {
    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(JSON.stringify({ event, data }));
      }
    });
  };

  return httpServer;
}
