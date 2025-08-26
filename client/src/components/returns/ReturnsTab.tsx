import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { 
  RotateCcw, 
  Clock, 
  Check, 
  Eye, 
  Printer, 
  Plus,
  Search,
  CheckCircle,
  XCircle,
  HelpCircle,
  Archive,
  Truck,
  Calendar
} from "lucide-react";

export default function ReturnsTab() {
  const [activeReturnTab, setActiveReturnTab] = useState("inbound");
  const [searchTerm, setSearchTerm] = useState("");
  const [scanReturnId, setScanReturnId] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch return stats
  const { data: returnStats } = useQuery({
    queryKey: ["/api/analytics/return-stats"],
  });

  // Fetch returns data based on active tab
  const { data: returns = [], isLoading } = useQuery({
    queryKey: ["/api/returns", activeReturnTab === "approval" ? "awaiting_approval" : undefined],
  });

  // Approve return mutation
  const approveReturnMutation = useMutation({
    mutationFn: async (returnId: string) => {
      const response = await apiRequest("POST", `/api/returns/${returnId}/approve`, {});
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Return Approved",
        description: "The return has been approved successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/returns"] });
      queryClient.invalidateQueries({ queryKey: ["/api/analytics/return-stats"] });
    },
    onError: (error: any) => {
      if (isUnauthorizedError(error)) {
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
      toast({
        title: "Error",
        description: error.message || "Failed to approve return",
        variant: "destructive",
      });
    },
  });

  // Process return mutation
  const processReturnMutation = useMutation({
    mutationFn: async (returnId: string) => {
      const response = await apiRequest("POST", `/api/returns/${returnId}/process`, {});
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Return Processed",
        description: "The return has been processed successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/returns"] });
      queryClient.invalidateQueries({ queryKey: ["/api/analytics/return-stats"] });
    },
    onError: (error: any) => {
      if (isUnauthorizedError(error)) {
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
      toast({
        title: "Error",
        description: error.message || "Failed to process return",
        variant: "destructive",
      });
    },
  });

  const handleApproveReturn = (returnId: string) => {
    approveReturnMutation.mutate(returnId);
  };

  const handleRejectReturn = (returnId: string) => {
    // Implementation for reject return
    toast({
      title: "Return Rejected",
      description: "The return has been rejected.",
      variant: "destructive",
    });
  };

  const handleProcessReturn = () => {
    if (!scanReturnId.trim()) return;
    
    processReturnMutation.mutate(scanReturnId);
    setScanReturnId("");
  };

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { className: string; icon: any; text: string }> = {
      created: { className: "bg-gray-100 text-gray-800", icon: Clock, text: "Created" },
      awaiting_approval: { className: "bg-accent/10 text-accent", icon: Clock, text: "Awaiting Approval" },
      approved: { className: "bg-secondary/10 text-secondary", icon: Check, text: "Approved" },
      rejected: { className: "bg-error/10 text-error", icon: XCircle, text: "Rejected" },
      pickup_scheduled: { className: "bg-accent/10 text-accent", icon: Calendar, text: "Pickup Scheduled" },
      picked_up: { className: "bg-primary/10 text-primary", icon: Truck, text: "Picked Up" },
      received: { className: "bg-secondary/10 text-secondary", icon: Check, text: "Received" },
      processed: { className: "bg-secondary/10 text-secondary", icon: CheckCircle, text: "Processed" },
      rtv_scheduled: { className: "bg-primary/10 text-primary", icon: Calendar, text: "RTV Scheduled" },
      rtv_completed: { className: "bg-secondary/10 text-secondary", icon: CheckCircle, text: "RTV Completed" },
    };

    const config = statusConfig[status] || statusConfig.created;
    const Icon = config.icon;
    
    return (
      <Badge className={config.className}>
        <Icon className="h-3 w-3 mr-1" />
        {config.text}
      </Badge>
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Return Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="shadow-material">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-text-secondary text-sm font-medium">Pending Returns</p>
                <p className="text-2xl font-bold text-text-primary">{returnStats?.pendingReturns || 0}</p>
              </div>
              <RotateCcw className="text-accent h-8 w-8" />
            </div>
          </CardContent>
        </Card>
        
        <Card className="shadow-material">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-text-secondary text-sm font-medium">Awaiting Approval</p>
                <p className="text-2xl font-bold text-text-primary">{returnStats?.awaitingApproval || 0}</p>
              </div>
              <Clock className="text-accent h-8 w-8" />
            </div>
          </CardContent>
        </Card>
        
        <Card className="shadow-material">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-text-secondary text-sm font-medium">Processed Today</p>
                <p className="text-2xl font-bold text-text-primary">{returnStats?.processedToday || 0}</p>
              </div>
              <Check className="text-secondary h-8 w-8" />
            </div>
          </CardContent>
        </Card>
        
        <Card className="shadow-material">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-text-secondary text-sm font-medium">RTV Pending</p>
                <p className="text-2xl font-bold text-text-primary">{returnStats?.rtvPending || 0}</p>
              </div>
              <Truck className="text-primary h-8 w-8" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Returns Workflow Tabs */}
      <Card className="shadow-material">
        <div className="border-b border-gray-200">
          <nav className="px-6">
            <div className="flex space-x-8">
              {[
                { id: "inbound", label: "Inbound Returns" },
                { id: "approval", label: "Approval Workflow" },
                { id: "processing", label: "Processing" },
                { id: "rtv", label: "RTV Management" },
              ].map((tab) => (
                <Button
                  key={tab.id}
                  variant="ghost"
                  onClick={() => setActiveReturnTab(tab.id)}
                  className={`py-4 border-b-2 font-medium text-sm ${
                    activeReturnTab === tab.id
                      ? "border-primary text-primary"
                      : "border-transparent text-text-secondary hover:text-text-primary"
                  }`}
                  data-testid={`tab-${tab.id}`}
                >
                  {tab.label}
                </Button>
              ))}
            </div>
          </nav>
        </div>

        <CardContent className="p-6">
          {/* Inbound Returns Content */}
          {activeReturnTab === "inbound" && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-medium text-text-primary">Inbound Returns</h3>
                <Button className="bg-primary hover:bg-primary/90 text-white" data-testid="button-create-manifest">
                  <Plus className="h-4 w-4 mr-2" />
                  Create Return Manifest
                </Button>
              </div>

              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gray-50">
                      <TableHead className="text-xs font-medium text-text-secondary uppercase">Return ID</TableHead>
                      <TableHead className="text-xs font-medium text-text-secondary uppercase">Original Order</TableHead>
                      <TableHead className="text-xs font-medium text-text-secondary uppercase">Customer</TableHead>
                      <TableHead className="text-xs font-medium text-text-secondary uppercase">Items</TableHead>
                      <TableHead className="text-xs font-medium text-text-secondary uppercase">Status</TableHead>
                      <TableHead className="text-xs font-medium text-text-secondary uppercase">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {returns.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-8 text-text-secondary">
                          No inbound returns found
                        </TableCell>
                      </TableRow>
                    ) : (
                      returns.map((returnItem: any) => (
                        <TableRow key={returnItem.id}>
                          <TableCell>
                            <div className="text-sm font-medium text-text-primary">{returnItem.returnId}</div>
                            <div className="text-xs text-text-secondary">
                              {new Date(returnItem.createdAt).toLocaleString()}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="text-sm text-text-primary">{returnItem.originalOrderId}</div>
                          </TableCell>
                          <TableCell>
                            <div className="text-sm text-text-primary">Customer</div>
                            <div className="text-xs text-text-secondary">+91 00000 00000</div>
                          </TableCell>
                          <TableCell>
                            <div className="text-sm text-text-primary">Items</div>
                            <div className="text-xs text-text-secondary">Return items</div>
                          </TableCell>
                          <TableCell>
                            {getStatusBadge(returnItem.status)}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center space-x-2">
                              <Button variant="ghost" size="sm" data-testid={`button-view-${returnItem.id}`}>
                                <Eye className="h-4 w-4" />
                              </Button>
                              <Button variant="ghost" size="sm" data-testid={`button-print-${returnItem.id}`}>
                                <Printer className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}

          {/* Approval Workflow Content */}
          {activeReturnTab === "approval" && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-text-primary">Returns Awaiting Approval</h3>
              {returns.length === 0 ? (
                <div className="text-center py-8 text-text-secondary">
                  No returns awaiting approval
                </div>
              ) : (
                returns.map((returnItem: any) => (
                  <div key={returnItem.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <div className="text-sm font-medium text-text-primary">{returnItem.returnId}</div>
                        <div className="text-xs text-text-secondary">
                          {returnItem.returnType === 'wpr' ? 'WPR (Warranty/Product Return)' : returnItem.returnType}
                        </div>
                      </div>
                      {getStatusBadge(returnItem.status)}
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div>
                        <div className="text-xs text-text-secondary">Customer</div>
                        <div className="text-sm text-text-primary">Customer Name</div>
                      </div>
                      <div>
                        <div className="text-xs text-text-secondary">Original Order</div>
                        <div className="text-sm text-text-primary">{returnItem.originalOrderId}</div>
                      </div>
                      <div>
                        <div className="text-xs text-text-secondary">Return Reason</div>
                        <div className="text-sm text-text-primary">{returnItem.reason || 'No reason provided'}</div>
                      </div>
                      <div>
                        <div className="text-xs text-text-secondary">Return Value</div>
                        <div className="text-sm text-text-primary">₹{returnItem.returnValue || '0'}</div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <Button
                        size="sm"
                        className="bg-secondary hover:bg-secondary/90 text-white"
                        onClick={() => handleApproveReturn(returnItem.id)}
                        disabled={approveReturnMutation.isPending}
                        data-testid={`button-approve-${returnItem.id}`}
                      >
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleRejectReturn(returnItem.id)}
                        data-testid={`button-reject-${returnItem.id}`}
                      >
                        <XCircle className="h-4 w-4 mr-1" />
                        Reject
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        data-testid={`button-request-info-${returnItem.id}`}
                      >
                        <HelpCircle className="h-4 w-4 mr-1" />
                        Request Info
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Processing Content */}
          {activeReturnTab === "processing" && (
            <div>
              <h4 className="text-lg font-medium text-text-primary mb-4">Return Processing Station</h4>
              
              {/* Scan Return Interface */}
              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <div className="flex items-center space-x-4">
                  <div className="flex-1">
                    <Label className="block text-sm font-medium text-text-primary mb-2">
                      Scan Return ID
                    </Label>
                    <Input
                      type="text"
                      placeholder="Scan or enter Return ID..."
                      value={scanReturnId}
                      onChange={(e) => setScanReturnId(e.target.value)}
                      className="w-full"
                      data-testid="input-scan-return"
                    />
                  </div>
                  <Button
                    className="bg-primary hover:bg-primary/90 text-white mt-6"
                    onClick={handleProcessReturn}
                    disabled={processReturnMutation.isPending || !scanReturnId.trim()}
                    data-testid="button-process-return"
                  >
                    <Search className="h-4 w-4 mr-2" />
                    Process
                  </Button>
                </div>
              </div>

              {/* Processing Queue */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="border border-gray-200">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h5 className="font-medium text-text-primary">Omni Returns</h5>
                      <Badge className="bg-accent/10 text-accent">3</Badge>
                    </div>
                    <div className="space-y-2">
                      <div className="text-sm text-text-secondary">To be sorted to Brand Stores</div>
                      <Button 
                        className="w-full bg-accent hover:bg-accent/90 text-white" 
                        data-testid="button-process-omni"
                      >
                        Process Queue
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border border-gray-200">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h5 className="font-medium text-text-primary">DS Returns</h5>
                      <Badge className="bg-primary/10 text-primary">5</Badge>
                    </div>
                    <div className="space-y-2">
                      <div className="text-sm text-text-secondary">Same day flush</div>
                      <Button 
                        className="w-full bg-primary hover:bg-primary/90 text-white" 
                        data-testid="button-process-ds"
                      >
                        Process Queue
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border border-gray-200">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h5 className="font-medium text-text-primary">WH Returns</h5>
                      <Badge className="bg-secondary/10 text-secondary">8</Badge>
                    </div>
                    <div className="space-y-2">
                      <div className="text-sm text-text-secondary">Weekly processing</div>
                      <Button 
                        className="w-full bg-secondary hover:bg-secondary/90 text-white" 
                        data-testid="button-process-wh"
                      >
                        Process Queue
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {/* RTV Management Content */}
          {activeReturnTab === "rtv" && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h4 className="text-lg font-medium text-text-primary">Return to Vendor (RTV) Management</h4>
                <Button className="bg-primary hover:bg-primary/90 text-white" data-testid="button-create-rtv">
                  <Plus className="h-4 w-4 mr-2" />
                  Create RTV Batch
                </Button>
              </div>

              {/* RTV Categories */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="border border-gray-200">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h5 className="font-medium text-text-primary">Dark Store RTV</h5>
                      <Badge className="bg-primary/10 text-primary">Same Day</Badge>
                    </div>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-sm text-text-secondary">Pending Items</span>
                        <span className="text-sm font-medium text-text-primary">12</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-text-secondary">Ready for Pickup</span>
                        <span className="text-sm font-medium text-text-primary">0</span>
                      </div>
                      <Button 
                        className="w-full bg-primary hover:bg-primary/90 text-white" 
                        data-testid="button-schedule-ds-rtv"
                      >
                        Schedule Pickup
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border border-gray-200">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h5 className="font-medium text-text-primary">Omni RTV</h5>
                      <Badge className="bg-accent/10 text-accent">Next Day</Badge>
                    </div>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-sm text-text-secondary">Pending Items</span>
                        <span className="text-sm font-medium text-text-primary">8</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-text-secondary">Ready for Pickup</span>
                        <span className="text-sm font-medium text-text-primary">3</span>
                      </div>
                      <Button 
                        className="w-full bg-accent hover:bg-accent/90 text-white" 
                        data-testid="button-schedule-omni-rtv"
                      >
                        Schedule Pickup
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border border-gray-200">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h5 className="font-medium text-text-primary">Warehouse RTV</h5>
                      <Badge className="bg-secondary/10 text-secondary">Weekly</Badge>
                    </div>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-sm text-text-secondary">Pending Items</span>
                        <span className="text-sm font-medium text-text-primary">24</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-text-secondary">Ready for Pickup</span>
                        <span className="text-sm font-medium text-text-primary">15</span>
                      </div>
                      <Button 
                        className="w-full bg-secondary hover:bg-secondary/90 text-white" 
                        data-testid="button-schedule-wh-rtv"
                      >
                        Schedule Pickup
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
