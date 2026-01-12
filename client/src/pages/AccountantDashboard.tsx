import { Layout } from "@/components/Layout";
import { useReports } from "@/hooks/use-reports";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, Clock, CheckCircle2, XCircle, TrendingUp, BarChart3, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { formatCurrency } from "@/lib/utils";
import fuelNozzleImage from '@assets/stock_images/gasoline_fuel_nozzle_78cbcdf7.jpg';

export default function AccountantDashboard() {
  const { data: reports, isLoading } = useReports({ status: "submitted" });

  const pendingCount = reports?.filter(r => r.status === "submitted").length || 0;

  return (
    <Layout title="Accountant Overview">
      <div className="space-y-8 p-4 md:p-8">
        {/* Welcome Section with Stock Image */}
        <div className="relative overflow-hidden rounded-[2.5rem] bg-slate-900 h-[220px] shadow-2xl group">
          <img 
            src={fuelNozzleImage} 
            alt="Operations" 
            className="absolute inset-0 w-full h-full object-cover opacity-60 transition-transform duration-1000 group-hover:scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/40 to-transparent flex flex-col justify-center px-12">
            <h2 className="text-4xl font-black text-white uppercase tracking-tighter mb-2">Financial Control</h2>
            <p className="text-slate-300 font-medium max-w-md">Oversee station reconciliations, approve daily reports, and ensure fiscal integrity across all Expanse branches.</p>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <Card className="dashboard-card border-l-8 border-l-amber-500 group">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs font-black uppercase tracking-widest text-muted-foreground">Pending Approvals</CardTitle>
              <div className="h-10 w-10 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-600 transition-transform group-hover:rotate-12">
                <Clock className="h-5 w-5" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-black text-amber-600">{pendingCount}</div>
              <p className="text-xs font-bold text-muted-foreground mt-2 uppercase">Reports awaiting review</p>
            </CardContent>
          </Card>

          <Card className="dashboard-card border-l-8 border-l-primary group">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs font-black uppercase tracking-widest text-muted-foreground">Total Verified (Today)</CardTitle>
              <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary transition-transform group-hover:scale-110">
                <CheckCircle2 className="h-5 w-5" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-black text-primary">{formatCurrency(0)}</div>
              <p className="text-xs font-bold text-muted-foreground mt-2 uppercase tracking-tight">Value of approved reports today</p>
            </CardContent>
          </Card>

          <Card className="dashboard-card border-l-8 border-l-emerald-500 group">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs font-black uppercase tracking-widest text-muted-foreground">Verification Rate</CardTitle>
              <div className="h-10 w-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-600 transition-transform group-hover:-translate-y-1">
                <BarChart3 className="h-5 w-5" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-black text-emerald-600">100%</div>
              <p className="text-xs font-bold text-muted-foreground mt-2 uppercase tracking-tight">System-wide accuracy metric</p>
            </CardContent>
          </Card>
        </div>
      </div>


      <Card>
        <CardHeader>
          <CardTitle>Recent Submissions</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="h-24 flex items-center justify-center">Loading...</div>
          ) : (
            <div className="space-y-4">
              {reports?.slice(0, 5).map((report) => (
                <div key={report.id} className="flex items-center justify-between p-4 bg-secondary/20 rounded-lg border">
                  <div>
                    <p className="font-medium">Station: {report.station?.name}</p>
                    <p className="text-sm text-muted-foreground">{new Date(report.date).toLocaleDateString()}</p>
                  </div>
                  <Link href={`/reports/${report.id}`}>
                    <Button variant="outline" size="sm">View Details</Button>
                  </Link>
                </div>
              ))}
              {reports?.length === 0 && (
                <p className="text-center text-muted-foreground py-8">No pending reports to review.</p>
              )}
              <div className="pt-4">
                <Link href="/approvals">
                  <Button className="w-full">Go to Approvals Queue</Button>
                </Link>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </Layout>
  );
}
