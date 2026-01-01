'use client';

import { useMemo, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { format } from 'date-fns';
import { Calendar as CalendarIcon, PlusCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { PageHeader } from '@/components/page-header';
import { useUser, useFirestore, useCollection, useMemoFirebase, addDocumentNonBlocking } from '@/firebase';
import { collection } from 'firebase/firestore';

const appointmentFormSchema = z.object({
  appointmentDateTime: z.date({
    required_error: 'An appointment date is required.',
  }),
  time: z.string().nonempty('Time is required.'),
  appointmentType: z.string().min(3, 'Title must be at least 3 characters.'),
  notes: z.string().optional(),
});

type Appointment = z.infer<typeof appointmentFormSchema>;

export default function AppointmentsPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();

  const appointmentsQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return collection(firestore, 'users', user.uid, 'appointmentReminders');
  }, [firestore, user]);

  const { data: appointments, isLoading: isLoadingAppointments } = useCollection<Appointment>(appointmentsQuery);

  const form = useForm<z.infer<typeof appointmentFormSchema>>({
    resolver: zodResolver(appointmentFormSchema),
    defaultValues: {
      appointmentDateTime: new Date(new Date().setDate(new Date().getDate() + 1)),
      time: '09:00',
      appointmentType: '',
      notes: '',
    },
  });

  function onSubmit(data: z.infer<typeof appointmentFormSchema>) {
    if (!user || !firestore) return;

    const [hours, minutes] = data.time.split(':').map(Number);
    const appointmentDateTime = new Date(data.appointmentDateTime);
    appointmentDateTime.setHours(hours);
    appointmentDateTime.setMinutes(minutes);

    const newAppointment = {
      userProfileId: user.uid,
      appointmentDateTime: appointmentDateTime.toISOString(),
      appointmentType: data.appointmentType,
      notes: data.notes || '',
    };
    
    addDocumentNonBlocking(collection(firestore, 'users', user.uid, 'appointmentReminders'), newAppointment);
    form.reset();
  }

  const sortedAppointments = useMemo(() => {
    if (!appointments) return [];
    return [...appointments].sort((a, b) => new Date(a.appointmentDateTime).getTime() - new Date(b.appointmentDateTime).getTime());
  }, [appointments]);

  if (isUserLoading || isLoadingAppointments) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex flex-1 flex-col gap-4 md:gap-8 items-center justify-center text-center">
         <PageHeader
          title="Appointment Reminders"
          description="Please log in to manage your appointments."
        />
        <Button asChild>
          <a href="/login">Log In</a>
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col gap-4 md:gap-8">
      <PageHeader
        title="Appointment Reminders"
        description="Keep track of your prenatal and postnatal appointments."
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Add New Appointment</CardTitle>
            <CardDescription>Fill in the details for your next appointment.</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="appointmentType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Appointment</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Monthly Check-up" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="appointmentDateTime"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>Date</FormLabel>
                        <Popover>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                variant={'outline'}
                                className={cn(
                                  'pl-3 text-left font-normal',
                                  !field.value && 'text-muted-foreground'
                                )}
                              >
                                {field.value ? format(field.value, 'PPP') : <span>Pick a date</span>}
                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                              </Button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                              mode="single"
                              selected={field.value}
                              onSelect={field.onChange}
                              disabled={(date) => date < new Date(new Date().setDate(new Date().getDate() - 1))}
                              initialFocus
                            />
                          </PopoverContent>
                        </Popover>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="time"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Time</FormLabel>
                        <FormControl>
                          <Input type="time" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Notes</FormLabel>
                      <FormControl>
                        <Textarea placeholder="Location, questions to ask, etc." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit"><PlusCircle className="mr-2 h-4 w-4" /> Add Appointment</Button>
              </form>
            </Form>
          </CardContent>
        </Card>
        <div className="space-y-4">
          {sortedAppointments.map((appt, index) => (
            <Card key={index}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle>{appt.appointmentType}</CardTitle>
                    <CardDescription>
                      {format(new Date(appt.appointmentDateTime), 'EEEE, MMMM d, yyyy')} at {format(new Date(appt.appointmentDateTime), 'p')}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              {appt.notes && (
                <CardContent>
                  <p className="text-sm text-muted-foreground">{appt.notes}</p>
                </CardContent>
              )}
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
