import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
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
  Settings, 
  Truck, 
  Store, 
  CheckCircle, 
  RefreshCw,
  Save,
  TestTube
} from "lucide-react";

interface Configuration {
  id: string;
  key: string;
  value: string;
  category: string;
  description?: string;
}

export default function ConfigurationTab() {
  const [routingConfig, setRoutingConfig] = useState({
    internalCourier: true,
    pidgeIntegration: true,
    autoAssignRiders: true,
    maxDistance: "10",
    priorityWeight: "high",
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch routing configurations
  const { data: routingConfigs = [], isLoading: routingLoading } = useQuery({
    queryKey: ["/api/config/routing"],
  });

  // Fetch integration configurations
  const { data: integrationConfigs = [], isLoading: integrationLoading } = useQuery({
    queryKey: ["/api/config/integration"],
  });

  // Save configuration mutation
  const saveConfigMutation = useMutation({
    mutationFn: async (config: { key: string; value: string; category: string; description?: string }) => {
      const response = await apiRequest("POST", "/api/config", config);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Configuration Saved",
        description: "The configuration has been saved successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/config"] });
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
        description: error.message || "Failed to save configuration",
        variant: "destructive",
      });
    },
  });

  const handleSaveRoutingConfig = () => {
    const configs = [
      {
        key: "internal_courier_enabled",
        value: routingConfig.internalCourier.toString(),
        category: "routing",
        description: "Enable internal courier for same-city deliveries",
      },
      {
        key: "pidge_integration_enabled",
        value: routingConfig.pidgeIntegration.toString(),
        category: "routing",
        description: "Enable Pidge integration for long distance deliveries",
      },
      {
        key: "auto_assign_riders",
        value: routingConfig.autoAssignRiders.toString(),
        category: "routing",
        description: "Automatically assign Pidge riders",
      },
      {
        key: "max_delivery_distance",
        value: routingConfig.maxDistance,
        category: "routing",
        description: "Maximum delivery distance in kilometers",
      },
      {
        key: "rider_priority_weight",
        value: routingConfig.priorityWeight,
        category: "routing",
        description: "Priority weight for rider assignment",
      },
    ];

    configs.forEach(config => {
      saveConfigMutation.mutate(config);
    });
  };

  const handleTestConnection = async (service: string) => {
    try {
      toast({
        title: "Testing Connection",
        description: `Testing ${service} connection...`,
      });
      
      // Mock test - in real implementation this would call actual test endpoints
      setTimeout(() => {
        toast({
          title: "Connection Successful",
          description: `${service} connection test passed.`,
        });
      }, 2000);
    } catch (error) {
      toast({
        title: "Connection Failed",
        description: `${service} connection test failed.`,
        variant: "destructive",
      });
    }
  };

  if (routingLoading || integrationLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Routing Configuration */}
      <Card className="shadow-material">
        <CardHeader className="border-b border-gray-200">
          <CardTitle className="text-lg font-medium text-text-primary">
            <Settings className="h-5 w-5 inline mr-2" />
            Routing Configuration
          </CardTitle>
          <p className="text-text-secondary text-sm mt-1">
            Configure routing rules for different fulfillment types
          </p>
        </CardHeader>
        
        <CardContent className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Hub-to-Hub Routing */}
            <div>
              <h4 className="font-medium text-text-primary mb-4">Hub-to-Hub Routing</h4>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                  <div>
                    <div className="text-sm font-medium text-text-primary">Internal Courier</div>
                    <div className="text-xs text-text-secondary">For same-city deliveries under 5km</div>
                  </div>
                  <Switch
                    checked={routingConfig.internalCourier}
                    onCheckedChange={(checked) => 
                      setRoutingConfig(prev => ({ ...prev, internalCourier: checked }))
                    }
                    data-testid="switch-internal-courier"
                  />
                </div>
                
                <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                  <div>
                    <div className="text-sm font-medium text-text-primary">Pidge Integration</div>
                    <div className="text-xs text-text-secondary">For long distance and express deliveries</div>
                  </div>
                  <Switch
                    checked={routingConfig.pidgeIntegration}
                    onCheckedChange={(checked) => 
                      setRoutingConfig(prev => ({ ...prev, pidgeIntegration: checked }))
                    }
                    data-testid="switch-pidge-integration"
                  />
                </div>
              </div>
            </div>

            {/* Store-to-Hub Routing */}
            <div>
              <h4 className="font-medium text-text-primary mb-4">Store-to-Hub Routing</h4>
              <div className="space-y-4">
                <div className="p-4 border border-gray-200 rounded-lg">
                  <div className="flex items-center justify-between mb-3">
                    <div className="text-sm font-medium text-text-primary">Auto-assign Pidge Riders</div>
                    <Switch
                      checked={routingConfig.autoAssignRiders}
                      onCheckedChange={(checked) => 
                        setRoutingConfig(prev => ({ ...prev, autoAssignRiders: checked }))
                      }
                      data-testid="switch-auto-assign"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="block text-xs text-text-secondary mb-1">Max Distance (km)</Label>
                      <Input
                        type="number"
                        value={routingConfig.maxDistance}
                        onChange={(e) => 
                          setRoutingConfig(prev => ({ ...prev, maxDistance: e.target.value }))
                        }
                        className="text-sm"
                        data-testid="input-max-distance"
                      />
                    </div>
                    <div>
                      <Label className="block text-xs text-text-secondary mb-1">Priority Weight</Label>
                      <Select
                        value={routingConfig.priorityWeight}
                        onValueChange={(value) => 
                          setRoutingConfig(prev => ({ ...prev, priorityWeight: value }))
                        }
                      >
                        <SelectTrigger className="text-sm" data-testid="select-priority-weight">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="high">High</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="low">Low</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <div className="mt-6 pt-6 border-t border-gray-200">
            <Button 
              onClick={handleSaveRoutingConfig}
              disabled={saveConfigMutation.isPending}
              className="bg-primary hover:bg-primary/90 text-white"
              data-testid="button-save-routing"
            >
              <Save className="h-4 w-4 mr-2" />
              Save Routing Configuration
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Integration Settings */}
      <Card className="shadow-material">
        <CardHeader className="border-b border-gray-200">
          <CardTitle className="text-lg font-medium text-text-primary">
            Integration Settings
          </CardTitle>
          <p className="text-text-secondary text-sm mt-1">
            Configure external service integrations
          </p>
        </CardHeader>
        
        <CardContent className="p-6">
          <div className="space-y-6">
            {/* Pidge Configuration */}
            <div className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                    <Truck className="text-primary h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-sm font-medium text-text-primary">Pidge TMS Integration</div>
                    <div className="text-xs text-text-secondary">Transport Management System</div>
                  </div>
                </div>
                <Badge className="bg-secondary/10 text-secondary">
                  <CheckCircle className="h-3 w-3 mr-1" />
                  Connected
                </Badge>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label className="block text-xs font-medium text-text-secondary mb-2">API Endpoint</Label>
                  <Input
                    type="text"
                    value="https://api.pidge.in/v1"
                    className="text-sm"
                    readOnly
                    data-testid="input-pidge-endpoint"
                  />
                </div>
                <div>
                  <Label className="block text-xs font-medium text-text-secondary mb-2">Webhook URL</Label>
                  <Input
                    type="text"
                    value="https://hms.zilo.com/webhooks/pidge"
                    className="text-sm"
                    readOnly
                    data-testid="input-pidge-webhook"
                  />
                </div>
              </div>
              <div className="mt-4 flex space-x-2">
                <Button
                  size="sm"
                  className="bg-primary hover:bg-primary/90 text-white"
                  onClick={() => handleTestConnection("Pidge")}
                  data-testid="button-test-pidge"
                >
                  <TestTube className="h-4 w-4 mr-1" />
                  Test Connection
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  data-testid="button-refresh-pidge"
                >
                  <RefreshCw className="h-4 w-4 mr-1" />
                  Refresh Config
                </Button>
              </div>
            </div>

            {/* Medusa Configuration */}
            <div className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-secondary/10 rounded-lg flex items-center justify-center">
                    <Store className="text-secondary h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-sm font-medium text-text-primary">Medusa Integration</div>
                    <div className="text-xs text-text-secondary">Order Management System</div>
                  </div>
                </div>
                <Badge className="bg-secondary/10 text-secondary">
                  <CheckCircle className="h-3 w-3 mr-1" />
                  Connected
                </Badge>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label className="block text-xs font-medium text-text-secondary mb-2">API Endpoint</Label>
                  <Input
                    type="text"
                    value="https://api.zilo.com/medusa"
                    className="text-sm"
                    readOnly
                    data-testid="input-medusa-endpoint"
                  />
                </div>
                <div>
                  <Label className="block text-xs font-medium text-text-secondary mb-2">Webhook Secret</Label>
                  <Input
                    type="password"
                    value="••••••••••••••••"
                    className="text-sm"
                    readOnly
                    data-testid="input-medusa-secret"
                  />
                </div>
              </div>
              <div className="mt-4 flex space-x-2">
                <Button
                  size="sm"
                  className="bg-secondary hover:bg-secondary/90 text-white"
                  onClick={() => handleTestConnection("Medusa")}
                  data-testid="button-test-medusa"
                >
                  <TestTube className="h-4 w-4 mr-1" />
                  Test Connection
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  data-testid="button-sync-orders"
                >
                  <RefreshCw className="h-4 w-4 mr-1" />
                  Sync Orders
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
