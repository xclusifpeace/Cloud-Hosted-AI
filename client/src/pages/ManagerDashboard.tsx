import { Layout } from "@/components/Layout";
import { useDashboardStats } from "@/hooks/use-dashboard";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, TrendingUp, TrendingDown, AlertTriangle, Fuel, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { formatCurrency } from "@/lib/utils";
import stationImage from '@assets/stock_images/modern_gas_station_e_36cb1ab5.jpg';

export default function ManagerDashboard() {
  const { user } = useAuth();
  const { data: stats, isLoading } = useDashboardStats(user?.stationId || undefined);

  // Mock chart data - in real app, this would come from the API
  const chartData = [
    { name: 'Mon', sales: 4000, expenses: 2400 },
    { name: 'Tue', sales: 3000, expenses: 1398 },
    { name: 'Wed', sales: 2000, expenses: 9800 },
    { name: 'Thu', sales: 2780, expenses: 3908 },
    { name: 'Fri', sales: 1890, expenses: 4800 },
    { name: 'Sat', sales: 2390, expenses: 3800 },
    { name: 'Sun', sales: 3490, expenses: 4300 },
  ];

  if (isLoading) {
    return (
      <Layout title="Dashboard">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-32 w-full rounded-xl" />)}
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="Station Dashboard">
      <div className="space-y-10">
        {/* Hero Section */}
        <div className="relative h-[300px] w-full rounded-3xl overflow-hidden group shadow-2xl">
          <img 
            src={stationImage} 
            alt="Station Header" 
            className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent flex flex-col justify-end p-10">
            <div className="max-w-2xl">
              <h2 className="text-4xl font-black text-white mb-2 uppercase tracking-tighter">Expanse {user?.stationId ? `Station #${user.stationId}` : 'Main Center'}</h2>
              <p className="text-white/80 text-lg font-medium">Real-time inventory management and sales tracking for Nigeria's leading fuel distributor.</p>
            </div>
          </div>
        </div>

        {/* Quick Stats Row */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Card className="dashboard-card border-l-8 border-l-primary group">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Total Sales</CardTitle>
              <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors duration-300">
                <Fuel className="h-5 w-5" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-black font-display text-primary">{formatCurrency(stats?.totalSales || 0)}</div>
              <div className="flex items-center gap-1 mt-2 text-xs font-bold text-emerald-600 bg-emerald-50 w-fit px-2 py-1 rounded-md">
                <TrendingUp className="h-3 w-3" />
                +20.1% vs last month
              </div>
            </CardContent>
          </Card>
          
          <Card className="dashboard-card border-l-8 border-l-destructive group">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Total Expenses</CardTitle>
              <div className="h-10 w-10 rounded-xl bg-destructive/10 flex items-center justify-center text-destructive group-hover:bg-destructive group-hover:text-white transition-colors duration-300">
                <TrendingDown className="h-5 w-5" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-black font-display text-destructive">{formatCurrency(stats?.totalExpenses || 0)}</div>
              <div className="flex items-center gap-1 mt-2 text-xs font-bold text-amber-600 bg-amber-50 w-fit px-2 py-1 rounded-md">
                <TrendingUp className="h-3 w-3" />
                +4.5% vs last month
              </div>
            </CardContent>
          </Card>
          
          <Card className="dashboard-card border-l-8 border-l-emerald-500 group">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Net Profit</CardTitle>
              <div className="h-10 w-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-500 group-hover:bg-emerald-500 group-hover:text-white transition-colors duration-300">
                <TrendingUp className="h-5 w-5" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-black font-display text-emerald-600">{formatCurrency(stats?.netProfit || 0)}</div>
              <div className="flex items-center gap-1 mt-2 text-xs font-bold text-emerald-600 bg-emerald-50 w-fit px-2 py-1 rounded-md">
                <TrendingUp className="h-3 w-3" />
                +12.2% vs last month
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
          {/* Main Chart */}
          <Card className="col-span-4 dashboard-card overflow-visible">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-xl font-black uppercase tracking-tighter">Weekly Revenue</CardTitle>
                <p className="text-sm text-muted-foreground">Comparative analysis of sales vs expenses</p>
              </div>
              <Button variant="outline" size="sm" className="font-bold">
                Detailed Report <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent className="pl-2">
              <div className="h-[350px] w-full mt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="hsl(var(--muted-foreground)/0.1)" />
                    <XAxis 
                      dataKey="name" 
                      stroke="hsl(var(--muted-foreground))" 
                      fontSize={11} 
                      fontWeight="bold"
                      tickLine={false} 
                      axisLine={false} 
                      dy={10}
                    />
                    <YAxis 
                      stroke="hsl(var(--muted-foreground))" 
                      fontSize={11} 
                      fontWeight="bold"
                      tickLine={false} 
                      axisLine={false} 
                      tickFormatter={(value) => `₦${value/1000}k`} 
                      dx={-10}
                    />
                    <Tooltip 
                      cursor={{fill: 'hsl(var(--muted)/0.3)'}}
                      contentStyle={{ 
                        borderRadius: '16px', 
                        border: 'none', 
                        backgroundColor: 'hsl(var(--card))',
                        boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.25)',
                        padding: '16px'
                      }}
                      itemStyle={{ fontWeight: 'bold' }}
                      formatter={(value: any) => [formatCurrency(value), '']}
                    />
                    <Bar dataKey="sales" fill="hsl(var(--primary))" radius={[8, 8, 0, 0]} barSize={35} />
                    <Bar dataKey="expenses" fill="hsl(var(--destructive))" radius={[8, 8, 0, 0]} barSize={35} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Action & Alerts */}
          <div className="col-span-3 space-y-6">
            <Card className="dashboard-card bg-primary text-primary-foreground border-none overflow-hidden relative group">
              <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform duration-500">
                <Plus className="h-32 w-32" />
              </div>
              <CardHeader className="relative z-10">
                <CardTitle className="text-2xl font-black uppercase tracking-tighter text-primary-foreground">Daily Operations</CardTitle>
              </CardHeader>
              <CardContent className="relative z-10">
                <p className="mb-8 text-primary-foreground/80 font-medium leading-relaxed">
                  Record today's sales transactions, operational expenses, and reconcile physical inventory levels.
                </p>
                <Link href="/create-report">
                  <Button className="w-full bg-white text-primary hover:bg-white/90 font-black uppercase tracking-widest py-6 rounded-xl shadow-xl hover:shadow-2xl transition-all active:scale-95" size="lg">
                    <Plus className="mr-2 h-6 w-6 stroke-[3]" />
                    Submit New Report
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card className="dashboard-card group">
              <CardHeader>
                <CardTitle className="text-xl font-black uppercase tracking-tighter">System Alerts</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {stats?.recentAlerts.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-8 text-center bg-secondary/30 rounded-2xl border-2 border-dashed border-border/50">
                      <div className="h-12 w-12 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 mb-2">
                        <CheckCircle2 className="h-6 w-6" />
                      </div>
                      <p className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Operations Clear</p>
                    </div>
                  ) : (
                    stats?.recentAlerts.map((alert) => (
                      <div key={alert.id} className="flex items-center gap-4 p-4 rounded-2xl bg-secondary/50 border border-border/20 group-hover:bg-secondary transition-colors duration-300">
                        <div className={`h-12 w-12 rounded-xl flex items-center justify-center shrink-0 ${
                          alert.type === 'error' ? 'bg-destructive/10 text-destructive' : 'bg-amber-500/10 text-amber-600'
                        }`}>
                          <AlertTriangle className="h-6 w-6" />
                        </div>
                        <div>
                          <p className="text-sm font-black uppercase tracking-tight leading-none mb-1">{alert.message}</p>
                          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{alert.type}</p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
}

function CheckCircle2(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  )
}

