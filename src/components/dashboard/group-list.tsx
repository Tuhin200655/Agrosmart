"use client";

import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Users } from 'lucide-react';
import { format } from 'date-fns';

interface Group {
  _id: string;
  name: string;
  description: string;
  members: any[];
  createdAt: string;
}

interface GroupListProps {
  groups: Group[];
}

export function GroupList({ groups }: GroupListProps) {
  if (groups.length === 0) {
    return (
      <div className="text-center py-10">
        <p className="text-muted-foreground">You don't have any groups yet. Create one to get started!</p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {groups.map((group) => (
        <Link href={`/dashboard/groups/${group._id}`} key={group._id}>
          <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
            <CardHeader>
              <CardTitle>{group.name}</CardTitle>
              <CardDescription className="line-clamp-2">{group.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center text-sm text-muted-foreground">
                <Users className="mr-2 h-4 w-4" />
                {group.members.length} member{group.members.length !== 1 ? 's' : ''}
              </div>
               <div className="mt-2 text-xs text-muted-foreground">
                Created {format(new Date(group.createdAt), 'MMM d, yyyy')}
              </div>
            </CardContent>
          </Card>
        </Link>
      ))}
    </div>
  );
}
