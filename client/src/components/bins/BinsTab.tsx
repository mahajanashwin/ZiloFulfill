import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Archive, Plus, Package, Check, Printer, TriangleAlert } from "lucide-react";

interface Bin {
  id: string;
  name: string;
  status: string;
  orderId?: string;
  assignedItems: number;
  totalItems: number;
}

export default function BinsTab() {
  const [selectedBin, setSelectedBin] = useState<string | null>("BIN-001");

  // Fetch bins data
  const { data: bins = [], isLoading } = useQuery({
    queryKey: ["/api/bins"],
  });

  // Mock data for demonstration
  const mockBins: Bin[] = [
    {
      id: "BIN-001",
      name: "BIN-001",
      status: "ready_to_pack",
      orderId: "ORD-2024-001235",
      assignedItems: 3,
      totalItems: 3,
    },
    {
      id: "BIN-002", 
      name: "BIN-002",
      status: "in_progress",
      orderId: "ORD-2024-001234",
      assignedItems: 1,
      totalItems: 3,
    },
  ];

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { className: string; text: string }> = {
      available: { className: "bg-gray-100 text-gray-800", text: "Available" },
      in_progress: { className: "bg-accent/10 text-accent", text: "In Progress" },
      ready_to_pack: { className: "bg-secondary/10 text-secondary", text: "Ready to Pack" },
      packed: { className: "bg-primary/10 text-primary", text: "Packed" },
    };

    const config = statusConfig[status] || statusConfig.available;
    return <Badge className={config.className}>{config.text}</Badge>;
  };

  const selectedBinData = mockBins.find(bin => bin.id === selectedBin);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Available Bins */}
      <div className="lg:col-span-2">
        <Card className="shadow-material">
          <CardHeader className="border-b border-gray-200">
            <CardTitle className="text-lg font-medium text-text-primary">
              Bin Management
            </CardTitle>
            <p className="text-text-secondary text-sm mt-1">
              Assign scanned items to bins and manage packing
            </p>
          </CardHeader>
          
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {mockBins.map((bin) => (
                <div
                  key={bin.id}
                  onClick={() => setSelectedBin(bin.id)}
                  className={`border-2 rounded-lg p-4 cursor-pointer transition-colors ${
                    selectedBin === bin.id
                      ? "border-primary bg-primary/5"
                      : "border-gray-200 hover:border-primary"
                  }`}
                  data-testid={`bin-card-${bin.id}`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                        <Archive className="text-primary h-4 w-4" />
                      </div>
                      <span className="font-medium text-text-primary">{bin.name}</span>
                    </div>
                    {getStatusBadge(bin.status)}
                  </div>
                  
                  <div className="space-y-2 mb-4">
                    <div className="text-xs text-text-secondary">
                      <span className="font-medium">Order:</span> {bin.orderId || 'None'}
                    </div>
                    <div className="text-xs text-text-secondary">
                      <span className="font-medium">Items:</span> {bin.assignedItems}/{bin.totalItems} assigned
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <Progress
                      value={(bin.assignedItems / bin.totalItems) * 100}
                      className="flex-1 mr-3 h-2"
                    />
                    <Button
                      size="sm"
                      disabled={bin.status !== "ready_to_pack"}
                      className={`text-xs ${
                        bin.status === "ready_to_pack"
                          ? "bg-secondary hover:bg-secondary/90 text-white"
                          : "bg-gray-300 text-text-secondary cursor-not-allowed"
                      }`}
                      data-testid={`button-pack-${bin.id}`}
                    >
                      Pack
                    </Button>
                  </div>
                </div>
              ))}

              {/* Add New Bin */}
              <div 
                className="border-2 border-dashed border-gray-300 rounded-lg p-4 hover:border-primary cursor-pointer transition-colors flex items-center justify-center"
                data-testid="button-create-bin"
              >
                <div className="text-center">
                  <Plus className="h-8 w-8 text-text-secondary mx-auto mb-2" />
                  <p className="text-text-secondary text-sm">Add New Bin</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Packing Interface */}
      <div>
        <Card className="shadow-material">
          <CardHeader className="border-b border-gray-200">
            <CardTitle className="text-lg font-medium text-text-primary">
              Packing Station
            </CardTitle>
          </CardHeader>
          
          <CardContent className="p-6">
            {selectedBinData ? (
              <>
                {/* Selected Bin Info */}
                <div className="mb-6">
                  <div className="text-sm font-medium text-text-primary mb-2">
                    Selected Bin: {selectedBinData.name}
                  </div>
                  <div className="text-sm text-text-secondary mb-4">
                    Order: {selectedBinData.orderId}
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                      <div className="w-8 h-8 bg-gray-200 rounded flex items-center justify-center">
                        <Package className="h-4 w-4 text-text-secondary" />
                      </div>
                      <div className="flex-1">
                        <div className="text-sm font-medium text-text-primary">
                          Samsung Galaxy S24
                        </div>
                        <div className="text-xs text-text-secondary">
                          SKU: SGS24-128-BLK
                        </div>
                      </div>
                      <Check className="h-4 w-4 text-secondary" />
                    </div>
                    
                    <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                      <div className="w-8 h-8 bg-gray-200 rounded flex items-center justify-center">
                        <Package className="h-4 w-4 text-text-secondary" />
                      </div>
                      <div className="flex-1">
                        <div className="text-sm font-medium text-text-primary">
                          Sony WH-1000XM5
                        </div>
                        <div className="text-xs text-text-secondary">
                          SKU: SONY-WH1000XM5
                        </div>
                      </div>
                      <Check className="h-4 w-4 text-secondary" />
                    </div>
                  </div>
                </div>

                {/* Packing Actions */}
                <div className="space-y-4">
                  <Button
                    className="w-full bg-primary hover:bg-primary/90 text-white"
                    data-testid="button-generate-label"
                  >
                    <Printer className="h-4 w-4 mr-2" />
                    Generate Shipping Label
                  </Button>
                  
                  <Button
                    className="w-full bg-secondary hover:bg-secondary/90 text-white"
                    disabled={selectedBinData.status !== "ready_to_pack"}
                    data-testid="button-mark-packed"
                  >
                    <Check className="h-4 w-4 mr-2" />
                    Mark as Packed
                  </Button>
                  
                  <Button
                    variant="outline"
                    className="w-full"
                    data-testid="button-short-pick"
                  >
                    <TriangleAlert className="h-4 w-4 mr-2" />
                    Short Pick
                  </Button>
                </div>
              </>
            ) : (
              <div className="text-center py-8">
                <Archive className="h-12 w-12 text-text-secondary mx-auto mb-4" />
                <p className="text-text-secondary">Select a bin to manage packing</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
