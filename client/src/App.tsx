import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/use-auth";
import { useEffect } from "react";
import { Loader2 } from "lucide-react";

import Login from "@/pages/Login";
import ManagerDashboard from "@/pages/ManagerDashboard";
import AccountantDashboard from "@/pages/AccountantDashboard";
import AdminDashboard from "@/pages/AdminDashboard";
import CreateReport from "@/pages/CreateReport";
import Approvals from "@/pages/Approvals";
import Reports from "@/pages/Reports";
import NotFound from "@/pages/not-found";

// Protected Route Wrapper
function ProtectedRoute({ 
  component: Component, 
  allowedRoles = [] 
}: { 
  component: React.ComponentType<any>, 
  allowedRoles?: string[] 
}) {
  const { user, isLoading } = useAuth();
  const [_, setLocation] = useLocation();

  useEffect(() => {
    if (!isLoading && !user) {
      setLocation("/login");
    } else if (!isLoading && user && allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
      // Redirect based on actual role if trying to access unauthorized page
      if (user.role === "manager") setLocation("/station-dashboard");
      else if (["admin", "ceo"].includes(user.role)) setLocation("/admin-dashboard");
      else setLocation("/");
    }
  }, [user, isLoading, setLocation, allowedRoles]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) return null;

  return <Component />;
}

function Router() {
  const { user, isLoading } = useAuth();
  
  if (isLoading) return null;

  return (
    <Switch>
      <Route path="/login" component={Login} />
      
      {/* Manager Routes */}
      <Route path="/station-dashboard">
        <ProtectedRoute component={ManagerDashboard} allowedRoles={["manager"]} />
      </Route>
      <Route path="/create-report">
        <ProtectedRoute component={CreateReport} allowedRoles={["manager"]} />
      </Route>

      {/* Accountant Routes */}
      <Route path="/accountant-dashboard">
        <ProtectedRoute component={AccountantDashboard} allowedRoles={["accountant"]} />
      </Route>
      <Route path="/approvals">
        <ProtectedRoute component={Approvals} allowedRoles={["accountant"]} />
      </Route>

      {/* Admin Routes */}
      <Route path="/admin-dashboard">
        <ProtectedRoute component={AdminDashboard} allowedRoles={["admin", "ceo"]} />
      </Route>
      
      {/* Shared Routes */}
      <Route path="/reports">
        <ProtectedRoute component={Reports} />
      </Route>

      {/* Root redirect */}
      <Route path="/">
        {() => {
           if (user?.role === "manager") return <ManagerDashboard />;
           if (user?.role === "accountant") return <AccountantDashboard />;
           if (["admin", "ceo"].includes(user?.role || "")) return <AdminDashboard />;
           return <Login />;
        }}
      </Route>
      
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
