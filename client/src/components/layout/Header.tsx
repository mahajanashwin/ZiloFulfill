import { Bell, Warehouse } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { User } from "@shared/schema";

interface HeaderProps {
  user: User;
}

export default function Header({ user }: HeaderProps) {
  const getInitials = (firstName?: string | null, lastName?: string | null) => {
    const first = firstName?.charAt(0) || "";
    const last = lastName?.charAt(0) || "";
    return (first + last).toUpperCase() || "U";
  };

  const getRoleDisplayName = (role: string) => {
    const roleMap: Record<string, string> = {
      scanner: "Scanner",
      packer: "Packer", 
      dispatcher: "Dispatcher",
      manager: "Hub Manager",
      admin: "Administrator",
      cc: "Customer Care",
    };
    return roleMap[role] || role;
  };

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-4">
            <div className="flex-shrink-0">
              <Warehouse className="text-primary text-2xl h-8 w-8" />
            </div>
            <div>
              <h1 className="text-xl font-medium text-text-primary">HMS Dashboard</h1>
              <p className="text-sm text-text-secondary">Hub Management System</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="icon"
              className="relative text-gray-600 hover:text-primary"
              data-testid="button-notifications"
            >
              <Bell className="h-5 w-5" />
              <span className="absolute -top-1 -right-1 bg-error text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                3
              </span>
            </Button>
            
            <div className="flex items-center space-x-3">
              <div className="text-right">
                <p className="text-sm font-medium text-text-primary">
                  {user.firstName} {user.lastName}
                </p>
                <p className="text-xs text-text-secondary">
                  {getRoleDisplayName(user.role || "scanner")}
                </p>
              </div>
              <Button
                variant="ghost"
                onClick={handleLogout}
                className="w-8 h-8 bg-primary rounded-full flex items-center justify-center hover:bg-primary/90"
                data-testid="button-user-menu"
              >
                <span className="text-white text-sm font-medium">
                  {getInitials(user.firstName, user.lastName)}
                </span>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
