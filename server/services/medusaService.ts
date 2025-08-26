import { storage } from "../storage";
import { pidgeService } from "./pidgeService";

class MedusaService {
  private apiKey: string;
  private baseUrl: string;

  constructor() {
    this.apiKey = process.env.MEDUSA_API_KEY || process.env.MEDUSA_API_KEY_ENV_VAR || "default_key";
    this.baseUrl = process.env.MEDUSA_API_URL || "https://api.zilo.com/medusa";
  }

  async handleOrderWebhook(webhookData: any): Promise<void> {
    try {
      const { event_type, data } = webhookData;

      switch (event_type) {
        case 'order.placed':
          await this.processNewOrder(data.order);
          break;
        case 'order.cancelled':
          await this.processOrderCancellation(data.order);
          break;
        case 'order.fulfillment_created':
          await this.processFulfillmentCreated(data.fulfillment);
          break;
        default:
          console.log(`Unhandled Medusa webhook event: ${event_type}`);
      }
    } catch (error) {
      console.error("Error handling Medusa webhook:", error);
      throw error;
    }
  }

  private async processNewOrder(orderData: any): Promise<void> {
    try {
      // Determine fulfillment type based on items
      const fulfillmentType = this.determineFulfillmentType(orderData.items);

      // Create order in HMS
      const order = await storage.createOrder({
        id: `HMS-${orderData.display_id}`,
        medusaOrderId: orderData.id,
        customerName: `${orderData.customer.first_name} ${orderData.customer.last_name}`,
        customerPhone: orderData.customer.phone || '',
        customerEmail: orderData.customer.email,
        fulfillmentType,
        totalItems: orderData.items.reduce((sum: number, item: any) => sum + item.quantity, 0),
        deliveryAddress: this.formatAddress(orderData.shipping_address),
      });

      // Create order items
      for (const item of orderData.items) {
        const source = this.getItemSource(item);
        const trackingId = await pidgeService.createTrackingId({
          pickupAddress: source === 'dark_store' ? orderData.dark_store_address : item.store_address,
          deliveryAddress: orderData.shipping_address,
          weight: item.weight,
          dimensions: item.dimensions,
          value: item.unit_price,
        });

        await storage.createOrderItem({
          orderId: order.id,
          productName: item.title,
          sku: item.variant.sku,
          quantity: item.quantity,
          trackingId,
          source,
        });
      }

      // Broadcast new order to connected clients
      global.broadcastUpdate?.('new_order', order);

    } catch (error) {
      console.error("Error processing new order:", error);
      throw error;
    }
  }

  private async processOrderCancellation(orderData: any): Promise<void> {
    try {
      await storage.updateOrderStatus(`HMS-${orderData.display_id}`, 'cancelled');
      global.broadcastUpdate?.('order_cancelled', { orderId: `HMS-${orderData.display_id}` });
    } catch (error) {
      console.error("Error processing order cancellation:", error);
      throw error;
    }
  }

  private async processFulfillmentCreated(fulfillmentData: any): Promise<void> {
    try {
      // Handle fulfillment updates from Medusa
      console.log("Fulfillment created:", fulfillmentData);
    } catch (error) {
      console.error("Error processing fulfillment:", error);
      throw error;
    }
  }

  private determineFulfillmentType(items: any[]): 'dark_store' | 'omni' | 'mixed' {
    const sources = new Set(items.map(item => this.getItemSource(item)));
    
    if (sources.size === 1) {
      return sources.has('dark_store') ? 'dark_store' : 'omni';
    }
    
    return 'mixed';
  }

  private getItemSource(item: any): 'dark_store' | 'brand_store' {
    // Logic to determine if item should be picked from dark store or brand store
    // This would be based on inventory availability, item category, etc.
    if (item.variant?.inventory_quantity > 0 && item.category !== 'brand_exclusive') {
      return 'dark_store';
    }
    return 'brand_store';
  }

  private formatAddress(address: any): string {
    return `${address.address_1}, ${address.address_2 || ''}, ${address.city}, ${address.province} ${address.postal_code}, ${address.country_code}`.replace(/,\s*,/g, ',');
  }

  async syncOrderStatus(orderId: string, status: string): Promise<void> {
    try {
      const response = await fetch(`${this.baseUrl}/admin/orders/${orderId}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          status,
        }),
      });

      if (!response.ok) {
        throw new Error(`Medusa API error: ${response.statusText}`);
      }
    } catch (error) {
      console.error("Error syncing order status to Medusa:", error);
      throw error;
    }
  }

  async createReturn(orderData: any, returnReason: string): Promise<any> {
    try {
      const response = await fetch(`${this.baseUrl}/admin/returns`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          order_id: orderData.medusaOrderId,
          items: orderData.items,
          return_reason: returnReason,
        }),
      });

      if (!response.ok) {
        throw new Error(`Medusa API error: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Error creating return in Medusa:", error);
      throw error;
    }
  }
}

export const medusaService = new MedusaService();
