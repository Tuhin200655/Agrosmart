"use client";

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/hooks/use-toast';

export function AddExpenseModal({ isOpen, onClose, members, groupId, onSuccess }: any) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [splitType, setSplitType] = useState('equal'); // simple MVP: equal split only for now

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setLoading(true);

    try {
      // Basic equal split logic
      const numMembers = members.length;
      const shareAmount = parseFloat(amount) / numMembers;
      const participants = members.map((m: any) => ({
          userId: m.userId._id,
          share: shareAmount,
          shareType: 'equal',
          settled: false
      }));

      const res = await fetch(`/api/groups/${groupId}/expenses`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          title,
          amount: parseFloat(amount),
          description,
          paidBy: user.id, // defaulting to current user
          participants,
          splitType
        }),
      });

      if (!res.ok) {
          const err = await res.json();
          throw new Error(err.message || 'Failed');
      }

      toast({ title: 'Success', description: 'Expense added.' });
      onSuccess();
      // Reset form
      setTitle('');
      setAmount('');
      setDescription('');
    } catch (error: any) {
        toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } finally {
        setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add Expense</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-4">
            <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} required />
            </div>
            <div className="space-y-2">
                <Label htmlFor="amount">Amount ($)</Label>
                <Input id="amount" type="number" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} required />
            </div>
             <div className="space-y-2">
                <Label htmlFor="description">Description (Optional)</Label>
                <Input id="description" value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
            {/* MVP: Only Equal Split for now */}
            <div className="text-sm text-gray-500">
                Splitting equally among {members.length} members.
            </div>

            <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
                <Button type="submit" disabled={loading}>{loading ? 'Adding...' : 'Add Expense'}</Button>
            </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
