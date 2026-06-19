'use client';

import { useSelect } from '@refinedev/core';
import { useForm } from '@refinedev/react-hook-form';
import { useRouter, useSearchParams } from 'next/navigation';

import { CreateView } from '@/components/refine-ui/views/create-view';
import { Button } from '@/components/ui/button';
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
import { Textarea } from '@/components/ui/textarea';

type InterviewFormValues = {
  applicant_id: string;
  title: string;
  interview_date: string;
  interviewer: string;
  status: string;
  notes: string;
};

export default function InterviewCreate() {
  const router = useRouter();

  const searchParams = useSearchParams();
  const prefilledApplicantId = searchParams.get('applicant_id') ?? '';

  const {
    refineCore: { onFinish },
    ...form
  } = useForm<InterviewFormValues>({
    refineCoreProps: {},
    defaultValues: {
      applicant_id: prefilledApplicantId,
      status: 'scheduled',
    },
  });

  const { options: applicantOptions } = useSelect({
    resource: 'applicants',
    optionLabel: (item) =>
      `${(item as any).first_name ?? ''} ${
        (item as any).last_name ?? ''
      }`.trim() || String(item.id),
    optionValue: 'id',
  });

  function onSubmit(values: Record<string, unknown>) {
    onFinish({ ...values, applicant_id: values.applicant_id as string });
  }

  return (
    <CreateView>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-6'>
          <FormField
            control={form.control}
            name='applicant_id'
            rules={{ required: 'Applicant is required' }}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Applicant</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  value={field.value || ''}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder='Select an applicant' />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {applicantOptions?.map((option) => (
                      <SelectItem
                        key={option.value}
                        value={String(option.value)}
                      >
                        {option.label}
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
            name='title'
            rules={{ required: 'Title is required' }}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Interview Title</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    value={field.value || ''}
                    placeholder='Technical Interview Round 1'
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className='grid grid-cols-1 gap-6 md:grid-cols-2'>
            <FormField
              control={form.control}
              name='interview_date'
              rules={{
                required: 'Interview date is required',
                validate: (value) => {
                  const today = new Date();
                  today.setHours(0, 0, 0, 0);
                  return (
                    new Date(value) >= today ||
                    'Interview date cannot be in the past'
                  );
                },
              }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Interview Date</FormLabel>
                  <FormControl>
                    <Input {...field} value={field.value || ''} type='date' />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name='interviewer'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Interviewer</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      value={field.value || ''}
                      placeholder='Jane Smith'
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name='status'
            rules={{ required: 'Status is required' }}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Status</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value || ''}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder='Select status' />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value='scheduled'>Scheduled</SelectItem>
                    <SelectItem value='completed'>Completed</SelectItem>
                    <SelectItem value='cancelled'>Cancelled</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name='notes'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Notes</FormLabel>
                <FormControl>
                  <Textarea
                    {...field}
                    value={field.value || ''}
                    placeholder='Interview notes...'
                    rows={4}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className='flex gap-2'>
            <Button
              type='submit'
              {...form.saveButtonProps}
              disabled={form.formState.isSubmitting}
            >
              {form.formState.isSubmitting ? 'Creating...' : 'Create'}
            </Button>
            <Button
              type='button'
              variant='outline'
              onClick={() => router.back()}
            >
              Cancel
            </Button>
          </div>
        </form>
      </Form>
    </CreateView>
  );
}
