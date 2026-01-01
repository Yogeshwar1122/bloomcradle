'use client';

import { useMemo, useState, useEffect } from 'react';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { PageHeader } from '@/components/page-header';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

const feedingFormSchema = z.object({
  time: z.string().nonempty('Time is required'),
  type: z.enum(['breast_left', 'breast_right', 'formula']),
  amount: z.string().optional(), // in ml for formula
  duration: z.string().optional(), // in minutes for breast
});

type FeedingLog = z.infer<typeof feedingFormSchema> & { loggedAt: Date };

const getMockLogs = (): FeedingLog[] => [
  {
    loggedAt: new Date(new Date().setHours(new Date().getHours() - 2)),
    time: format(new Date(new Date().setHours(new Date().getHours() - 2)), 'HH:mm'),
    type: 'breast_left',
    duration: '15',
  },
  {
    loggedAt: new Date(new Date().setHours(new Date().getHours() - 5)),
    time: format(new Date(new Date().setHours(new Date().getHours() - 5)), 'HH:mm'),
    type: 'formula',
    amount: '120',
  },
  {
    loggedAt: new Date(new Date().setDate(new Date().getDate() - 1)),
    time: '18:00',
    type: 'formula',
    amount: '150',
  },
];

export default function FeedingPage() {
  const [logs, setLogs] = useState<FeedingLog[]>([]);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setLogs(getMockLogs());
    setIsClient(true);
  }, []);

  const form = useForm<z.infer<typeof feedingFormSchema>>({
    resolver: zodResolver(feedingFormSchema),
    defaultValues: {
      time: format(new Date(), 'HH:mm'),
      type: 'breast_left',
      amount: '',
      duration: '',
    },
  });

  useEffect(() => {
    if(isClient) {
      form.reset({
        time: format(new Date(), 'HH:mm'),
        type: 'breast_left',
        amount: '',
        duration: '',
      });
    }
  }, [isClient, form]);

  const watchType = form.watch('type');

  function onSubmit(data: z.infer<typeof feedingFormSchema>) {
    setLogs(prevLogs => [...prevLogs, { ...data, loggedAt: new Date() }]);
    form.reset({ time: format(new Date(), 'HH:mm'), type: 'breast_left', amount: '', duration: '' });
  }

  const groupedLogs = useMemo(() => {
    const sorted = [...logs].sort((a, b) => b.loggedAt.getTime() - a.loggedAt.getTime());
    return sorted.reduce((acc, log) => {
      const dateKey = format(log.loggedAt, 'yyyy-MM-dd');
      if (!acc[dateKey]) {
        acc[dateKey] = [];
      }
      acc[dateKey].push(log);
      return acc;
    }, {} as Record<string, FeedingLog[]>);
  }, [logs]);

  if (!isClient) {
    return null;
  }

  return (
    <div className="flex flex-1 flex-col gap-4 md:gap-8">
      <PageHeader
        title="Baby Feeding Tracker"
        description="Log your baby's feeding sessions to monitor their nutrition."
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Log a Feeding</CardTitle>
            <CardDescription>Enter the details of the feeding session.</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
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
                  <FormField
                    control={form.control}
                    name="type"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Type</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="breast_left">Breast (Left)</SelectItem>
                            <SelectItem value="breast_right">Breast (Right)</SelectItem>
                            <SelectItem value="formula">Formula</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                {watchType === 'formula' && (
                  <FormField
                    control={form.control}
                    name="amount"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Amount (ml)</FormLabel>
                        <FormControl>
                          <Input type="number" placeholder="e.g., 120" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}
                {(watchType === 'breast_left' || watchType === 'breast_right') && (
                  <FormField
                    control={form.control}
                    name="duration"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Duration (minutes)</FormLabel>
                        <FormControl>
                          <Input type="number" placeholder="e.g., 15" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}
                <Button type="submit"><PlusCircle className="mr-2 h-4 w-4" /> Add Feeding Log</Button>
              </form>
            </Form>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Recent Feedings</CardTitle>
            <CardDescription>A history of your baby's recent meals.</CardDescription>
          </CardHeader>
          <CardContent>
             <Accordion type="single" collapsible className="w-full" defaultValue={Object.keys(groupedLogs)[0]}>
               {Object.entries(groupedLogs).map(([date, dayLogs]) => (
                <AccordionItem value={date} key={date}>
                  <AccordionTrigger>{format(new Date(date), 'PPP')}</AccordionTrigger>
                  <AccordionContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Time</TableHead>
                          <TableHead>Type</TableHead>
                          <TableHead>Amount/Duration</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {dayLogs.map((log, index) => (
                          <TableRow key={index}>
                            <TableCell>{log.time}</TableCell>
                            <TableCell>
                              {log.type === 'breast_left'
                                ? 'Breast (L)'
                                : log.type === 'breast_right'
                                ? 'Breast (R)'
                                : 'Formula'}
                            </TableCell>
                            <TableCell>
                              {log.type === 'formula'
                                ? `${log.amount} ml`
                                : `${log.duration} min`}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
