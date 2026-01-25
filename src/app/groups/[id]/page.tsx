"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useParams } from 'next/navigation';
import { Plus, ArrowLeft, Receipt, ArrowRight, UserPlus } from 'lucide-react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { format } from 'date-fns';

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription
} from "@/components/ui/card";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

// Types
interface Member {
  _id: string; // This might be the subdocument ID
  userId?: {
    _id: string;
    name: string;
    email: string;
  };
  name?: string; // For simplified members
}

interface Group {
  _id: string;
  name: string;
  currency: string;
  members: Member[];
}

interface Expense {
  _id: string;
  title: string;
  amount: number;
  date: string;
  paidBy: {
    _id: string;
    name: string;
  };
  participants: {
      userId: { _id: string, name: string };
      share: number;
  }[];
}

interface SettlementTransaction {
    from: { _id: string, name: string };
    to: { _id: string, name: string };
    amount: number;
}

// Schema
const expenseSchema = z.object({
  title: z.string().min(1, "Title is required"),
  amount: z.string().refine((val) => !isNaN(Number(val)) && Number(val) > 0, "Amount must be positive"),
  paidBy: z.string().min(1, "Payer is required"),
});

const addMemberSchema = z.object({
  type: z.enum(['email', 'name']),
  value: z.string().min(1, "Value is required"),
});

type ExpenseFormValues = z.infer<typeof expenseSchema>;
type AddMemberFormValues = z.infer<typeof addMemberSchema>;

export default function GroupDetailsPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const router = useRouter();
  const { toast } = useToast();

  const [group, setGroup] = useState<Group | null>(null);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [settlementPlan, setSettlementPlan] = useState<SettlementTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isAddMemberOpen, setIsAddMemberOpen] = useState(false);

  const form = useForm<ExpenseFormValues>({
    resolver: zodResolver(expenseSchema),
    defaultValues: {
      title: "",
      amount: "",
      paidBy: "",
    },
  });

  const addMemberForm = useForm<AddMemberFormValues>({
      resolver: zodResolver(addMemberSchema),
      defaultValues: {
          type: 'email',
          value: ''
      }
  });

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        router.push('/login');
        return;
      }

      // Fetch Group
      const groupRes = await fetch(`/api/groups/${id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (groupRes.status === 401) {
         router.push('/login');
         return;
      }
      const groupData = await groupRes.json();
      if (!groupRes.ok) throw new Error(groupData.error);
      setGroup(groupData.group);

      // Fetch Expenses
      const expenseRes = await fetch(`/api/groups/${id}/expenses`, {
         headers: { 'Authorization': `Bearer ${token}` }
      });
      const expenseData = await expenseRes.json();
      if (expenseRes.ok) {
         setExpenses(expenseData.expenses);
      }

      // Fetch Settlement
      const settlementRes = await fetch(`/api/groups/${id}/settlement`, {
         headers: { 'Authorization': `Bearer ${token}` }
      });
      const settlementData = await settlementRes.json();
      if (settlementRes.ok) {
         setSettlementPlan(settlementData.plan);
      }

    } catch (error) {
       console.error(error);
       toast({
         title: "Error",
         description: "Failed to load group data",
         variant: "destructive"
       });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) fetchData();
  }, [id]);

  const onSubmit = async (data: ExpenseFormValues) => {
    if (!group) return;

    try {
       const token = localStorage.getItem('token');

       // Calculate split (Equal)
       const amount = Number(data.amount);
       const share = amount / group.members.length;
       const participants = group.members.map(m => {
           // Handle both registered and simplified members
           const userId = m.userId ? m.userId._id : undefined; // Simplified members don't have userId ref in Expense?
           // Wait, Expense schema expects userId or name?
           // In Expense model: participants.userId is Ref to User.
           // If we have simplified members, we can't link to User.
           // For MVP, simplified members might break Expense logic if it strictly requires User.
           // But I implemented Group.ts members to have name/email.
           // In Expense.ts, I should allow linking to Group Member (subdocument) or just store name.
           // Given I didn't change Expense schema to support non-User participants properly (it has name string but userId ref),
           // I'll assume for now I should only add expenses if I can resolve them.
           // However, let's look at Expense.ts again.
           // participants: [{ userId: Ref, name: String }]
           // So I can pass 'name' if userId is missing.

           return {
               userId: userId,
               name: m.name || m.userId?.name,
               share: share,
               shareType: 'equal',
               settled: false
           };
       });

       const payload = {
           title: data.title,
           amount: amount,
           paidBy: data.paidBy, // This assumes paidBy is a User ID. If simplified member pays?
           // The dropdown for paidBy needs to handle simplified members too.
           // But Expense.paidBy is strict Ref to User.
           // Limitation: Simplified members cannot pay expenses in this MVP version of schema.
           // Only registered users can pay.
           participants,
           date: new Date(),
           category: 'Other'
       };

       const res = await fetch(`/api/groups/${id}/expenses`, {
           method: 'POST',
           headers: {
               'Content-Type': 'application/json',
               'Authorization': `Bearer ${token}`
           },
           body: JSON.stringify(payload)
       });

       const result = await res.json();
       if (res.ok) {
           toast({ title: "Expense Added", description: "Expense added successfully" });
           setIsAddOpen(false);
           form.reset();
           fetchData();
       } else {
           toast({ title: "Error", description: result.error, variant: "destructive" });
       }

    } catch (error) {
        toast({ title: "Error", description: "Something went wrong", variant: "destructive" });
    }
  };

  const onAddMember = async (data: AddMemberFormValues) => {
      try {
          const token = localStorage.getItem('token');
          const payload = data.type === 'email' ? { email: data.value } : { name: data.value };

          const res = await fetch(`/api/groups/${id}/members`, {
              method: 'POST',
              headers: {
                  'Content-Type': 'application/json',
                  'Authorization': `Bearer ${token}`
              },
              body: JSON.stringify(payload)
          });

          const result = await res.json();
          if (res.ok) {
              toast({ title: "Member Added", description: "Member added successfully" });
              setIsAddMemberOpen(false);
              addMemberForm.reset();
              fetchData();
          } else {
              toast({ title: "Error", description: result.error, variant: "destructive" });
          }
      } catch (error) {
           toast({ title: "Error", description: "Something went wrong", variant: "destructive" });
      }
  };

  if (loading) return <div className="flex h-screen items-center justify-center">Loading...</div>;
  if (!group) return <div className="flex h-screen items-center justify-center">Group not found</div>;

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40">
        <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b bg-background px-4 md:px-6">
            <div className="flex items-center gap-4">
                <Link href="/dashboard">
                    <Button variant="ghost" size="icon">
                        <ArrowLeft className="h-4 w-4" />
                    </Button>
                </Link>
                <h1 className="font-semibold text-lg">{group.name}</h1>
            </div>
            <Dialog open={isAddMemberOpen} onOpenChange={setIsAddMemberOpen}>
                <DialogTrigger asChild>
                    <Button variant="outline" size="sm" className="gap-2">
                        <UserPlus className="h-4 w-4" />
                        <span className="hidden sm:inline">Add Member</span>
                    </Button>
                </DialogTrigger>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Add Member</DialogTitle>
                        <DialogDescription>Add a registered user by email or a guest by name.</DialogDescription>
                    </DialogHeader>
                    <Form {...addMemberForm}>
                        <form onSubmit={addMemberForm.handleSubmit(onAddMember)} className="space-y-4">
                             <FormField
                                control={addMemberForm.control}
                                name="type"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Type</FormLabel>
                                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                                            <FormControl>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select type" />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                <SelectItem value="email">Registered User (Email)</SelectItem>
                                                <SelectItem value="name">Guest (Name)</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                             />
                             <FormField
                                control={addMemberForm.control}
                                name="value"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>
                                            {addMemberForm.watch('type') === 'email' ? 'Email Address' : 'Name'}
                                        </FormLabel>
                                        <FormControl>
                                            <Input placeholder={addMemberForm.watch('type') === 'email' ? 'user@example.com' : 'John Doe'} {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                             />
                             <DialogFooter>
                                 <Button type="submit">Add Member</Button>
                             </DialogFooter>
                        </form>
                    </Form>
                </DialogContent>
            </Dialog>
        </header>
        <main className="flex-1 p-4 md:p-6">
            <Tabs defaultValue="expenses" className="w-full">
                <div className="flex justify-between items-center mb-4">
                    <TabsList>
                        <TabsTrigger value="expenses">Expenses</TabsTrigger>
                        <TabsTrigger value="settlement">Settlement</TabsTrigger>
                    </TabsList>
                    <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
                        <DialogTrigger asChild>
                             <Button className="gap-2">
                                <Plus className="h-4 w-4" /> Add Expense
                             </Button>
                        </DialogTrigger>
                        <DialogContent>
                             <DialogHeader>
                                 <DialogTitle>Add Expense</DialogTitle>
                                 <DialogDescription>Split equally among all members.</DialogDescription>
                             </DialogHeader>
                             <Form {...form}>
                                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                                    <FormField
                                      control={form.control}
                                      name="title"
                                      render={({ field }) => (
                                        <FormItem>
                                          <FormLabel>Title</FormLabel>
                                          <FormControl>
                                            <Input placeholder="Dinner, Taxi, etc." {...field} />
                                          </FormControl>
                                          <FormMessage />
                                        </FormItem>
                                      )}
                                    />
                                    <FormField
                                      control={form.control}
                                      name="amount"
                                      render={({ field }) => (
                                        <FormItem>
                                          <FormLabel>Amount ({group.currency})</FormLabel>
                                          <FormControl>
                                            <Input type="number" step="0.01" placeholder="0.00" {...field} />
                                          </FormControl>
                                          <FormMessage />
                                        </FormItem>
                                      )}
                                    />
                                    <FormField
                                      control={form.control}
                                      name="paidBy"
                                      render={({ field }) => (
                                        <FormItem>
                                          <FormLabel>Paid By</FormLabel>
                                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                                            <FormControl>
                                              <SelectTrigger>
                                                <SelectValue placeholder="Select payer" />
                                              </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                {group.members.map((m) => {
                                                    // Only allow selecting registered users as payer for now
                                                    if (!m.userId) return null;
                                                    return (
                                                        <SelectItem key={m.userId._id} value={m.userId._id}>
                                                            {m.userId.name}
                                                        </SelectItem>
                                                    );
                                                })}
                                            </SelectContent>
                                          </Select>
                                          <FormMessage />
                                        </FormItem>
                                      )}
                                    />
                                    <DialogFooter>
                                        <Button type="submit">Add Expense</Button>
                                    </DialogFooter>
                                </form>
                             </Form>
                        </DialogContent>
                    </Dialog>
                </div>

                <TabsContent value="expenses" className="space-y-4">
                    {expenses.length === 0 ? (
                        <div className="text-center py-10 text-muted-foreground">No expenses yet.</div>
                    ) : (
                        expenses.map((expense) => (
                            <Card key={expense._id}>
                                <CardContent className="flex items-center justify-between p-4">
                                    <div className="flex items-center gap-4">
                                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                                            <Receipt className="h-5 w-5 text-primary" />
                                        </div>
                                        <div>
                                            <p className="font-medium">{expense.title}</p>
                                            <p className="text-sm text-muted-foreground">
                                                Paid by {expense.paidBy.name} • {format(new Date(expense.date), 'MMM d, yyyy')}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-bold">{group.currency} {expense.amount.toFixed(2)}</p>
                                    </div>
                                </CardContent>
                            </Card>
                        ))
                    )}
                </TabsContent>

                <TabsContent value="settlement">
                    <Card>
                        <CardHeader>
                            <CardTitle>Settlement Plan</CardTitle>
                            <CardDescription>Optimized plan to settle all debts.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            {settlementPlan.length === 0 ? (
                                <div className="text-center py-8 text-muted-foreground">
                                    <p>No debts to settle!</p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {settlementPlan.map((t, index) => (
                                        <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                                            <div className="flex items-center gap-2">
                                                <span className="font-semibold">{t.from.name}</span>
                                                <span className="text-muted-foreground flex items-center gap-1">
                                                    pays <ArrowRight className="h-3 w-3" />
                                                </span>
                                                <span className="font-semibold">{t.to.name}</span>
                                            </div>
                                            <div className="font-bold text-green-600">
                                                {group.currency} {t.amount.toFixed(2)}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </main>
    </div>
  );
}
