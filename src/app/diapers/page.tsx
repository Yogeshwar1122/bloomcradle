'use client';

import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { format } from 'date-fns';
import { PlusCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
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
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Textarea } from '@/components/ui/textarea';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { PageHeader } from '@/components/page-header';

const diaperFormSchema = z.object({
  time: z.string().nonempty('Time is required.'),
  type: z.enum(['wet', 'dirty', 'both'], {
    required_error: 'You need to select a diaper type.',
  }),
  notes: z.string().optional(),
});

type DiaperLog = z.infer<typeof diaperFormSchema> & { loggedAt: Date };

const mockLogs: DiaperLog[] = [
  {
    loggedAt: new Date(new Date().setHours(new Date().getHours() - 1)),
    time: format(new Date(new Date().setHours(new Date().getHours() - 1)), 'HH:mm'),
    type: 'wet',
    notes: 'Pale yellow.',
  },
  {
    loggedAt: new Date(new Date().setHours(new Date().getHours() - 4)),
    time: format(new Date(new Date().setHours(new Date().getHours() - 4)), 'HH:mm'),
    type: 'both',
    notes: '',
  },
];

export default function DiapersPage() {
  const [logs, setLogs] = useState<DiaperLog[]>(mockLogs);

  const form = useForm<z.infer<typeof diaperFormSchema>>({
    resolver: zodResolver(diaperFormSchema),
    defaultValues: {
      time: format(new Date(), 'HH:mm'),
      type: 'wet',
      notes: '',
    },
  });

  function onSubmit(data: z.infer<typeof diaperFormSchema>) {
    setLogs([{ ...data, loggedAt: new Date() }, ...logs].sort((a,b) => b.loggedAt.getTime() - a.loggedAt.getTime()));
    form.reset({ time: format(new Date(), 'HH:mm'), type: 'wet', notes: '' });
  }

  return (
    <div className="flex flex-1 flex-col gap-4 md:gap-8">
      <PageHeader
        title="Diaper Change Tracker"
        description="Log diaper changes to monitor your baby's health and hydration."
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Log a Diaper Change</CardTitle>
            <CardDescription>Quickly record a new diaper change.</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                 <FormField
                    control={form.control}
                    name="time"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Time</FormLabel>
                        <FormControl>
                          <Input type="time" {...field} className="w-[150px]" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                <FormField
                  control={form.control}
                  name="type"
                  render={({ field }) => (
                    <FormItem className="space-y-3">
                      <FormLabel>Diaper Status</FormLabel>
                      <FormControl>
                        <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex gap-4">
                           {['wet', 'dirty', 'both'].map((val) => (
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
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Notes</FormLabel>
                      <FormControl>
                        <Textarea placeholder="e.g., color, consistency..." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit"><PlusCircle className="mr-2 h-4 w-4" /> Add Diaper Log</Button>
              </form>
            </Form>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Recent Changes</CardTitle>
            <CardDescription>A log of your baby's recent diaper activity.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Time</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Notes</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {logs.map((log, index) => (
                  <TableRow key={index}>
                    <TableCell>{log.time}</TableCell>
                    <TableCell className="capitalize">{log.type}</TableCell>
                    <TableCell>{log.notes}</TableCell>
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
