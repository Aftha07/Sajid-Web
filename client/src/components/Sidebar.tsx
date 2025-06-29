import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { 
  Home, 
  FileText, 
  Receipt, 
  BarChart3, 
  Tag, 
  Plus, 
  Upload 
} from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { cn } from "@/lib/utils";

export function Sidebar() {
  const [location] = useLocation();
  const { t } = useLanguage();

  const navigationItems = [
    { href: "/", icon: Home, label: t('Overview') },
    { href: "/invoices", icon: FileText, label: t('Invoices') },
    { href: "/expenses", icon: Receipt, label: t('Expenses') },
    { href: "/reports", icon: BarChart3, label: t('Reports') },
    { href: "/zatca", icon: Tag, label: t('ZATCA Compliance') },
  ];

  return (
    <aside className="w-64 bg-white border-r border-gray-200 min-h-screen slide-in-left">
      <nav className="p-6">
        <ul className="space-y-2">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.href;
            
            return (
              <li key={item.href}>
                <Link href={item.href}>
                  <a
                    className={cn(
                      "flex items-center space-x-3 px-4 py-3 rounded-lg transition-all",
                      isActive 
                        ? "bg-blue-50 text-primary" 
                        : "text-gray-700 hover:bg-gray-100"
                    )}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{item.label}</span>
                  </a>
                </Link>
              </li>
            );
          })}
        </ul>

        {/* Quick Actions */}
        <div className="mt-8">
          <h3 className="text-xs font-semibold text-gray-400 uppercase mb-3">
            {t('Quick Actions')}
          </h3>
          <div className="space-y-2">
            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-start text-gray-600 hover:bg-gray-100"
            >
              <Plus className="w-4 h-4 mr-3" />
              {t('New Invoice')}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-start text-gray-600 hover:bg-gray-100"
            >
              <Upload className="w-4 h-4 mr-3" />
              {t('Import Data')}
            </Button>
          </div>
        </div>
      </nav>
    </aside>
  );
}
