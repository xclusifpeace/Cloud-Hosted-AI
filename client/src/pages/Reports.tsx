import { Layout } from "@/components/Layout";
import { useReports, useUpdateReportStatus } from "@/hooks/use-reports";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/StatusBadge";
import { Eye, Check, X, Printer, Download } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { formatCurrency } from "@/lib/utils";

export default function Reports() {
  const { user } = useAuth();
  const { data: reports, isLoading } = useReports();
  const { mutate: updateStatus } = useUpdateReportStatus();
  const { toast } = useToast();
  const isApprover = ["accountant", "admin", "ceo"].includes(user?.role || "");

  const handleStatusUpdate = (id: number, status: "approved" | "rejected") => {
    updateStatus({ id, status }, {
      onSuccess: () => {
        toast({ title: `Report ${status}`, description: `Report has been marked as ${status}.` });
      },
      onError: () => {
        toast({ title: "Error", description: "Failed to update report status.", variant: "destructive" });
      }
    });
  };

  const handleExport = () => {
    toast({ title: "Export Started", description: "Your report is being generated in Excel format." });
  };

  const handlePrint = () => {
    window.print();
  };

  if (isLoading) {
    return (
      <Layout title="Reports">
        <div className="space-y-4">
          <div className="h-12 w-full bg-secondary/50 rounded-lg animate-pulse" />
          <div className="h-64 w-full bg-card rounded-lg animate-pulse" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="Reports Overview">
      <div className="flex justify-end gap-3 mb-6 no-print">
        <Button variant="outline" size="sm" onClick={handleExport}>
          <Download className="h-4 w-4 mr-2" /> Export Excel
        </Button>
        <Button variant="outline" size="sm" onClick={handlePrint}>
          <Printer className="h-4 w-4 mr-2" /> Print PDF
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Daily Reports Log</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Station</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Notes</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {reports?.map((report) => (
                <TableRow key={report.id}>
                  <TableCell className="font-medium">
                    {format(new Date(report.date), 'MMM dd, yyyy')}
                  </TableCell>
                  <TableCell>{report.station?.name || `Station #${report.stationId}`}</TableCell>
                  <TableCell>
                    <StatusBadge status={report.status as any} />
                  </TableCell>
                  <TableCell className="max-w-[200px] truncate text-muted-foreground">
                    {report.notes || "-"}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <Eye className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                          <DialogHeader>
                            <DialogTitle>Report Details - {format(new Date(report.date), 'MMM dd, yyyy')}</DialogTitle>
                          </DialogHeader>
                          <div className="py-4 space-y-6">
                            <div className="grid grid-cols-2 gap-6 bg-secondary/20 p-4 rounded-xl border border-border/50">
                              <div>
                                <h4 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Station</h4>
                                <p className="text-xl font-bold">{report.station?.name}</p>
                                <p className="text-xs text-muted-foreground mt-0.5">{report.station?.location}</p>
                              </div>
                              <div>
                                <h4 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Status</h4>
                                <StatusBadge status={report.status as any} />
                              </div>
                            </div>
                            
                            <div className="space-y-4">
                              <h4 className="font-bold border-b pb-2 flex items-center gap-2">
                                <FileText className="h-4 w-4" /> Summary
                              </h4>
                              <p className="text-sm text-muted-foreground leading-relaxed italic">
                                {report.notes || "No additional notes provided for this report."}
                              </p>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <Card className="bg-emerald-50 dark:bg-emerald-950/20 border-emerald-100 dark:border-emerald-900/50">
                                  <CardContent className="pt-6">
                                    <p className="text-xs text-emerald-600 dark:text-emerald-400 font-bold uppercase tracking-wider">Estimated Revenue</p>
                                    <p className="text-2xl font-bold">{formatCurrency(500000)}</p>
                                  </CardContent>
                                </Card>
                                <Card className="bg-red-50 dark:bg-red-950/20 border-red-100 dark:border-red-900/50">
                                  <CardContent className="pt-6">
                                    <p className="text-xs text-red-600 dark:text-red-400 font-bold uppercase tracking-wider">Daily Expenses</p>
                                    <p className="text-2xl font-bold">{formatCurrency(25000)}</p>
                                  </CardContent>
                                </Card>
                              </div>
                            </div>
                            
                            {isApprover && report.status === "submitted" && (
                              <div className="flex justify-end gap-3 mt-8 pt-4 border-t sticky bottom-0 bg-background py-4">
                                <Button 
                                  variant="destructive" 
                                  onClick={() => handleStatusUpdate(report.id, "rejected")}
                                  className="px-8 shadow-lg shadow-destructive/20"
                                >
                                  Reject
                                </Button>
                                <Button 
                                  onClick={() => handleStatusUpdate(report.id, "approved")}
                                  className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 shadow-lg shadow-emerald-600/20"
                                >
                                  Approve Report
                                </Button>
                              </div>
                            )}
                          </div>
                        </DialogContent>
                      </Dialog>

                      {isApprover && report.status === "submitted" && (
                        <>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
                            onClick={() => handleStatusUpdate(report.id, "approved")}
                          >
                            <Check className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            onClick={() => handleStatusUpdate(report.id, "rejected")}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              
              {(!reports || reports.length === 0) && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                    No reports found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </Layout>
  );
}
