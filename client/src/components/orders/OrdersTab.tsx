import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Clock, 
  PackageOpen, 
  Truck, 
  Check, 
  ChevronRight,
  ChevronDown,
  Search,
  Eye,
  ArrowUp,
  ArrowDown
} from "lucide-react";

export default function OrdersTab() {
  const [searchTerm, setSearchTerm] = useState("");
  const [sourceFilter, setSourceFilter] = useState("all");
  const [expandedOrders, setExpandedOrders] = useState<Set<string>>(new Set());

  // Fetch orders data
  const { data: orders = [], isLoading } = useQuery({
    queryKey: ["/api/orders"],
  });

  // Fetch order stats
  const { data: stats } = useQuery({
    queryKey: ["/api/analytics/order-stats"],
  });

  const toggleOrderExpansion = (orderId: string) => {
    const newExpanded = new Set(expandedOrders);
    if (newExpanded.has(orderId)) {
      newExpanded.delete(orderId);
    } else {
      newExpanded.add(orderId);
    }
    setExpandedOrders(newExpanded);
  };

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { variant: any; icon: any; text: string }> = {
      pending: { variant: "secondary", icon: Clock, text: "Pending" },
      awaiting_items: { variant: "outline", icon: Clock, text: "Awaiting Items" },
      ready_to_pack: { variant: "default", icon: PackageOpen, text: "Ready to Pack" },
      packed: { variant: "default", icon: Check, text: "Packed" },
      out_for_delivery: { variant: "default", icon: Truck, text: "Out for Delivery" },
      delivered: { variant: "default", icon: Check, text: "Delivered" },
    };

    const config = statusConfig[status] || statusConfig.pending;
    const Icon = config.icon;
    
    return (
      <Badge variant={config.variant} className="inline-flex items-center">
        <Icon className="h-3 w-3 mr-1" />
        {config.text}
      </Badge>
    );
  };

  const getSourceBadge = (fulfillmentType: string) => {
    const sourceConfig: Record<string, { className: string; text: string }> = {
      dark_store: { className: "bg-primary/10 text-primary", text: "Dark Store" },
      omni: { className: "bg-accent/10 text-accent", text: "Omni Channel" },
      mixed: { className: "bg-secondary/10 text-secondary", text: "Mixed" },
    };

    const config = sourceConfig[fulfillmentType] || sourceConfig.mixed;
    
    return (
      <Badge className={config.className}>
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
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="shadow-material">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-text-secondary text-sm font-medium">Pending Orders</p>
                <p className="text-2xl font-bold text-text-primary">{stats?.pendingOrders || 0}</p>
              </div>
              <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center">
                <Clock className="text-accent h-6 w-6" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <ArrowUp className="text-secondary h-4 w-4 mr-1" />
              <span className="text-secondary">12%</span>
              <span className="text-text-secondary ml-2">vs yesterday</span>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-material">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-text-secondary text-sm font-medium">Ready to Pack</p>
                <p className="text-2xl font-bold text-text-primary">{stats?.readyToPack || 0}</p>
              </div>
              <div className="w-12 h-12 bg-secondary/10 rounded-lg flex items-center justify-center">
                <PackageOpen className="text-secondary h-6 w-6" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <ArrowUp className="text-secondary h-4 w-4 mr-1" />
              <span className="text-secondary">8%</span>
              <span className="text-text-secondary ml-2">vs yesterday</span>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-material">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-text-secondary text-sm font-medium">Out for Delivery</p>
                <p className="text-2xl font-bold text-text-primary">{stats?.outForDelivery || 0}</p>
              </div>
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                <Truck className="text-primary h-6 w-6" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <ArrowDown className="text-error h-4 w-4 mr-1" />
              <span className="text-error">3%</span>
              <span className="text-text-secondary ml-2">vs yesterday</span>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-material">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-text-secondary text-sm font-medium">Delivered Today</p>
                <p className="text-2xl font-bold text-text-primary">{stats?.deliveredToday || 0}</p>
              </div>
              <div className="w-12 h-12 bg-secondary/10 rounded-lg flex items-center justify-center">
                <Check className="text-secondary h-6 w-6" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <ArrowUp className="text-secondary h-4 w-4 mr-1" />
              <span className="text-secondary">24%</span>
              <span className="text-text-secondary ml-2">vs yesterday</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Orders List */}
      <Card className="shadow-material">
        <CardHeader className="border-b border-gray-200">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-medium text-text-primary">
              Order Management
            </CardTitle>
            <div className="flex items-center space-x-4">
              <div className="relative">
                <Input
                  type="text"
                  placeholder="Search orders..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 w-64"
                  data-testid="input-search-orders"
                />
                <Search className="absolute left-3 top-3 h-4 w-4 text-text-secondary" />
              </div>
              <Select value={sourceFilter} onValueChange={setSourceFilter}>
                <SelectTrigger className="w-40" data-testid="select-source-filter">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Sources</SelectItem>
                  <SelectItem value="dark_store">Dark Store</SelectItem>
                  <SelectItem value="omni">Omni Channel</SelectItem>
                  <SelectItem value="mixed">Mixed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50">
                  <TableHead className="text-xs font-medium text-text-secondary uppercase">
                    Order ID
                  </TableHead>
                  <TableHead className="text-xs font-medium text-text-secondary uppercase">
                    Customer
                  </TableHead>
                  <TableHead className="text-xs font-medium text-text-secondary uppercase">
                    Items
                  </TableHead>
                  <TableHead className="text-xs font-medium text-text-secondary uppercase">
                    Source
                  </TableHead>
                  <TableHead className="text-xs font-medium text-text-secondary uppercase">
                    Status
                  </TableHead>
                  <TableHead className="text-xs font-medium text-text-secondary uppercase">
                    Progress
                  </TableHead>
                  <TableHead className="text-xs font-medium text-text-secondary uppercase">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((order: any) => (
                  <>
                    <TableRow 
                      key={order.id} 
                      className="hover:bg-gray-50 cursor-pointer"
                      data-testid={`order-row-${order.id}`}
                    >
                      <TableCell>
                        <div className="flex items-center">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => toggleOrderExpansion(order.id)}
                            className="mr-3 p-1"
                            data-testid={`button-expand-${order.id}`}
                          >
                            {expandedOrders.has(order.id) ? (
                              <ChevronDown className="h-4 w-4" />
                            ) : (
                              <ChevronRight className="h-4 w-4" />
                            )}
                          </Button>
                          <div>
                            <div className="text-sm font-medium text-text-primary">
                              {order.id}
                            </div>
                            <div className="text-xs text-text-secondary">
                              {new Date(order.createdAt).toLocaleString()}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="text-sm text-text-primary">{order.customerName}</div>
                          <div className="text-xs text-text-secondary">{order.customerPhone}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <span className="text-sm text-text-primary">{order.totalItems}</span>
                          <span className="text-xs text-text-secondary">units</span>
                          {order.fulfillmentType === 'mixed' && (
                            <Badge className="bg-accent/10 text-accent text-xs">omni</Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        {getSourceBadge(order.fulfillmentType)}
                      </TableCell>
                      <TableCell>
                        {getStatusBadge(order.status)}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <Progress 
                            value={(order.scannedItems / order.totalItems) * 100} 
                            className="w-16 h-2"
                          />
                          <span className="text-xs text-text-secondary">
                            {order.scannedItems}/{order.totalItems}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <Button
                            size="sm"
                            disabled={order.scannedItems < order.totalItems}
                            className="text-xs"
                            data-testid={`button-assign-rider-${order.id}`}
                          >
                            <Truck className="h-3 w-3 mr-1" />
                            Assign Rider
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            data-testid={`button-view-${order.id}`}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>

                    {/* Expandable Order Details */}
                    {expandedOrders.has(order.id) && (
                      <TableRow className="bg-gray-50">
                        <TableCell colSpan={7}>
                          <div className="py-4 space-y-3">
                            <h4 className="text-sm font-medium text-text-primary">Order Items</h4>
                            {order.items?.map((item: any, index: number) => (
                              <div 
                                key={item.id || index}
                                className="flex items-center justify-between p-3 bg-white rounded border"
                                data-testid={`order-item-${item.id || index}`}
                              >
                                <div className="flex items-center space-x-3">
                                  <div className="w-10 h-10 bg-gray-200 rounded-lg flex items-center justify-center">
                                    <Package className="h-5 w-5 text-text-secondary" />
                                  </div>
                                  <div>
                                    <div className="text-sm font-medium text-text-primary">
                                      {item.productName}
                                    </div>
                                    <div className="text-xs text-text-secondary">
                                      SKU: {item.sku}
                                    </div>
                                    <div className="text-xs text-text-secondary">
                                      Tracking: {item.trackingId || 'Pending'}
                                    </div>
                                  </div>
                                </div>
                                <div className="flex items-center space-x-4">
                                  <Badge className={
                                    item.source === 'dark_store' 
                                      ? "bg-primary/10 text-primary"
                                      : "bg-accent/10 text-accent"
                                  }>
                                    {item.source === 'dark_store' ? 'Dark Store' : 'Brand Store'}
                                  </Badge>
                                  <div className="flex items-center">
                                    {item.isScanned ? (
                                      <>
                                        <Check className="h-4 w-4 text-secondary mr-2" />
                                        <span className="text-sm text-secondary">Scanned</span>
                                      </>
                                    ) : (
                                      <>
                                        <Clock className="h-4 w-4 text-accent mr-2" />
                                        <span className="text-sm text-accent">Pending</span>
                                      </>
                                    )}
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </TableCell>
                      </TableRow>
                    )}
                  </>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          <div className="px-6 py-4 border-t border-gray-200">
            <div className="flex items-center justify-between">
              <div className="text-sm text-text-secondary">
                Showing 1 to {orders.length} of {orders.length} orders
              </div>
              <div className="flex items-center space-x-2">
                <Button variant="outline" size="sm" disabled>
                  Previous
                </Button>
                <Button variant="default" size="sm" className="bg-primary text-white">
                  1
                </Button>
                <Button variant="outline" size="sm">
                  Next
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
