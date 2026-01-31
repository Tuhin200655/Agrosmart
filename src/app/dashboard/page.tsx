"use client";

import { CreditCard, DollarSign, Users, Activity } from 'lucide-react';
import { DashboardHeader } from '@/components/dashboard/header';
import { StatsCard } from '@/components/dashboard/stats-card';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function DashboardPage() {
  return (
    <div className="flex min-h-screen w-full flex-col">
      <DashboardHeader />
      <main className="flex flex-1 flex-col gap-4 p-4 sm:p-6">
        <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
            <div className="flex items-center gap-2">
                <Button>Create Group</Button>
                <Button variant="outline">Add Expense</Button>
            </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatsCard 
            title="Total You Owe"
            value="$125.50"
            icon={<CreditCard className="h-4 w-4" />}
            description="across 3 groups"
          />
          <StatsCard 
            title="Total Owed to You"
            value="$450.00"
            icon={<DollarSign className="h-4 w-4" />}
            description="across 2 groups"
          />
          <StatsCard
            title="Active Groups"
            value="4"
            icon={<Users className="h-4 w-4" />}
            description="Trip to Vegas, Roommates..."
          />
           <StatsCard
            title="Total Settled"
            value="$1,200"
            icon={<Activity className="h-4 w-4" />}
            description="This month"
          />
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
            <Card className="col-span-4">
                <CardHeader>
                    <CardTitle>Recent Activity</CardTitle>
                    <CardDescription>
                        You have 3 new expenses to review.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {/* Placeholder for activity items */}
                        <div className="flex items-center">
                            <div className="ml-4 space-y-1">
                                <p className="text-sm font-medium leading-none">Dinner at Mario's</p>
                                <p className="text-sm text-muted-foreground">
                                    Added by Sarah • Yesterday
                                </p>
                            </div>
                            <div className="ml-auto font-medium">+$45.00</div>
                        </div>
                        <div className="flex items-center">
                            <div className="ml-4 space-y-1">
                                <p className="text-sm font-medium leading-none">Uber to Airport</p>
                                <p className="text-sm text-muted-foreground">
                                    Added by Mike • 2 days ago
                                </p>
                            </div>
                            <div className="ml-auto font-medium text-red-500">-$22.50</div>
                        </div>
                    </div>
                </CardContent>
            </Card>
            <Card className="col-span-3">
                <CardHeader>
                    <CardTitle>Your Groups</CardTitle>
                    <CardDescription>
                        Quick access to your active groups.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                         {/* Placeholder for groups */}
                         <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                                    <Users className="h-4 w-4 text-primary" />
                                </div>
                                <div>
                                    <p className="text-sm font-medium">Vegas Trip</p>
                                    <p className="text-xs text-muted-foreground">You owe $50</p>
                                </div>
                            </div>
                            <Button variant="ghost" size="sm">View</Button>
                         </div>
                         <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                                    <Users className="h-4 w-4 text-primary" />
                                </div>
                                <div>
                                    <p className="text-sm font-medium">Roommates</p>
                                    <p className="text-xs text-muted-foreground">You are owed $120</p>
                                </div>
                            </div>
                            <Button variant="ghost" size="sm">View</Button>
                         </div>
                    </div>
                </CardContent>
            </Card>
        </div>
      </main>
    </div>
  );
}
