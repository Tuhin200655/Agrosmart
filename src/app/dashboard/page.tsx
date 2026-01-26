"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { DashboardHeader } from '@/components/dashboard/header';
import { GroupList } from '@/components/dashboard/group-list';
import { CreateGroupModal } from '@/components/dashboard/create-group-modal';
import { useToast } from '@/hooks/use-toast';

export default function DashboardPage() {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { toast } = useToast();

  const fetchGroups = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        router.push('/login');
        return;
      }

      const res = await fetch('/api/groups', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (res.status === 401) {
        localStorage.removeItem('token');
        router.push('/login');
        return;
      }

      const data = await res.json();
      if (res.ok) {
        setGroups(data.groups);
      } else {
        throw new Error(data.message || 'Failed to fetch groups');
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGroups();
  }, [router, toast]);

  return (
    <div className="flex min-h-screen w-full flex-col">
      <DashboardHeader />
      <main className="flex flex-1 flex-col gap-4 p-4 sm:p-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold">Your Groups</h1>
          <CreateGroupModal onGroupCreated={fetchGroups} />
        </div>

        {loading ? (
          <p className="text-muted-foreground">Loading groups...</p>
        ) : (
          <GroupList groups={groups} />
        )}
      </main>
    </div>
  );
}
