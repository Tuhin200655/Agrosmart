"use client";

import React, { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { format } from "date-fns";
import { Calendar as CalendarIcon, CalendarCheck, PlusCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Checkbox } from "@/components/ui/checkbox";

const reminderSchema = z.object({
  task: z.string().min(3, { message: "Task must be at least 3 characters." }),
  date: z.date({
    required_error: "A date is required.",
  }),
});

type ReminderFormValues = z.infer<typeof reminderSchema>;
type Reminder = ReminderFormValues & { id: string; completed: boolean };

export function Scheduler() {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();

  const form = useForm<ReminderFormValues>({
    resolver: zodResolver(reminderSchema),
    defaultValues: {
      task: "",
      date: undefined,
    },
  });

  function onSubmit(data: ReminderFormValues) {
    const newReminder: Reminder = { ...data, id: new Date().toISOString(), completed: false };
    setReminders((prev) => [...prev, newReminder].sort((a, b) => a.date.getTime() - b.date.getTime()));
    toast({
      title: "Reminder Set!",
      description: `You will be reminded to "${data.task}" on ${format(data.date, "PPP")}.`,
    });
    setIsDialogOpen(false);
    form.reset();
  }

  const handleReminderToggle = (id: string, completed: boolean) => {
    setReminders(prev => prev.map(r => r.id === id ? { ...r, completed } : r));
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
                <CardTitle className="flex items-center gap-2">
                    <CalendarCheck className="h-5 w-5 text-muted-foreground" />
                    Fertilizer & Pesticide Schedule
                </CardTitle>
                <CardDescription>Manage your crop treatment reminders.</CardDescription>
            </div>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                    <Button size="sm">
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Add Reminder
                    </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                        <DialogTitle>Add New Reminder</DialogTitle>
                        <DialogDescription>
                            Schedule a new task for your crops.
                        </DialogDescription>
                    </DialogHeader>
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
                            <FormField
                                control={form.control}
                                name="task"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Task</FormLabel>
                                        <FormControl>
                                            <Input placeholder="e.g., Apply Nitrogen Fertilizer" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="date"
                                render={({ field }) => (
                                    <FormItem className="flex flex-col">
                                        <FormLabel>Date</FormLabel>
                                        <Popover>
                                            <PopoverTrigger asChild>
                                                <FormControl>
                                                    <Button
                                                        variant={"outline"}
                                                        className={cn(
                                                            "w-full pl-3 text-left font-normal",
                                                            !field.value && "text-muted-foreground"
                                                        )}
                                                    >
                                                        {field.value ? (
                                                            format(field.value, "PPP")
                                                        ) : (
                                                            <span>Pick a date</span>
                                                        )}
                                                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                                    </Button>
                                                </FormControl>
                                            </PopoverTrigger>
                                            <PopoverContent className="w-auto p-0" align="start">
                                                <Calendar
                                                    mode="single"
                                                    selected={field.value}
                                                    onSelect={field.onChange}
                                                    disabled={(date) => date < new Date() || date < new Date("1900-01-01")}
                                                    initialFocus
                                                />
                                            </PopoverContent>
                                        </Popover>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                             <DialogFooter>
                                <Button type="submit">Save Reminder</Button>
                            </DialogFooter>
                        </form>
                    </Form>
                </DialogContent>
            </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-48">
            {reminders.length > 0 ? (
                <div className="space-y-4 pr-4">
                    {reminders.map((reminder, index) => (
                        <React.Fragment key={reminder.id}>
                            <div className="flex items-center gap-4">
                                <Checkbox
                                  id={reminder.id}
                                  checked={reminder.completed}
                                  onCheckedChange={(checked) => handleReminderToggle(reminder.id, !!checked)}
                                />
                                <div className="flex flex-1 items-center justify-between">
                                    <div className={cn("flex flex-col", reminder.completed && "line-through text-muted-foreground")}>
                                        <p className="font-medium">{reminder.task}</p>
                                        <p className="text-sm">{format(reminder.date, "PPP")}</p>
                                    </div>
                                    <div className={cn("text-sm text-muted-foreground", reminder.completed && "line-through")}>
                                        {format(reminder.date, "E, do MMM")}
                                    </div>
                                </div>
                            </div>
                            {index < reminders.length - 1 && <Separator className="my-2" />}
                        </React.Fragment>
                    ))}
                </div>
            ) : (
                <div className="flex h-full min-h-[10rem] items-center justify-center rounded-lg border border-dashed p-4">
                    <p className="text-sm text-muted-foreground">No upcoming reminders.</p>
                </div>
            )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
