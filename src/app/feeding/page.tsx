'use client';

import { useMemo, useState, useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { format, startOfDay, endOfDay, isToday } from 'date-fns';
import { Baby, Soup, Milk, PlusCircle, ChevronsUpDown, Loader2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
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
import { PageHeader } from '@/components/page-header';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { useUser, useFirestore, useCollection, useMemoFirebase, addDocumentNonBlocking } from '@/firebase';
import { collection, query, where, orderBy } from 'firebase/firestore';


const feedingFormSchema = z.object({
  time: z.string().nonempty('Time is required'),
  type: z.enum(['breast', 'formula', 'solid']),
  amount: z.string().optional(),
  duration: z.string().optional(),
  foodType: z.string().optional(),
  breastSide: z.enum(['left', 'right', 'both']).optional(),
});

type FeedingLog = z.infer<typeof feedingFormSchema> & {
  timestamp: string;
  userProfileId: string;
  id: string;
};

export default function FeedingPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const [isOpen, setIsOpen] = useState(false);

  const feedingsQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(
      collection(firestore, 'users', user.uid, 'feedings'),
      orderBy('timestamp', 'desc')
    );
  }, [firestore, user]);

  const { data: logs, isLoading: isLoadingLogs } = useCollection<FeedingLog>(feedingsQuery);

  const form = useForm<z.infer<typeof feedingFormSchema>>({
    resolver: zodResolver(feedingFormSchema),
    defaultValues: {
      time: format(new Date(), 'HH:mm'),
      type: 'formula',
      amount: '',
      duration: '',
      foodType: '',
      breastSide: 'left',
    },
  });

  const watchType = form.watch('type');

  function onSubmit(data: z.infer<typeof feedingFormSchema>) {
    if (!user || !firestore) return;

    const [hours, minutes] = data.time.split(':').map(Number);
    const logDate = new Date();
    logDate.setHours(hours, minutes, 0, 0);

    const newLog = {
      userProfileId: user.uid,
      timestamp: logDate.toISOString(),
      type: data.type,
      amount: data.amount ? Number(data.amount) : null,
      duration: data.duration ? Number(data.duration) : null,
      foodType: data.foodType || null,
      breastSide: data.breastSide || null,
    };

    addDocumentNonBlocking(collection(firestore, 'users', user.uid, 'feedings'), newLog);
    form.reset({
      time: format(new Date(), 'HH:mm'),
      type: 'formula',
      amount: '',
      duration: '',
      foodType: '',
      breastSide: 'left',
    });
    setIsOpen(false);
  }

  const handleQuickAdd = (type: 'breast' | 'formula' | 'solid') => {
    form.reset({
      time: format(new Date(), 'HH:mm'),
      type,
      amount: '',
      duration: '',
      foodType: '',
      breastSide: 'left',
    });
    setIsOpen(true);
  };

  const { dailySummary, groupedLogs } = useMemo(() => {
    if (!logs) return { dailySummary: { totalFeeds: 0, totalIntake: 0 }, groupedLogs: {} };

    let totalIntake = 0;
    const todayLogs = logs.filter(log => isToday(new Date(log.timestamp)));

    todayLogs.forEach(log => {
      if (log.type === 'formula' && log.amount) {
        totalIntake += log.amount;
      }
    });

    const grouped = logs.reduce((acc, log) => {
      const dateKey = format(new Date(log.timestamp), 'yyyy-MM-dd');
      if (!acc[dateKey]) {
        acc[dateKey] = [];
      }
      acc[dateKey].push(log);
      return acc;
    }, {} as Record<string, FeedingLog[]>);

    return {
      dailySummary: { totalFeeds: todayLogs.length, totalIntake },
      groupedLogs: grouped,
    };
  }, [logs]);
  
  if (isUserLoading) {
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
          title="Baby Feeding Tracker"
          description="Please log in to track your baby's feedings."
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
        title="Baby Feeding Tracker"
        description="Log your baby's feeding sessions to monitor their nutrition."
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Quick Add</CardTitle>
              <CardDescription>Start logging a feed with one tap.</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-3 gap-4">
              <Button variant="outline" className="flex-col h-20" onClick={() => handleQuickAdd('breast')}>
                <Milk className="h-6 w-6 mb-1" />
                Breastfeed
              </Button>
              <Button variant="outline" className="flex-col h-20" onClick={() => handleQuickAdd('formula')}>
                <Baby className="h-6 w-6 mb-1" />
                Formula
              </Button>
              <Button variant="outline" className="flex-col h-20" onClick={() => handleQuickAdd('solid')}>
                <Soup className="h-6 w-6 mb-1" />
                Solid
              </Button>
            </CardContent>
          </Card>

          <Collapsible open={isOpen} onOpenChange={setIsOpen}>
            <Card>
              <CollapsibleTrigger asChild>
                <CardHeader className="flex-row items-center justify-between cursor-pointer">
                  <div>
                    <CardTitle>Add New Feeding Entry</CardTitle>
                    <CardDescription>Fill in the details for the new feeding session.</CardDescription>
                  </div>
                  <Button variant="ghost" size="sm">
                    <ChevronsUpDown className="h-4 w-4" />
                    <span className="sr-only">Toggle</span>
                  </Button>
                </CardHeader>
              </CollapsibleTrigger>
              <CollapsibleContent>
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
                              <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select type" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="breast">Breastfeed</SelectItem>
                                  <SelectItem value="formula">Formula</SelectItem>
                                  <SelectItem value="solid">Solid Food</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      {watchType === 'breast' && (
                        <div className="grid grid-cols-2 gap-4">
                           <FormField
                            control={form.control}
                            name="breastSide"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Side</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                  <FormControl>
                                    <SelectTrigger>
                                      <SelectValue placeholder="Select side" />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    <SelectItem value="left">Left</SelectItem>
                                    <SelectItem value="right">Right</SelectItem>
                                    <SelectItem value="both">Both</SelectItem>
                                  </SelectContent>
                                </Select>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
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
                        </div>
                      )}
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
                      {watchType === 'solid' && (
                         <FormField
                            control={form.control}
                            name="foodType"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Food</FormLabel>
                                <FormControl>
                                  <Input placeholder="e.g., Rice Cereal" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                      )}
                      <Button type="submit"><PlusCircle className="mr-2 h-4 w-4" /> Save Feed</Button>
                    </form>
                  </Form>
                </CardContent>
              </CollapsibleContent>
            </Card>
          </Collapsible>
        </div>
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Today's Summary</CardTitle>
                </CardHeader>
                <CardContent className="flex justify-around text-center">
                    <div>
                        <p className="text-2xl font-bold">{dailySummary.totalFeeds}</p>
                        <p className="text-sm text-muted-foreground">Total Feeds</p>
                    </div>
                    <div>
                        <p className="text-2xl font-bold">{dailySummary.totalIntake}<span className="text-sm text-muted-foreground ml-1">ml</span></p>
                        <p className="text-sm text-muted-foreground">Total Intake</p>
                    </div>
                </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Recent Feedings</CardTitle>
                <CardDescription>A history of your baby's recent meals.</CardDescription>
              </CardHeader>
              <CardContent>
                {isLoadingLogs ? (
                    <div className="flex items-center justify-center p-8">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    </div>
                ) : (
                 <Accordion type="single" collapsible className="w-full" defaultValue={Object.keys(groupedLogs)[0]}>
                   {Object.entries(groupedLogs).map(([date, dayLogs]) => (
                    <AccordionItem value={date} key={date}>
                      <AccordionTrigger>{format(new Date(date), 'PPP')}</AccordionTrigger>
                      <AccordionContent>
                          <ul className="space-y-3">
                            {dayLogs.map((log) => (
                              <li key={log.id} className="flex items-center justify-between text-sm p-2 rounded-md bg-muted/50">
                                <div className="flex items-center gap-3">
                                   {log.type === 'breast' && <Milk className="h-5 w-5 text-primary" />}
                                   {log.type === 'formula' && <Baby className="h-5 w-5 text-primary" />}
                                   {log.type === 'solid' && <Soup className="h-5 w-5 text-primary" />}
                                   <div>
                                     <p className="font-semibold">
                                       {log.type === 'breast' && `Breastfeed (${log.breastSide})`}
                                       {log.type === 'formula' && 'Formula'}
                                       {log.type === 'solid' && `Solid (${log.foodType})`}
                                     </p>
                                     <p className="text-muted-foreground">
                                       {log.type === 'breast' && `${log.duration} min`}
                                       {log.type === 'formula' && `${log.amount} ml`}
                                       {log.type === 'solid' && `${log.foodType}`}
                                     </p>
                                   </div>
                                </div>
                                <span className="text-muted-foreground">{format(new Date(log.timestamp), 'p')}</span>
                              </li>
                            ))}
                          </ul>
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
                )}
              </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}
