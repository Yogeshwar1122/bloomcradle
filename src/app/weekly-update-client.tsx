'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { generateWeeklyUpdate } from '@/ai/flows/personalized-weekly-update';
import { Loader2 } from 'lucide-react';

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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';

const formSchema = z.object({
  week: z.string().min(1, { message: 'Please select a week.' }),
  userPreferences: z.string().min(10, {
    message: 'Please describe your preferences in at least 10 characters.',
  }),
});

export function WeeklyUpdateClient() {
  const [update, setUpdate] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      week: '12',
      userPreferences: 'Provide a warm, reassuring, and detailed update about baby development and self-care tips.',
    },
  });
  
  const fetchUpdate = async (values: z.infer<typeof formSchema>) => {
    setIsLoading(true);
    setUpdate(null);
    try {
      const result = await generateWeeklyUpdate({
        week: parseInt(values.week, 10),
        userPreferences: values.userPreferences,
      });
      setUpdate(result.update);
    } catch (error) {
      console.error(error);
      toast({
        title: 'Error',
        description: 'Failed to generate weekly update. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  useEffect(() => {
    // Fetch initial update on component mount
    fetchUpdate(form.getValues());
  }, []);


  async function onSubmit(values: z.infer<typeof formSchema>) {
    await fetchUpdate(values);
  }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardHeader>
              <CardTitle>Generate Your Update</CardTitle>
              <CardDescription>
                Select your current week of pregnancy and tell us what you'd like to know.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="week"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Pregnancy Week</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a week" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {Array.from({ length: 40 }, (_, i) => i + 1).map((week) => (
                          <SelectItem key={week} value={String(week)}>
                            Week {week}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="userPreferences"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Your Preferences</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="e.g., focus on baby's sensory development, provide simple self-care tips..."
                        {...field}
                        rows={4}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
            <CardFooter>
              <Button type="submit" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Generate Update
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>
      <Card className="flex flex-col">
        <CardHeader>
          <CardTitle>Your Personalized Update</CardTitle>
          <CardDescription>
            Here is the information for your selected week.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex-1">
          {isLoading && (
            <div className="space-y-4 pt-2">
               <div className="h-4 bg-muted rounded w-3/4 animate-pulse"></div>
               <div className="h-4 bg-muted rounded w-full animate-pulse"></div>
               <div className="h-4 bg-muted rounded w-full animate-pulse"></div>
               <div className="h-4 bg-muted rounded w-1/2 animate-pulse"></div>
            </div>
          )}
          {update && !isLoading && (
            <div className="space-y-4 text-sm text-foreground">
              {update.split('\n').map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          )}
          {!update && !isLoading && (
            <div className="text-center text-muted-foreground py-8">
              <p>Your generated update will appear here.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
