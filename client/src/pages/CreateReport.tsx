import { Layout } from "@/components/Layout";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createReportSchema } from "@shared/routes";
import { z } from "zod";
import { useProducts } from "@/hooks/use-products";
import { useCreateReport } from "@/hooks/use-reports";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Trash2, Save, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";

export default function CreateReport() {
  const { user } = useAuth();
  const { data: products } = useProducts();
  const { mutate: createReport, isPending } = useCreateReport();
  const { toast } = useToast();
  const [_, setLocation] = useLocation();

  const form = useForm<z.infer<typeof createReportSchema>>({
    resolver: zodResolver(createReportSchema),
    defaultValues: {
      report: {
        stationId: user?.stationId || 0,
        date: new Date().toISOString().split('T')[0],
        status: "submitted",
        notes: "",
      },
      sales: [],
      expenses: [],
      inventory: [],
    },
  });

  const { fields: saleFields, append: appendSale, remove: removeSale } = useFieldArray({
    control: form.control,
    name: "sales",
  });

  const { fields: expenseFields, append: appendExpense, remove: removeExpense } = useFieldArray({
    control: form.control,
    name: "expenses",
  });

  function onSubmit(data: z.infer<typeof createReportSchema>) {
    const payload = {
      report: {
        ...data.report,
        stationId: Number(data.report.stationId),
        status: "submitted" as const,
      },
      sales: data.sales.map((s: any) => ({
        ...s,
        productId: Number(s.productId),
        quantitySold: String(s.quantitySold),
        rate: String(s.rate),
        totalAmount: String(s.totalAmount),
      })),
      expenses: data.expenses.map((e: any) => ({
        ...e,
        amount: String(e.amount),
      })),
      inventory: data.inventory.map((i: any) => ({
        ...i,
        productId: Number(i.productId),
        openingStock: String(i.openingStock),
        addedStock: String(i.addedStock),
        closingStock: String(i.closingStock),
        soldStock: String(i.soldStock),
        discrepancy: String(i.discrepancy),
      })),
    };

    createReport(payload as any, {
      onSuccess: () => {
        toast({
          title: "Report Submitted",
          description: "Daily report has been successfully submitted for approval.",
        });
        setLocation("/station-dashboard");
      },
      onError: (err: any) => {
        toast({
          title: "Submission Failed",
          description: err.message,
          variant: "destructive",
        });
      },
    });
  }

  // Helper to calculate total
  const calculateTotal = (idx: number) => {
    const qty = form.watch(`sales.${idx}.quantitySold`) as number;
    const rate = form.watch(`sales.${idx}.rate`) as number;
    if (qty && rate) {
      const total = qty * rate;
      form.setValue(`sales.${idx}.totalAmount`, total);
    }
  };

  return (
    <Layout title="Daily Entry">
      <div className="max-w-4xl mx-auto">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            
            {/* Report Header Info */}
            <Card>
              <CardHeader>
                <CardTitle>Report Details</CardTitle>
                <CardDescription>Basic information for today's report</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-6 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="report.date"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Date</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="report.notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Notes (Optional)</FormLabel>
                      <FormControl>
                        <Input placeholder="Any observations..." {...field} value={field.value || ""} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            <Tabs defaultValue="sales" className="w-full">
              <TabsList className="grid w-full grid-cols-2 lg:w-[400px]">
                <TabsTrigger value="sales">Sales</TabsTrigger>
                <TabsTrigger value="expenses">Expenses</TabsTrigger>
              </TabsList>
              
              {/* Sales Tab */}
              <TabsContent value="sales" className="space-y-4 mt-6">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                      <CardTitle>Sales Entry</CardTitle>
                      <CardDescription>Record all product sales for the day</CardDescription>
                    </div>
                    <Button 
                      type="button" 
                      variant="outline" 
                      size="sm"
                      onClick={() => appendSale({ 
                        productId: 0, 
                        quantitySold: 0, 
                        rate: 0, 
                        totalAmount: 0, 
                        paymentMethod: "cash" 
                      })}
                    >
                      <Plus className="h-4 w-4 mr-2" /> Add Sale
                    </Button>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {saleFields.map((field, index) => (
                      <div key={field.id} className="flex gap-4 items-end p-4 bg-secondary/20 rounded-lg border border-border/50">
                        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 flex-1">
                          <FormField
                            control={form.control}
                            name={`sales.${index}.productId`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="text-xs">Product</FormLabel>
                                <Select onValueChange={(val) => field.onChange(Number(val))} value={String(field.value)}>
                                  <FormControl>
                                    <SelectTrigger>
                                      <SelectValue placeholder="Select..." />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    {products?.map(p => (
                                      <SelectItem key={p.id} value={String(p.id)}>{p.name}</SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name={`sales.${index}.quantitySold`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="text-xs">Quantity (L)</FormLabel>
                                <FormControl>
                                  <Input type="number" {...field} onChange={e => { field.onChange(Number(e.target.value)); calculateTotal(index); }} />
                                </FormControl>
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name={`sales.${index}.rate`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="text-xs">Rate</FormLabel>
                                <FormControl>
                                  <Input type="number" {...field} onChange={e => { field.onChange(Number(e.target.value)); calculateTotal(index); }} />
                                </FormControl>
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name={`sales.${index}.paymentMethod`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="text-xs">Method</FormLabel>
                                <Select onValueChange={field.onChange} value={field.value}>
                                  <FormControl>
                                    <SelectTrigger>
                                      <SelectValue placeholder="Method" />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    {["cash", "pos", "transfer", "credit", "other"].map(m => (
                                      <SelectItem key={m} value={m} className="capitalize">{m}</SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name={`sales.${index}.totalAmount`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="text-xs">Total</FormLabel>
                                <FormControl>
                                  <Input type="number" {...field} readOnly className="bg-muted font-bold" />
                                </FormControl>
                              </FormItem>
                            )}
                          />
                        </div>
                        <Button type="button" variant="ghost" size="icon" onClick={() => removeSale(index)} className="text-destructive">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                    {saleFields.length === 0 && (
                      <div className="text-center py-8 text-muted-foreground border-2 border-dashed rounded-lg">
                        No sales added yet. Click "Add Sale" to begin.
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Expenses Tab */}
              <TabsContent value="expenses" className="space-y-4 mt-6">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                      <CardTitle>Daily Expenses</CardTitle>
                      <CardDescription>Record operational costs</CardDescription>
                    </div>
                    <Button 
                      type="button" 
                      variant="outline" 
                      size="sm"
                      onClick={() => appendExpense({ 
                        description: "", 
                        amount: 0, 
                        category: "Operations" 
                      })}
                    >
                      <Plus className="h-4 w-4 mr-2" /> Add Expense
                    </Button>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {expenseFields.map((field, index) => (
                      <div key={field.id} className="flex gap-4 items-end p-4 bg-secondary/20 rounded-lg border border-border/50">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 flex-1">
                          <FormField
                            control={form.control}
                            name={`expenses.${index}.description`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="text-xs">Description</FormLabel>
                                <FormControl>
                                  <Input placeholder="What was purchased?" {...field} />
                                </FormControl>
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name={`expenses.${index}.category`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="text-xs">Category</FormLabel>
                                <Select onValueChange={field.onChange} value={field.value}>
                                  <FormControl>
                                    <SelectTrigger>
                                      <SelectValue placeholder="Category" />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    {["Operations", "Salary", "Maintenance", "Utility", "Other"].map(c => (
                                      <SelectItem key={c} value={c}>{c}</SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name={`expenses.${index}.amount`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="text-xs">Amount</FormLabel>
                                <FormControl>
                                  <Input type="number" {...field} onChange={e => field.onChange(Number(e.target.value))} />
                                </FormControl>
                              </FormItem>
                            )}
                          />
                        </div>
                        <Button type="button" variant="ghost" size="icon" onClick={() => removeExpense(index)} className="text-destructive">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                    {expenseFields.length === 0 && (
                      <div className="text-center py-8 text-muted-foreground border-2 border-dashed rounded-lg">
                        No expenses recorded.
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>

            <div className="flex justify-end gap-4 pt-4 border-t">
              <Button 
                type="submit" 
                size="lg" 
                className="w-full md:w-auto font-semibold shadow-lg shadow-primary/20"
                disabled={isPending}
              >
                {isPending ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <Save className="mr-2 h-5 w-5" />}
                Submit Report
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </Layout>
  );
}
