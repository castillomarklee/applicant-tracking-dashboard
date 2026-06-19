'use client';

import { useGo, useList, useShow } from '@refinedev/core';
import {
  Banknote,
  Briefcase,
  Calendar,
  CalendarCheck,
  CalendarPlus,
  Clock,
  Hash,
  Mail,
  Phone,
  StickyNote,
  Wrench,
} from 'lucide-react';

import {
  ShowView,
  ShowViewHeader,
} from '@/components/refine-ui/views/show-view';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';

const STATUS_VARIANTS: Record<
  string,
  'default' | 'secondary' | 'destructive' | 'outline'
> = {
  new: 'outline',
  reviewing: 'secondary',
  interview: 'default',
  hired: 'default',
  rejected: 'destructive',
};

function Field({
  label,
  value,
  icon,
}: {
  label: string;
  value?: string | number | null;
  icon?: React.ReactNode;
}) {
  return (
    <div className='flex flex-col gap-1'>
      <div className='flex items-center gap-1.5 text-xs font-medium text-muted-foreground uppercase tracking-wide'>
        {icon}
        {label}
      </div>
      <p className='text-sm font-medium'>{value ?? '—'}</p>
    </div>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h3 className='text-xs font-semibold uppercase tracking-widest text-muted-foreground'>
      {children}
    </h3>
  );
}

export default function ApplicantShow() {
  const { result: record, query } = useShow({});
  const { isLoading } = query;

  const go = useGo();

  const fullName =
    [record?.first_name, record?.middle_name, record?.last_name]
      .filter(Boolean)
      .join(' ') || '—';

  const initials = [record?.first_name, record?.last_name]
    .filter(Boolean)
    .map((n: string) => n[0].toUpperCase())
    .join('');

  const skills = record?.skills
    ? String(record.skills)
        .split(',')
        .map((s: string) => s.trim())
        .filter(Boolean)
    : [];

  const { query: interviewsQuery, result: interviewsResult } = useList({
    resource: 'interviews',
    filters: [{ field: 'applicant_id', operator: 'eq', value: record?.id }],
    queryOptions: { enabled: !!record?.id },
  });
  const interviews = interviewsResult?.data ?? [];
  const interviewsLoading = interviewsQuery.isLoading;

  if (isLoading)
    return (
      <ShowView>
        <ShowViewHeader />
        <div className='flex items-center justify-center h-48 text-muted-foreground text-sm'>
          Loading...
        </div>
      </ShowView>
    );

  return (
    <ShowView>
      <ShowViewHeader />

      <div className='space-y-4'>
        {/* Hero */}
        <Card>
          <CardContent className='pt-6'>
            <div className='flex items-start gap-5'>
              <div className='flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-muted text-lg font-bold text-foreground'>
                {initials || '?'}
              </div>
              <div className='flex flex-col gap-2 min-w-0'>
                <div className='flex flex-wrap items-center gap-2'>
                  <h2 className='text-xl font-bold leading-tight'>
                    {fullName}
                  </h2>
                  <Badge
                    variant={STATUS_VARIANTS[record?.status] ?? 'secondary'}
                  >
                    {record?.status}
                  </Badge>
                </div>
                {record?.applied_role && (
                  <p className='text-sm text-muted-foreground flex items-center gap-1.5'>
                    <Briefcase className='h-3.5 w-3.5' />
                    Applying for{' '}
                    <span className='font-medium text-foreground'>
                      {record.applied_role}
                    </span>
                  </p>
                )}
                <p className='text-xs text-muted-foreground flex items-center gap-1.5'>
                  <Hash className='h-3 w-3' />
                  ID: {record?.id}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Contact */}
        <Card>
          <CardHeader className='pb-3'>
            <SectionTitle>Contact Information</SectionTitle>
          </CardHeader>
          <CardContent>
            <div className='grid grid-cols-1 gap-5 sm:grid-cols-2'>
              <Field
                label='Email'
                value={record?.email}
                icon={<Mail className='h-3 w-3' />}
              />
              <Field
                label='Phone'
                value={record?.phone}
                icon={<Phone className='h-3 w-3' />}
              />
            </div>
          </CardContent>
        </Card>

        {/* Professional */}
        <Card>
          <CardHeader className='pb-3'>
            <SectionTitle>Professional Background</SectionTitle>
          </CardHeader>
          <CardContent className='space-y-5'>
            <div className='grid grid-cols-1 gap-5 sm:grid-cols-2'>
              <Field
                label='Current Position'
                value={record?.position}
                icon={<Briefcase className='h-3 w-3' />}
              />
              <Field
                label='Applied Role'
                value={record?.applied_role}
                icon={<Briefcase className='h-3 w-3' />}
              />
            </div>
            <Separator />
            <div className='grid grid-cols-1 gap-5 sm:grid-cols-3'>
              <Field
                label='Years of Experience'
                value={
                  record?.years_of_exp
                    ? `${record.years_of_exp} yrs`
                    : undefined
                }
                icon={<Clock className='h-3 w-3' />}
              />
              <Field
                label='Expected Salary'
                value={
                  record?.expected_salary != null
                    ? `₱${Number(record.expected_salary).toLocaleString()}`
                    : undefined
                }
                icon={<Banknote className='h-3 w-3' />}
              />
              <Field
                label='Available Start Date'
                value={
                  record?.available_start_date
                    ? new Date(record.available_start_date).toLocaleDateString(
                        'en-US',
                        { year: 'numeric', month: 'long', day: 'numeric' }
                      )
                    : undefined
                }
                icon={<CalendarCheck className='h-3 w-3' />}
              />
            </div>
            <Separator />
            <div className='flex flex-col gap-2'>
              <div className='flex items-center gap-1.5 text-xs font-medium text-muted-foreground uppercase tracking-wide'>
                <Wrench className='h-3 w-3' />
                Skills
              </div>
              {skills.length > 0 ? (
                <div className='flex flex-wrap gap-1.5'>
                  {skills.map((skill: string) => (
                    <Badge key={skill} variant='secondary' className='text-xs'>
                      {skill}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className='text-sm font-medium'>—</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Notes & Meta */}
        <Card>
          <CardHeader className='pb-3'>
            <SectionTitle>Additional Details</SectionTitle>
          </CardHeader>
          <CardContent className='space-y-5'>
            <div className='flex flex-col gap-1'>
              <div className='flex items-center gap-1.5 text-xs font-medium text-muted-foreground uppercase tracking-wide'>
                <StickyNote className='h-3 w-3' />
                Notes
              </div>
              <p className='text-sm font-medium whitespace-pre-line'>
                {record?.notes || '—'}
              </p>
            </div>
            <Separator />
            <Field
              label='Applied At'
              value={
                record?.created_at
                  ? new Date(record.created_at).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })
                  : undefined
              }
              icon={<Calendar className='h-3 w-3' />}
            />
          </CardContent>
        </Card>

        {/* Interviews */}
        <Card>
          <CardHeader className='pb-3'>
            <div className='flex items-center justify-between'>
              <SectionTitle>Interviews</SectionTitle>
              <Button
                size='sm'
                variant='outline'
                onClick={() =>
                  go({
                    to: '/interviews/create',
                    query: { applicant_id: record?.id },
                    type: 'push',
                  })
                }
              >
                <CalendarPlus className='h-4 w-4 mr-1.5' />
                Schedule Interview
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {interviewsLoading ? (
              <p className='text-sm text-muted-foreground'>Loading...</p>
            ) : interviews.length === 0 ? (
              <p className='text-sm text-muted-foreground'>
                No interviews scheduled yet.
              </p>
            ) : (
              <div className='space-y-3'>
                {interviews.map((interview) => (
                  <div
                    key={interview.id}
                    className='flex items-center justify-between rounded-md border p-3'
                  >
                    <div className='flex flex-col gap-0.5'>
                      <p className='text-sm font-medium'>{interview.title}</p>
                      <p className='text-xs text-muted-foreground'>
                        {interview.interview_date
                          ? new Date(
                              String(interview.interview_date)
                            ).toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric',
                            })
                          : '—'}{' '}
                        · {interview.interviewer || 'No interviewer'}
                      </p>
                    </div>
                    <Badge
                      variant={
                        interview.status === 'completed'
                          ? 'default'
                          : interview.status === 'cancelled'
                          ? 'destructive'
                          : 'outline'
                      }
                    >
                      {String(interview.status)}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </ShowView>
  );
}
