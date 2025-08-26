import { Button } from "@/components/ui/button";
import { 
  Package, 
  QrCode, 
  Archive, 
  RotateCcw, 
  Users, 
  Settings 
} from "lucide-react";

interface TabNavigationProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  userRole: string;
}

interface Tab {
  id: string;
  label: string;
  icon: any;
  allowedRoles: string[];
}

const tabs: Tab[] = [
  {
    id: "orders",
    label: "Orders",
    icon: Package,
    allowedRoles: ["scanner", "packer", "dispatcher", "manager", "admin", "cc"],
  },
  {
    id: "scanning", 
    label: "Scanning",
    icon: QrCode,
    allowedRoles: ["scanner", "packer", "manager", "admin"],
  },
  {
    id: "bins",
    label: "Bins", 
    icon: Archive,
    allowedRoles: ["packer", "dispatcher", "manager", "admin"],
  },
  {
    id: "returns",
    label: "Returns",
    icon: RotateCcw,
    allowedRoles: ["dispatcher", "manager", "admin", "cc"],
  },
  {
    id: "users",
    label: "Users",
    icon: Users,
    allowedRoles: ["manager", "admin"],
  },
  {
    id: "config",
    label: "Config",
    icon: Settings,
    allowedRoles: ["admin"],
  },
];

export default function TabNavigation({ activeTab, setActiveTab, userRole }: TabNavigationProps) {
  const allowedTabs = tabs.filter(tab => tab.allowedRoles.includes(userRole));

  return (
    <div className="mb-6">
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {allowedTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            
            return (
              <Button
                key={tab.id}
                variant="ghost"
                onClick={() => setActiveTab(tab.id)}
                className={`py-2 px-1 border-b-2 font-medium text-sm transition-colors ${
                  isActive
                    ? "border-primary text-primary"
                    : "border-transparent text-text-secondary hover:text-text-primary hover:border-gray-300"
                }`}
                data-testid={`tab-${tab.id}`}
              >
                <Icon className="h-4 w-4 mr-2" />
                {tab.label}
              </Button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
