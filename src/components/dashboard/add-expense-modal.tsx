"use client";

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus } from 'lucide-react';
import { Button } from "@/components/ui/button";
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

const addExpenseSchema = z.object({
  title: z.string().min(1, "Title is required"),
  amount: z.string().refine((val) => !isNaN(Number(val)) && Number(val) > 0, "Amount must be a positive number"),
});

type AddExpenseValues = z.infer<typeof addExpenseSchema>;

interface AddExpenseModalProps {
  groupId: string;
  groupMembers: any[];
  onExpenseAdded: () => void;
}

export function AddExpenseModal({ groupId, groupMembers, onExpenseAdded }: AddExpenseModalProps) {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const form = useForm<AddExpenseValues>({
    resolver: zodResolver(addExpenseSchema),
    defaultValues: {
      title: "",
      amount: "",
    },
  });

  const onSubmit = async (data: AddExpenseValues) => {
    try {
      const token = localStorage.getItem('token');
      // Assume current user paid and split equally
      const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
      const amount = Number(data.amount);
      const splitAmount = amount / groupMembers.length;

      const participants = groupMembers.map(m => ({
        userId: m.userId,
        share: splitAmount,
        shareType: 'equal',
        settled: false
      }));

      const res = await fetch(`/api/groups/${groupId}/expenses`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
            title: data.title,
            amount: amount,
            paidBy: currentUser.id,
            participants
        }),
      });

      if (!res.ok) throw new Error('Failed to add expense');

      toast({
        title: "Expense added",
        description: "Expense recorded successfully.",
      });
      setOpen(false);
      form.reset();
      onExpenseAdded();
    } catch (error) {
      console.error(error);
      toast({
        title: "Error",
        description: "Could not add expense. Please try again.",
        variant: "destructive"
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="mr-2 h-4 w-4" /> Add Expense
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add Expense</DialogTitle>
          <DialogDescription>
            Split equally among all members (MVP).
          </DialogDescription>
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
                    <Input placeholder="Dinner" {...field} />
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
                  <FormLabel>Amount</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="0.00" {...field} />
                  </FormControl>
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
  );
}
