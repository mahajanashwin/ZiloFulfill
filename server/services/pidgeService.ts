class PidgeService {
  private apiKey: string;
  private baseUrl: string;

  constructor() {
    this.apiKey = process.env.PIDGE_API_KEY || process.env.PIDGE_API_KEY_ENV_VAR || "default_key";
    this.baseUrl = "https://api.pidge.in/v1";
  }

  async createTrackingId(orderItem: any): Promise<string> {
    try {
      const response = await fetch(`${this.baseUrl}/shipments`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          pickup_address: orderItem.pickupAddress,
          delivery_address: orderItem.deliveryAddress,
          package_type: "package",
          weight: orderItem.weight || 1,
          dimensions: orderItem.dimensions,
          value: orderItem.value,
          cod_amount: orderItem.codAmount || 0,
        }),
      });

      if (!response.ok) {
        throw new Error(`Pidge API error: ${response.statusText}`);
      }

      const data = await response.json();
      return data.tracking_id;
    } catch (error) {
      console.error("Error creating tracking ID:", error);
      throw error;
    }
  }

  async assignRider(orderId: string, riderId: string): Promise<any> {
    try {
      const response = await fetch(`${this.baseUrl}/assign-rider`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          order_id: orderId,
          rider_id: riderId,
        }),
      });

      if (!response.ok) {
        throw new Error(`Pidge API error: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Error assigning rider:", error);
      throw error;
    }
  }

  async createReturnManifest(returns: any[]): Promise<string> {
    try {
      const response = await fetch(`${this.baseUrl}/return-manifest`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          returns: returns.map(r => ({
            return_id: r.returnId,
            pickup_address: r.pickupAddress,
            items: r.items,
          })),
        }),
      });

      if (!response.ok) {
        throw new Error(`Pidge API error: ${response.statusText}`);
      }

      const data = await response.json();
      return data.manifest_id;
    } catch (error) {
      console.error("Error creating return manifest:", error);
      throw error;
    }
  }

  async handleDeliveryUpdate(webhookData: any): Promise<void> {
    try {
      const { order_id, status, tracking_id } = webhookData;
      
      // Update order status based on delivery status
      if (status === 'delivered') {
        // Update order status to delivered
        global.broadcastUpdate?.('order_delivered', { orderId: order_id });
      } else if (status === 'failed') {
        // Handle failed delivery
        global.broadcastUpdate?.('delivery_failed', { orderId: order_id });
      }
    } catch (error) {
      console.error("Error handling delivery update:", error);
      throw error;
    }
  }

  async getDeliveryStatus(trackingId: string): Promise<any> {
    try {
      const response = await fetch(`${this.baseUrl}/track/${trackingId}`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
        },
      });

      if (!response.ok) {
        throw new Error(`Pidge API error: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Error getting delivery status:", error);
      throw error;
    }
  }
}

export const pidgeService = new PidgeService();
