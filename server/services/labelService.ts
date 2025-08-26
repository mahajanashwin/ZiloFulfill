import { storage } from "../storage";

class LabelService {
  async generateShippingLabel(orderId: string): Promise<string> {
    try {
      const order = await storage.getOrder(orderId);
      if (!order) {
        throw new Error("Order not found");
      }

      const orderItems = await storage.getOrderItems(orderId);

      // Generate label content
      const labelData = {
        orderId: order.id,
        customerName: order.customerName,
        customerPhone: order.customerPhone,
        deliveryAddress: order.deliveryAddress,
        items: orderItems.map(item => ({
          productName: item.productName,
          sku: item.sku,
          quantity: item.quantity,
        })),
        date: new Date().toLocaleDateString(),
      };

      // In a real implementation, this would generate a PDF or image
      // For now, return a base64 encoded label
      const labelContent = this.createLabelHTML(labelData);
      return Buffer.from(labelContent).toString('base64');
    } catch (error) {
      console.error("Error generating shipping label:", error);
      throw error;
    }
  }

  async generateReturnSticker(returnId: string): Promise<string> {
    try {
      const returnData = await storage.getReturnWithItems(returnId);
      if (!returnData) {
        throw new Error("Return not found");
      }

      const stickerData = {
        returnId: returnData.returnId,
        originalOrderId: returnData.originalOrderId,
        returnType: returnData.returnType,
        date: new Date().toLocaleDateString(),
      };

      const stickerContent = this.createReturnStickerHTML(stickerData);
      return Buffer.from(stickerContent).toString('base64');
    } catch (error) {
      console.error("Error generating return sticker:", error);
      throw error;
    }
  }

  private createLabelHTML(labelData: any): string {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; padding: 20px; }
          .label { border: 2px solid #000; padding: 15px; max-width: 400px; }
          .header { text-align: center; font-weight: bold; font-size: 18px; }
          .section { margin: 10px 0; }
          .barcode { text-align: center; font-family: monospace; font-size: 24px; }
        </style>
      </head>
      <body>
        <div class="label">
          <div class="header">ZILO SHIPPING LABEL</div>
          <div class="section">
            <strong>Order ID:</strong> ${labelData.orderId}<br>
            <strong>Date:</strong> ${labelData.date}
          </div>
          <div class="section">
            <strong>To:</strong><br>
            ${labelData.customerName}<br>
            ${labelData.customerPhone}<br>
            ${labelData.deliveryAddress}
          </div>
          <div class="section">
            <strong>Items:</strong><br>
            ${labelData.items.map((item: any) => `${item.quantity}x ${item.productName} (${item.sku})`).join('<br>')}
          </div>
          <div class="barcode">
            |||| || |||| ||||<br>
            ${labelData.orderId}
          </div>
        </div>
      </body>
      </html>
    `;
  }

  private createReturnStickerHTML(stickerData: any): string {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; padding: 10px; }
          .sticker { border: 2px solid #ff0000; padding: 10px; max-width: 300px; background-color: #fff0f0; }
          .header { text-align: center; font-weight: bold; color: #ff0000; }
          .content { margin: 5px 0; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="sticker">
          <div class="header">RETURN ITEM</div>
          <div class="content">
            <strong>Return ID:</strong> ${stickerData.returnId}<br>
            <strong>Original Order:</strong> ${stickerData.originalOrderId}<br>
            <strong>Type:</strong> ${stickerData.returnType}<br>
            <strong>Date:</strong> ${stickerData.date}
          </div>
        </div>
      </body>
      </html>
    `;
  }
}

export const labelService = new LabelService();
