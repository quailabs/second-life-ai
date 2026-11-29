import { Link, useLocation } from "wouter";
import { BatteryCharging, LayoutDashboard, LineChart, List, PlusCircle, TrendingUp, Recycle } from "lucide-react";
import { cn } from "@/lib/utils";

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const [location] = useLocation();

  const navigation = [
    { name: "Dashboard", href: "/", icon: LayoutDashboard },
    { name: "Nueva Simulación", href: "/simulacion", icon: PlusCircle },
    { name: "Simulaciones", href: "/simulaciones", icon: List },
    { name: "Análisis de Sensibilidad", href: "/sensibilidad", icon: TrendingUp },
    { name: "Second-life Assessment", href: "/second-life", icon: Recycle },
    { name: "Escenarios", href: "/escenarios", icon: LineChart },
  ];

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Sidebar */}
      <div className="hidden md:flex md:flex-shrink-0">
        <div className="flex flex-col w-64 border-r bg-card">
          <div className="flex items-center justify-center h-16 border-b px-4">
            <BatteryCharging className="h-6 w-6 text-primary mr-2" />
            <span className="text-lg font-bold tracking-tight text-foreground">SECOND LIFE AI</span>
          </div>
          <div className="flex flex-col flex-1 overflow-y-auto">
            <nav className="flex-1 px-2 py-4 space-y-1">
              {navigation.map((item) => {
                const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={cn(
                      isActive ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground",
                      "group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors"
                    )}
                  >
                    <item.icon
                      className={cn(
                        isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground",
                        "mr-3 flex-shrink-0 h-5 w-5"
                      )}
                      aria-hidden="true"
                    />
                    {item.name}
                  </Link>
                );
              })}
            </nav>
          </div>
          <div className="p-4 border-t text-xs text-muted-foreground">
            QuAI Labs · RENEW-BOOSTER PoC
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="flex flex-col flex-1 overflow-hidden">
        <main className="flex-1 relative overflow-y-auto focus:outline-none">
          <div className="py-6 px-4 sm:px-6 lg:px-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
