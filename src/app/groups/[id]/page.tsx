"use client";

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, Users, Receipt, ArrowLeft } from 'lucide-react';
import { AddExpenseModal } from '@/components/groups/AddExpenseModal';
import { SettlementView } from '@/components/groups/SettlementView';
import { ExpenseList } from '@/components/groups/ExpenseList';

export default function GroupDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const [group, setGroup] = useState<any>(null);
  const [expenses, setExpenses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);

  useEffect(() => {
    if (user && id) {
      fetchGroupDetails();
      fetchExpenses();
    }
  }, [user, id]);

  const fetchGroupDetails = async () => {
    try {
        const res = await fetch(`/api/groups/${id}`, {
            headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        });
        if (res.ok) {
            const data = await res.json();
            setGroup(data);
        }
    } catch (e) { console.error(e); }
  };

  const fetchExpenses = async () => {
    try {
        const res = await fetch(`/api/groups/${id}/expenses`, {
            headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        });
        if (res.ok) {
            const data = await res.json();
            setExpenses(data);
        }
    } catch (e) { console.error(e); } finally { setLoading(false); }
  };

  const handleExpenseAdded = () => {
      fetchExpenses();
      setIsExpenseModalOpen(false);
  };

  if (loading) return <div className="p-8">Loading...</div>;
  if (!group) return <div className="p-8">Group not found</div>;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8 flex items-center gap-4">
          <Button variant="ghost" onClick={() => router.push('/dashboard')}>
             <ArrowLeft className="h-5 w-5 mr-2" /> Back
          </Button>
          <h1 className="text-3xl font-bold text-gray-900">{group.name}</h1>
        </div>
      </header>
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
           <Tabs defaultValue="expenses" className="w-full">
            <div className="flex justify-between items-center mb-6">
                <TabsList>
                    <TabsTrigger value="expenses">Expenses</TabsTrigger>
                    <TabsTrigger value="settlement">Settlement</TabsTrigger>
                    <TabsTrigger value="members">Members</TabsTrigger>
                </TabsList>

                <Button onClick={() => setIsExpenseModalOpen(true)}>
                    <Plus className="mr-2 h-4 w-4" /> Add Expense
                </Button>
            </div>

            <TabsContent value="expenses">
                <ExpenseList expenses={expenses} members={group.members} currentUserId={user?.id} />
            </TabsContent>

            <TabsContent value="settlement">
                <SettlementView groupId={id as string} members={group.members} />
            </TabsContent>

            <TabsContent value="members">
                <Card>
                    <CardHeader>
                        <CardTitle>Group Members</CardTitle>
                        <CardDescription>People in this group</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="grid gap-4">
                            {group.members.map((member: any) => (
                                <div key={member.userId._id} className="flex items-center gap-4 p-4 border rounded-lg">
                                    <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
                                        {member.userId.name.charAt(0)}
                                    </div>
                                    <div>
                                        <p className="font-medium">{member.userId.name}</p>
                                        <p className="text-sm text-gray-500">{member.userId.email}</p>
                                    </div>
                                    <div className="ml-auto text-sm text-gray-500 capitalize">
                                        {member.role}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>

      <AddExpenseModal
        isOpen={isExpenseModalOpen}
        onClose={() => setIsExpenseModalOpen(false)}
        members={group.members}
        groupId={id as string}
        onSuccess={handleExpenseAdded}
      />
    </div>
  );
}
