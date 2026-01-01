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
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { PageHeader } from '@/components/page-header';

const recoveryFormSchema = z.object({
  date: z.date({
    required_error: 'A date is required.',
  }),
  physical: z.enum(['poor', 'fair', 'good', 'excellent'], {
    required_error: 'You need to select a physical feeling.',
  }),
  emotional: z.enum(['sad', 'neutral', 'happy', 'overjoyed'], {
    required_error: 'You need to select an emotional state.',
  }),
  notes: z.string().optional(),
});

type RecoveryLog = z.infer<typeof recoveryFormSchema>;

const mockLogs: RecoveryLog[] = [
  {
    date: new Date(new Date().setDate(new Date().getDate() - 1)),
    physical: 'good',
    emotional: 'happy',
    notes: 'Felt more energetic today. Went for a short walk.',
  },
  {
    date: new Date(new Date().setDate(new Date().getDate() - 3)),
    physical: 'fair',
    emotional: 'neutral',
    notes: 'Still feeling quite tired. Stitches are a bit sore.',
  },
];

export default function RecoveryPage() {
  const [logs, setLogs] = useState<RecoveryLog[]>(mockLogs);

  const form = useForm<z.infer<typeof recoveryFormSchema>>({
    resolver: zodResolver(recoveryFormSchema),
    defaultValues: {
      date: new Date(),
      notes: '',
    },
  });

  function onSubmit(data: z.infer<typeof recoveryFormSchema>) {
    setLogs([data, ...logs].sort((a,b) => b.date.getTime() - a.date.getTime()));
    form.reset({ date: new Date(), notes: '' });
  }

  return (
    <div className="flex flex-1 flex-col gap-4 md:gap-8">
      <PageHeader
        title="Postnatal Recovery Log"
        description="Monitor your physical and emotional well-being after childbirth."
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Log Your Recovery</CardTitle>
            <CardDescription>Track how you're feeling today.</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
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
                                'w-[240px] pl-3 text-left font-normal',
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
                            disabled={(date) => date > new Date() || date < new Date('1900-01-01')}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid gap-6 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="physical"
                  render={({ field }) => (
                    <FormItem className="space-y-3">
                      <FormLabel>How are you feeling physically?</FormLabel>
                      <FormControl>
                        <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="space-y-1">
                          {['poor', 'fair', 'good', 'excellent'].map((val) => (
                             <FormItem key={val} className="flex items-center space-x-3 space-y-0">
                               <FormControl><RadioGroupItem value={val} /></FormControl>
                               <FormLabel className="font-normal capitalize">{val}</FormLabel>
                             </FormItem>
                          ))}
                        </RadioGroup>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="emotional"
                  render={({ field }) => (
                     <FormItem className="space-y-3">
                      <FormLabel>How are you feeling emotionally?</FormLabel>
                      <FormControl>
                        <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="space-y-1">
                          {['sad', 'neutral', 'happy', 'overjoyed'].map((val) => (
                             <FormItem key={val} className="flex items-center space-x-3 space-y-0">
                               <FormControl><RadioGroupItem value={val} /></FormControl>
                               <FormLabel className="font-normal capitalize">{val}</FormLabel>
                             </FormItem>
                          ))}
                        </RadioGroup>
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
                        <Textarea placeholder="Any additional thoughts or symptoms..." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit"><PlusCircle className="mr-2 h-4 w-4" /> Add Log</Button>
              </form>
            </Form>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Recovery History</CardTitle>
            <CardDescription>Your log entries from the past few days.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Physical</TableHead>
                  <TableHead>Emotional</TableHead>
                  <TableHead>Notes</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {logs.map((log, index) => (
                  <TableRow key={index}>
                    <TableCell>{format(log.date, 'PPP')}</TableCell>
                    <TableCell className="capitalize">{log.physical}</TableCell>
                    <TableCell className="capitalize">{log.emotional}</TableCell>
                    <TableCell className="truncate max-w-[150px]">{log.notes}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
