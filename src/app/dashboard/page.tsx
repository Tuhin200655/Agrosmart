"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Plus, Users, Wallet } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
import { useToast } from "@/hooks/use-toast";

interface Group {
  _id: string;
  name: string;
  description?: string;
  currency: string;
  members: any[];
}

const createGroupSchema = z.object({
  name: z.string().min(1, "Group name is required"),
  description: z.string().optional(),
  currency: z.string().default('USD'),
});

type CreateGroupValues = z.infer<typeof createGroupSchema>;

export default function DashboardPage() {
  const [groups, setGroups] = useState<Group[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const form = useForm<CreateGroupValues>({
    resolver: zodResolver(createGroupSchema),
    defaultValues: {
      name: "",
      description: "",
      currency: "USD",
    },
  });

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
        router.push('/login');
        return;
      }

      const data = await res.json();
      if (res.ok) {
        setGroups(data.groups);
      } else {
        toast({
            title: "Error",
            description: data.error || "Failed to fetch groups",
            variant: "destructive"
        });
      }
    } catch (error) {
      console.error(error);
      toast({
          title: "Error",
          description: "Something went wrong",
          variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchGroups();
  }, []);

  const onSubmit = async (data: CreateGroupValues) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/groups', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(data),
      });

      const result = await res.json();

      if (res.ok) {
        toast({
          title: "Success",
          description: "Group created successfully",
        });
        setIsCreateOpen(false);
        form.reset();
        fetchGroups();
      } else {
        toast({
          title: "Error",
          description: result.error || "Failed to create group",
          variant: "destructive"
        });
      }
    } catch (error) {
        toast({
            title: "Error",
            description: "Something went wrong",
            variant: "destructive"
        });
    }
  };

  const handleLogout = () => {
      localStorage.removeItem('token');
      router.push('/login');
  };

  if (isLoading) {
    return <div className="flex min-h-screen items-center justify-center">Loading...</div>;
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40">
      <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background px-4 md:px-6 justify-between">
         <div className="flex items-center gap-2 font-semibold">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
                <Wallet className="h-4 w-4 text-primary" />
            </div>
            <span>Smart Expense Splitter</span>
         </div>
         <Button variant="ghost" onClick={handleLogout}>Logout</Button>
      </header>
      <main className="flex flex-1 flex-col gap-4 p-4 md:p-8">
        <div className="flex items-center justify-between">
           <h1 className="text-2xl font-bold tracking-tight">Your Groups</h1>
           <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2">
                   <Plus className="h-4 w-4" /> Create Group
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create New Group</DialogTitle>
                  <DialogDescription>
                    Start a new group to track expenses with friends.
                  </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Group Name</FormLabel>
                          <FormControl>
                            <Input placeholder="Summer Trip 2024" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Description (Optional)</FormLabel>
                          <FormControl>
                            <Input placeholder="Expenses for our trip" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                     <FormField
                      control={form.control}
                      name="currency"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Currency</FormLabel>
                          <FormControl>
                            <Input placeholder="USD" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <DialogFooter>
                      <Button type="submit">Create Group</Button>
                    </DialogFooter>
                  </form>
                </Form>
              </DialogContent>
           </Dialog>
        </div>

        {groups.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center rounded-lg border border-dashed shadow-sm p-8 text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-muted">
                <Users className="h-10 w-10 text-muted-foreground" />
            </div>
            <h3 className="mt-4 text-lg font-semibold">No groups yet</h3>
            <p className="mb-4 text-sm text-muted-foreground">
              Create a group to start tracking expenses.
            </p>
            <Button onClick={() => setIsCreateOpen(true)}>Create Group</Button>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
             {groups.map((group) => (
                <Link key={group._id} href={`/groups/${group._id}`}>
                  <Card className="hover:bg-muted/50 transition-colors cursor-pointer">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">
                        {group.name}
                      </CardTitle>
                      <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{group.currency}</div>
                      <p className="text-xs text-muted-foreground">
                        {group.members.length} members
                      </p>
                      {group.description && (
                          <p className="text-xs text-muted-foreground mt-2 truncate">
                              {group.description}
                          </p>
                      )}
                    </CardContent>
                  </Card>
                </Link>
             ))}
          </div>
        )}
      </main>
    </div>
  );
}
