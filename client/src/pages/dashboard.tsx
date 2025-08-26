import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import Header from "@/components/layout/Header";
import TabNavigation from "@/components/layout/TabNavigation";
import OrdersTab from "@/components/orders/OrdersTab";
import ScanningTab from "@/components/scanning/ScanningTab";
import BinsTab from "@/components/bins/BinsTab";
import ReturnsTab from "@/components/returns/ReturnsTab";
import UserManagementTab from "@/components/users/UserManagementTab";
import ConfigurationTab from "@/components/config/ConfigurationTab";
import { useState } from "react";

export default function Dashboard() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading, user } = useAuth();
  const [activeTab, setActiveTab] = useState("orders");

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

  const renderTabContent = () => {
    switch (activeTab) {
      case "orders":
        return <OrdersTab />;
      case "scanning":
        return <ScanningTab />;
      case "bins":
        return <BinsTab />;
      case "returns":
        return <ReturnsTab />;
      case "users":
        return <UserManagementTab />;
      case "config":
        return <ConfigurationTab />;
      default:
        return <OrdersTab />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header user={user} />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <TabNavigation 
          activeTab={activeTab} 
          setActiveTab={setActiveTab}
          userRole={user.role || "scanner"}
        />
        
        {renderTabContent()}
      </div>
    </div>
  );
}
