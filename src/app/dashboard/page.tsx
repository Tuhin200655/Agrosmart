"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { SmartExpenseSplitterLogo } from '@/components/smart-expense-splitter-logo';

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<{ name: string; email: string } | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }

    const userData = localStorage.getItem('user');
    if (userData) {
      setUser(JSON.parse(userData));
    }

    // Always refresh user data
    fetch('/api/users/me', {
        headers: { 'Authorization': `Bearer ${token}` }
    })
    .then(res => {
        if (res.ok) return res.json();
        throw new Error('Unauthorized');
    })
    .then(data => {
        if (data.user) {
            setUser(data.user);
            localStorage.setItem('user', JSON.stringify(data.user));
        }
    })
    .catch(() => {
        // If API fails (e.g. invalid token), clear and redirect
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        router.push('/login');
    });

  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/login');
  };

  if (!user) {
    return <div className="flex h-screen items-center justify-center">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-background p-4 sm:p-6">
      <header className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-2">
            <SmartExpenseSplitterLogo className="h-8 w-8" />
            <h1 className="text-2xl font-bold">Smart Expense Splitter</h1>
        </div>
        <div className="flex items-center gap-4">
            <span className="text-sm font-medium">Hello, {user.name}</span>
            <Button variant="outline" onClick={handleLogout}>Logout</Button>
        </div>
      </header>

      <main className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
            <CardHeader>
                <CardTitle>Total Balance</CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-3xl font-bold text-muted-foreground">$0.00</p>
                <p className="text-sm text-muted-foreground">You are all settled up!</p>
            </CardContent>
        </Card>

        <Card>
            <CardHeader>
                <CardTitle>My Groups</CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-sm text-muted-foreground">You haven't joined any groups yet.</p>
                <Button className="mt-4 w-full">Create a Group</Button>
            </CardContent>
        </Card>

        <Card>
            <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-sm text-muted-foreground">No recent activity.</p>
            </CardContent>
        </Card>
      </main>
    </div>
  );
}
