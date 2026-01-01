'use client';

import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { format } from 'date-fns';
import { Calendar as CalendarIcon, PlusCircle } from 'lucide-react';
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

const appointmentFormSchema = z.object({
  date: z.date({
    required_error: 'An appointment date is required.',
  }),
  time: z.string().nonempty('Time is required.'),
  title: z.string().min(3, 'Title must be at least 3 characters.'),
  doctor: z.string().optional(),
  notes: z.string().optional(),
});

type Appointment = z.infer<typeof appointmentFormSchema>;

const mockAppointments: Appointment[] = [
  {
    date: new Date(new Date().setDate(new Date().getDate() + 7)),
    time: '10:30',
    title: '20-week Ultrasound',
    doctor: 'Dr. Evelyn Reed',
    notes: 'Mid-pregnancy anatomy scan.',
  },
  {
    date: new Date(new Date().setDate(new Date().getDate() + 21)),
    time: '14:00',
    title: 'Glucose Screening',
    doctor: 'Maternity Clinic',
    notes: '1-hour glucose tolerance test.',
  },
];

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>(mockAppointments);

  const form = useForm<z.infer<typeof appointmentFormSchema>>({
    resolver: zodResolver(appointmentFormSchema),
    defaultValues: {
      date: new Date(new Date().setDate(new Date().getDate() + 1)),
      time: '09:00',
      title: '',
      doctor: '',
      notes: '',
    },
  });

  function onSubmit(data: z.infer<typeof appointmentFormSchema>) {
    setAppointments([...appointments, data].sort((a,b) => a.date.getTime() - b.date.getTime()));
    form.reset();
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
                  name="title"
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
                    name="date"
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
                  name="doctor"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Doctor or Clinic</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Dr. Smith" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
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
          {appointments.map((appt, index) => (
            <Card key={index}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle>{appt.title}</CardTitle>
                    <CardDescription>
                      {format(appt.date, 'EEEE, MMMM d, yyyy')} at {appt.time}
                    </CardDescription>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-sm">{appt.doctor}</p>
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
