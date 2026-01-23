"use client";

import { DashboardHeader } from '@/components/dashboard/header';

export default function DashboardPage() {
  return (
    <div className="flex min-h-screen w-full flex-col">
      <DashboardHeader />
      <main className="flex flex-1 flex-col gap-4 p-4 sm:p-6">
        <h1 className="text-2xl font-bold">Your Groups</h1>
        <p className="text-muted-foreground">You don't have any groups yet. Create one to get started!</p>
        {/* Placeholder for groups list */}
      </main>
    </div>
  );
}
