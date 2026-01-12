import { Layout } from "@/components/Layout";
import { useReports } from "@/hooks/use-reports";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, Clock, CheckCircle2, XCircle, TrendingUp, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { formatCurrency } from "@/lib/utils";

export default function AccountantDashboard() {
  const { data: reports, isLoading } = useReports({ status: "submitted" });

  const pendingCount = reports?.filter(r => r.status === "submitted").length || 0;

  return (
    <Layout title="Accountant Overview">
      <div className="grid gap-4 md:grid-cols-3 mb-8">
        <Card className="border-l-4 border-l-amber-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Approvals</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingCount}</div>
            <p className="text-xs text-muted-foreground">Reports awaiting review</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-primary">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Verified (Today)</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(0)}</div>
            <p className="text-xs text-muted-foreground">Value of approved reports</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-emerald-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Efficiency</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">100%</div>
            <p className="text-xs text-muted-foreground">Approval turnaround time</p>
          </CardContent>
        </Card>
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
