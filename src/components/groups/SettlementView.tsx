"use client";

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ArrowRight } from 'lucide-react';

export function SettlementView({ groupId, members }: any) {
    const [settlements, setSettlements] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchSettlementPlan();
    }, [groupId]);

    const fetchSettlementPlan = async () => {
        try {
            const res = await fetch(`/api/groups/${groupId}/settlement-plan`, {
                headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
            });
            if (res.ok) {
                const data = await res.json();
                setSettlements(data);
            }
        } catch (e) { console.error(e); } finally { setLoading(false); }
    };

    const getMemberName = (id: string) => {
        const m = members.find((m: any) => m.userId._id === id);
        return m ? m.userId.name : 'Unknown';
    };

    if (loading) return <div>Loading settlement plan...</div>;

    if (settlements.length === 0) {
        return (
            <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
                <p className="text-gray-500">All debts are settled!</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
             <Card>
                <CardHeader>
                    <CardTitle>Optimized Settlement Plan</CardTitle>
                    <CardDescription>Minimum transactions to settle all debts.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {settlements.map((s, idx) => (
                            <div key={idx} className="flex items-center justify-between p-4 border rounded-lg bg-gray-50">
                                <div className="flex items-center gap-2">
                                    <span className="font-medium text-red-600">{getMemberName(s.from)}</span>
                                    <span className="text-gray-500">owes</span>
                                    <span className="font-medium text-green-600">{getMemberName(s.to)}</span>
                                </div>
                                <div className="font-bold text-lg">
                                    ${s.amount.toFixed(2)}
                                </div>
                            </div>
                        ))}
                    </div>
                </CardContent>
             </Card>
        </div>
    );
}
