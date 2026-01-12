import { Layout } from "@/components/Layout";
import { useReports, useUpdateReportStatus } from "@/hooks/use-reports";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/StatusBadge";
import { Eye, Check, X } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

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
                        <DialogContent className="max-w-3xl">
                          <DialogHeader>
                            <DialogTitle>Report Details - {format(new Date(report.date), 'MMM dd, yyyy')}</DialogTitle>
                          </DialogHeader>
                          <div className="py-4">
                            <div className="grid grid-cols-2 gap-4 mb-6">
                              <div>
                                <h4 className="text-sm font-medium text-muted-foreground">Station</h4>
                                <p className="text-lg font-bold">{report.station?.name}</p>
                              </div>
                              <div>
                                <h4 className="text-sm font-medium text-muted-foreground">Status</h4>
                                <StatusBadge status={report.status as any} />
                              </div>
                            </div>
                            
                            <p className="text-sm text-muted-foreground mb-4">
                              Sales and expenses details would be loaded here via separate query in a full implementation.
                            </p>
                            
                            {isApprover && report.status === "submitted" && (
                              <div className="flex justify-end gap-3 mt-8 pt-4 border-t">
                                <Button 
                                  variant="destructive" 
                                  onClick={() => handleStatusUpdate(report.id, "rejected")}
                                >
                                  Reject
                                </Button>
                                <Button 
                                  onClick={() => handleStatusUpdate(report.id, "approved")}
                                  className="bg-emerald-600 hover:bg-emerald-700 text-white"
                                >
                                  Approve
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
