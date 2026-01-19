"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }

    // Fetch user data from /api/auth/me
    fetch('/api/auth/me', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })
    .then(res => {
      if (res.ok) return res.json();
      throw new Error('Unauthorized');
    })
    .then(data => setUser(data.user))
    .catch(() => {
      localStorage.removeItem('token');
      router.push('/login');
    });
  }, [router]);

  if (!user) {
    return <div className="p-8">Loading...</div>;
  }

  return (
    <div className="flex min-h-screen flex-col p-8">
      <header className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <div className="flex items-center gap-4">
          <span>Welcome, {user.name}</span>
          <Button variant="outline" onClick={() => {
            localStorage.removeItem('token');
            router.push('/login');
          }}>Logout</Button>
        </div>
      </header>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>My Groups</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">No groups yet.</p>
            <Button className="w-full">Create Group</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Total Owed</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-red-500">$0.00</p>
            <p className="text-sm text-muted-foreground">You owe</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Total Owed to You</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-green-500">$0.00</p>
            <p className="text-sm text-muted-foreground">Owed to you</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
