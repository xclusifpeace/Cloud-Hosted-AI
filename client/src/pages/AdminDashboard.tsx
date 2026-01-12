import { Layout } from "@/components/Layout";
import { useDashboardStats } from "@/hooks/use-dashboard";
import { useStations } from "@/hooks/use-stations";
import { useCreateStation } from "@/hooks/use-stations";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { MapPin, Building2, TrendingUp, Fuel, Globe, Users, ShieldCheck } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { api } from "@shared/routes";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { formatCurrency } from "@/lib/utils";
import globalImage from '@assets/stock_images/modern_gas_station_e_21f85c64.jpg';

// ... rest of component stays similar but with enhanced styling
export default function AdminDashboard() {
  const { data: stats } = useDashboardStats();
  const { data: stations } = useStations();

  return (
    <Layout title="Global Overview">
      <div className="space-y-12 p-4 md:p-8">
        {/* Admin Hero */}
        <div className="relative overflow-hidden rounded-[3rem] bg-primary h-[350px] shadow-3xl group">
          <img 
            src={globalImage} 
            alt="Global Network" 
            className="absolute inset-0 w-full h-full object-cover opacity-40 transition-transform duration-[2000ms] group-hover:scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-primary via-primary/60 to-transparent flex flex-col justify-center px-16">
            <div className="flex items-center gap-4 mb-6">
              <div className="h-12 w-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white">
                <Globe className="h-6 w-6" />
              </div>
              <span className="text-white/80 font-black uppercase tracking-[0.3em] text-sm">Main Command</span>
            </div>
            <h2 className="text-6xl font-black text-white uppercase tracking-tighter mb-4 leading-none">Expanse <br/>Nigeria</h2>
            <p className="text-white/90 font-bold text-xl max-w-xl leading-relaxed">Centralized intelligence and operational oversight for the entire filling station network.</p>
          </div>
        </div>
        
        {/* Top KPI Cards */}
        <div className="grid gap-8 md:grid-cols-4">
          <Card className="dashboard-card bg-primary text-primary-foreground border-none shadow-primary/20 shadow-2xl scale-105">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-black uppercase tracking-widest text-primary-foreground/70">Global Revenue</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-black font-display tracking-tighter">{formatCurrency(stats?.totalSales || 0)}</div>
              <div className="mt-4 flex items-center gap-2 text-[10px] font-black uppercase tracking-widest bg-white/10 w-fit px-3 py-1 rounded-full">
                <ShieldCheck className="h-3 w-3" /> System Verified
              </div>
            </CardContent>
          </Card>
          
          <Card className="dashboard-card group">
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle className="text-xs font-black uppercase tracking-widest text-muted-foreground">Total Expenses</CardTitle>
              <TrendingUp className="h-5 w-5 text-destructive transition-transform group-hover:translate-y-[-2px] group-hover:translate-x-[2px]" />
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-black font-display tracking-tighter text-destructive">{formatCurrency(stats?.totalExpenses || 0)}</div>
            </CardContent>
          </Card>
          
          <Card className="dashboard-card group">
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle className="text-xs font-black uppercase tracking-widest text-muted-foreground">Net Profit</CardTitle>
              <div className="h-10 w-10 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-600 transition-all group-hover:rotate-6">
                <Fuel className="h-5 w-5" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-black font-display tracking-tighter text-emerald-600">{formatCurrency(stats?.netProfit || 0)}</div>
            </CardContent>
          </Card>
          
          <Card className="dashboard-card group">
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle className="text-xs font-black uppercase tracking-widest text-muted-foreground">Active Stations</CardTitle>
              <Users className="h-5 w-5 text-primary transition-all group-hover:scale-110" />
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-black font-display tracking-tighter text-primary">{stats?.stationCount || 0}</div>
            </CardContent>
          </Card>
        </div>


        {/* Stations List */}
        <div className="grid gap-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold font-display">Station Network</h2>
            <CreateStationDialog />
          </div>
          
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {stations?.map((station) => (
              <Card key={station.id} className="hover:shadow-lg transition-shadow duration-300">
                <CardHeader className="flex flex-row items-start justify-between pb-2">
                  <div>
                    <CardTitle className="text-lg">{station.name}</CardTitle>
                    <div className="flex items-center text-sm text-muted-foreground mt-1">
                      <MapPin className="h-3 w-3 mr-1" />
                      {station.location}
                    </div>
                  </div>
                  <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                    <Building2 className="h-4 w-4" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="mt-4 pt-4 border-t grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-muted-foreground">Today's Sales</p>
                      <p className="font-bold text-lg">{formatCurrency(2450000)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Status</p>
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700">
                        Operational
                      </span>
                    </div>
                  </div>
                  <Button variant="ghost" className="w-full mt-4 text-primary hover:text-primary hover:bg-primary/5">
                    View Details
                  </Button>
                </CardContent>
              </Card>
            ))}
            
            {(!stations || stations.length === 0) && (
              <div className="col-span-full text-center py-12 text-muted-foreground">
                No stations found. Create your first station to get started.
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
