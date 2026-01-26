"use client";

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { DashboardHeader } from '@/components/dashboard/header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { AddExpenseModal } from '@/components/dashboard/add-expense-modal';
import { AddMemberModal } from '@/components/dashboard/add-member-modal';

export default function GroupPage({ params }: { params: Promise<{ groupId: string }> }) {
  const { groupId } = use(params);
  const [group, setGroup] = useState<any>(null);
  const [expenses, setExpenses] = useState<any[]>([]);
  const [plan, setPlan] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { toast } = useToast();

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        router.push('/login');
        return;
      }

      // Fetch Group
      const groupRes = await fetch(`/api/groups/${groupId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!groupRes.ok) throw new Error('Failed to fetch group');
      const groupData = await groupRes.json();
      setGroup(groupData.group);

      // Fetch Expenses
      const expensesRes = await fetch(`/api/groups/${groupId}/expenses`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!expensesRes.ok) throw new Error('Failed to fetch expenses');
      const expensesData = await expensesRes.json();
      setExpenses(expensesData.expenses);

      // Fetch Plan
      const planRes = await fetch(`/api/groups/${groupId}/settlement-plan`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (planRes.ok) {
          const planData = await planRes.json();
          setPlan(planData.plan);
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
    fetchData();
  }, [groupId, router, toast]);

  if (loading) return <div>Loading...</div>;
  if (!group) return <div>Group not found</div>;

  return (
    <div className="flex min-h-screen w-full flex-col">
      <DashboardHeader />
      <main className="flex flex-1 flex-col gap-4 p-4 sm:p-6">
        <div className="flex justify-between items-center">
          <div>
             <h1 className="text-2xl font-bold">{group.name}</h1>
             <p className="text-muted-foreground">{group.description}</p>
             <div className="text-sm text-muted-foreground mt-1">
                {group.members.length} member{group.members.length !== 1 ? 's' : ''}
             </div>
          </div>
          <div className="flex gap-2">
            <AddMemberModal groupId={groupId} onMemberAdded={fetchData} />
            <AddExpenseModal groupId={groupId} groupMembers={group.members} onExpenseAdded={fetchData} />
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
            <Card>
                <CardHeader>
                    <CardTitle>Expenses</CardTitle>
                </CardHeader>
                <CardContent>
                    {expenses.length === 0 ? (
                        <p className="text-muted-foreground">No expenses yet.</p>
                    ) : (
                        <div className="space-y-4">
                            {expenses.map((expense) => (
                                <div key={expense._id} className="flex justify-between items-center border-b pb-2">
                                    <div>
                                        <p className="font-medium">{expense.title}</p>
                                        <p className="text-sm text-muted-foreground">Paid by {expense.paidBy?.name}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-bold">{group.currency} {expense.amount}</p>
                                        <p className="text-xs text-muted-foreground">{format(new Date(expense.date), 'MMM d')}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>
             <Card>
                <CardHeader>
                    <CardTitle>Settlement Plan</CardTitle>
                </CardHeader>
                <CardContent>
                    {plan.length === 0 ? (
                        <p className="text-muted-foreground">No debts to settle or everyone is square.</p>
                    ) : (
                         <div className="space-y-4">
                            {plan.map((t, idx) => (
                                <div key={idx} className="flex justify-between items-center border-b pb-2 last:border-0">
                                    <div className="flex items-center gap-2">
                                        <span className="font-medium text-red-500">{t.fromName}</span>
                                        <span className="text-muted-foreground">pays</span>
                                        <span className="font-medium text-green-500">{t.toName}</span>
                                    </div>
                                    <div className="font-bold">
                                        {group.currency} {t.amount}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
      </main>
    </div>
  );
}
