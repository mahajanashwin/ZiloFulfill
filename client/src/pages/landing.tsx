import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Warehouse, Package, QrCode, RotateCcw, Users, Settings } from "lucide-react";

export default function Landing() {
  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/10 via-white to-secondary/10">
      <div className="container mx-auto px-4 py-16">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="flex items-center justify-center mb-6">
            <Warehouse className="h-16 w-16 text-primary mr-4" />
            <h1 className="text-5xl font-bold text-text-primary">HMS</h1>
          </div>
          <h2 className="text-3xl font-medium text-text-primary mb-4">Hub Management System</h2>
          <p className="text-xl text-text-secondary max-w-2xl mx-auto">
            Streamlined order fulfillment workflow for quick commerce operations integrating HMS, TMS (Pidge), and WMS (UC)
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
          <Card className="shadow-material">
            <CardHeader>
              <Package className="h-12 w-12 text-primary mb-4" />
              <CardTitle>Order Management</CardTitle>
              <CardDescription>
                Complete order tracking from Medusa integration to delivery with real-time status updates
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="shadow-material">
            <CardHeader>
              <QrCode className="h-12 w-12 text-secondary mb-4" />
              <CardTitle>Smart Scanning</CardTitle>
              <CardDescription>
                Mobile-optimized scanning interface for tracking IDs with order context and progress tracking
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="shadow-material">
            <CardHeader>
              <RotateCcw className="h-12 w-12 text-accent mb-4" />
              <CardTitle>Return Management</CardTitle>
              <CardDescription>
                Comprehensive return workflow including approval, processing, and RTV scheduling
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="shadow-material">
            <CardHeader>
              <Users className="h-12 w-12 text-primary mb-4" />
              <CardTitle>User Management</CardTitle>
              <CardDescription>
                Role-based access control for Scanner, Packer, Dispatcher, Manager, Admin, and CC roles
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="shadow-material">
            <CardHeader>
              <Package className="h-12 w-12 text-secondary mb-4" />
              <CardTitle>Bin Management</CardTitle>
              <CardDescription>
                Efficient bin assignment, packing workflow, and label generation for streamlined operations
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="shadow-material">
            <CardHeader>
              <Settings className="h-12 w-12 text-accent mb-4" />
              <CardTitle>Integration Hub</CardTitle>
              <CardDescription>
                Seamless integration with Pidge TMS and Medusa OMS for complete workflow automation
              </CardDescription>
            </CardHeader>
          </Card>
        </div>

        {/* Login Section */}
        <div className="text-center">
          <Card className="max-w-md mx-auto shadow-material-lg">
            <CardHeader>
              <CardTitle>Access HMS Dashboard</CardTitle>
              <CardDescription>
                Sign in to manage orders, scan items, and track deliveries
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button 
                onClick={handleLogin} 
                className="w-full bg-primary hover:bg-primary/90 text-white"
                data-testid="button-login"
              >
                Sign In to Continue
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
