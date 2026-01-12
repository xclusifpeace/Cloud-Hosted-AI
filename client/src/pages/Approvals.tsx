import { Layout } from "@/components/Layout";
import { useReports } from "@/hooks/use-reports";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Badge } from "@/components/ui/badge";

export default function Approvals() {
  const { data: reports, isLoading } = useReports({ status: "submitted" });

  const pendingReports = reports?.filter(r => r.status === "submitted") || [];

  return (
    <Layout title="Pending Approvals">
      <Card>
        <CardHeader>
          <CardTitle>Review Queue</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="h-24 flex items-center justify-center">Loading...</div>
          ) : (
            <div className="space-y-4">
              {pendingReports.map((report) => (
                <div key={report.id} className="flex items-center justify-between p-4 bg-secondary/20 rounded-lg border">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-bold">{report.station?.name}</p>
                      <Badge variant="secondary">Submitted</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{new Date(report.date).toLocaleDateString()}</p>
                  </div>
                  <div className="flex gap-2">
                    <Link href={`/reports/${report.id}`}>
                      <Button variant="default" size="sm">Review & Approve</Button>
                    </Link>
                  </div>
                </div>
              ))}
              {pendingReports.length === 0 && (
                <div className="text-center py-12">
                  <p className="text-muted-foreground">All clear! No reports pending approval.</p>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </Layout>
  );
}
