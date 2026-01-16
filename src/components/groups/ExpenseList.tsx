"use client";

import { Card, CardContent } from '@/components/ui/card';
import { format } from 'date-fns';

export function ExpenseList({ expenses, members, currentUserId }: any) {
    if (expenses.length === 0) {
        return (
            <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
                <p className="text-gray-500">No expenses yet.</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {expenses.map((expense: any) => {
                const paidBy = expense.paidBy._id === currentUserId ? 'You' : expense.paidBy.name;
                return (
                    <Card key={expense._id}>
                        <CardContent className="p-6 flex items-center justify-between">
                            <div className="flex flex-col">
                                <span className="font-semibold text-lg">{expense.title}</span>
                                <span className="text-sm text-gray-500">
                                    {paidBy} paid ${expense.amount.toFixed(2)}
                                </span>
                            </div>
                            <div className="flex flex-col items-end">
                                <span className="text-sm text-gray-500">
                                    {format(new Date(expense.date), 'MMM d')}
                                </span>
                                {/* Simplified view of what you owe/lent for this expense could go here */}
                            </div>
                        </CardContent>
                    </Card>
                );
            })}
        </div>
    );
}
