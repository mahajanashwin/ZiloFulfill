import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { apiRequest } from "@/lib/queryClient";
import { QrCode, Camera, Flashlight, RefreshCw, Plus, Check, Clock } from "lucide-react";

interface OrderContext {
  orderId: string;
  items: Array<{
    id: string;
    productName: string;
    isScanned: boolean;
  }>;
  progress: {
    scanned: number;
    total: number;
  };
}

export default function Scanner() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading, user } = useAuth();
  const [trackingId, setTrackingId] = useState("");
  const [currentOrder, setCurrentOrder] = useState<OrderContext | null>(null);
  const [recentScans, setRecentScans] = useState<Array<{
    trackingId: string;
    productName: string;
    timestamp: string;
  }>>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  const processTrackingId = async (id: string) => {
    if (!id.trim()) return;

    setIsProcessing(true);
    try {
      const response = await apiRequest("POST", "/api/scan/tracking-id", {
        trackingId: id.trim(),
      });

      const result = await response.json();

      // Add to recent scans
      setRecentScans(prev => [
        {
          trackingId: id,
          productName: result.productName,
          timestamp: new Date().toLocaleTimeString(),
        },
        ...prev.slice(0, 4), // Keep only 5 recent scans
      ]);

      // Update current order context (mock data for now)
      setCurrentOrder({
        orderId: result.orderId || "ORD-2024-001234",
        items: [
          { id: "1", productName: "iPhone 15 Pro Max", isScanned: true },
          { id: "2", productName: "AirPods Pro 2", isScanned: false },
          { id: "3", productName: "MacBook Air M2", isScanned: false },
        ],
        progress: { scanned: 1, total: 3 },
      });

      setTrackingId("");
      
      toast({
        title: "Item Scanned Successfully",
        description: `${result.productName} has been scanned and added to the order.`,
      });

    } catch (error: any) {
      toast({
        title: "Scan Error",
        description: error.message || "Failed to process tracking ID",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleManualEntry = () => {
    processTrackingId(trackingId);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleManualEntry();
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-4">
      <div className="max-w-md mx-auto px-4">
        <Card className="shadow-material">
          <CardContent className="pt-6">
            {/* Header */}
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <QrCode className="text-primary text-2xl h-8 w-8" />
              </div>
              <h2 className="text-xl font-medium text-text-primary">Scan Items</h2>
              <p className="text-text-secondary mt-2">Scan tracking IDs to process incoming items</p>
            </div>

            {/* Camera View Placeholder */}
            <div className="relative mb-6">
              <div className="w-full h-64 bg-gray-900 rounded-lg flex items-center justify-center relative overflow-hidden">
                <div className="absolute inset-4 border-2 border-white border-dashed rounded-lg"></div>
                <div className="text-white text-center">
                  <Camera className="h-12 w-12 mx-auto mb-2" />
                  <p className="text-sm">Camera View</p>
                </div>
              </div>
              <div className="absolute top-4 right-4">
                <Button
                  variant="secondary"
                  size="icon"
                  className="w-10 h-10 bg-black/50 hover:bg-black/70 rounded-full text-white"
                  data-testid="button-expand-camera"
                >
                  <RefreshCw className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Manual Input */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-text-primary mb-2">
                Manual Tracking ID Entry
              </label>
              <div className="flex space-x-2">
                <Input
                  type="text"
                  placeholder="Enter tracking ID"
                  value={trackingId}
                  onChange={(e) => setTrackingId(e.target.value)}
                  onKeyPress={handleKeyPress}
                  className="flex-1"
                  data-testid="input-tracking-id"
                />
                <Button
                  onClick={handleManualEntry}
                  disabled={isProcessing || !trackingId.trim()}
                  className="bg-primary hover:bg-primary/90 text-white"
                  data-testid="button-process-tracking"
                >
                  {isProcessing ? (
                    <RefreshCw className="h-4 w-4 animate-spin" />
                  ) : (
                    <Plus className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </div>

            {/* Current Order Context */}
            {currentOrder && (
              <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                <h3 className="text-sm font-medium text-text-primary mb-3">
                  Current Order: {currentOrder.orderId}
                </h3>
                <div className="space-y-2">
                  {currentOrder.items.map((item) => (
                    <div key={item.id} className="flex items-center justify-between text-sm">
                      <span className="text-text-secondary">{item.productName}</span>
                      {item.isScanned ? (
                        <Check className="h-4 w-4 text-secondary" data-testid={`status-scanned-${item.id}`} />
                      ) : (
                        <Clock className="h-4 w-4 text-accent" data-testid={`status-pending-${item.id}`} />
                      )}
                    </div>
                  ))}
                </div>
                <div className="mt-3 pt-3 border-t border-gray-200">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-text-primary">Progress</span>
                    <span className="text-text-secondary">
                      {currentOrder.progress.scanned}/{currentOrder.progress.total} items
                    </span>
                  </div>
                  <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-secondary h-2 rounded-full transition-all duration-300" 
                      style={{ 
                        width: `${(currentOrder.progress.scanned / currentOrder.progress.total) * 100}%` 
                      }}
                    ></div>
                  </div>
                </div>
              </div>
            )}

            {/* Recent Scans */}
            {recentScans.length > 0 && (
              <div className="mb-6">
                <h3 className="text-sm font-medium text-text-primary mb-3">Recent Scans</h3>
                <div className="space-y-2">
                  {recentScans.map((scan, index) => (
                    <div 
                      key={index} 
                      className="flex items-center justify-between p-3 bg-secondary/5 rounded-lg border border-secondary/20"
                      data-testid={`recent-scan-${index}`}
                    >
                      <div>
                        <div className="text-sm font-medium text-text-primary">{scan.trackingId}</div>
                        <div className="text-xs text-text-secondary">{scan.productName}</div>
                      </div>
                      <div className="flex items-center text-secondary">
                        <Check className="h-4 w-4 mr-2" />
                        <span className="text-xs">{scan.timestamp}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Scanner Actions */}
            <div className="flex space-x-3">
              <Button
                variant="outline"
                className="flex-1"
                data-testid="button-toggle-torch"
              >
                <Flashlight className="h-4 w-4 mr-2" />
                Torch
              </Button>
              <Button
                variant="default"
                className="flex-1 bg-primary hover:bg-primary/90 text-white"
                data-testid="button-refresh-scanner"
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
