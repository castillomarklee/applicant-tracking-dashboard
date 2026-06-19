'use client';

import { useList } from '@refinedev/core';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const STATUSES = ['new', 'reviewing', 'interview', 'hired', 'rejected'];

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

export default function Dashboard() {
  const {
    result: { data: applicants, total: totalApplicants },
    query: { isLoading: applicantsLoading },
  } = useList({
    resource: 'applicants',
    pagination: { pageSize: 1000, currentPage: 1 },
    sorters: [{ field: 'created_at', order: 'desc' }],
  });

  const today = new Date().toISOString().split('T')[0];

  const {
    result: { data: upcomingInterviews, total: totalUpcoming },
    query: { isLoading: interviewsLoading },
  } = useList({
    resource: 'interviews',
    filters: [{ field: 'interview_date', operator: 'gte', value: today }],
    sorters: [{ field: 'interview_date', order: 'asc' }],
    pagination: { pageSize: 5, currentPage: 1 },
  });

  const countByStatus = (status: string) =>
    applicants?.filter((a) => a.status === status).length ?? 0;

  const recentApplicants = applicants?.slice(0, 5) ?? [];

  return (
    <div className='p-6 space-y-8'>
      <h1 className='text-2xl font-bold'>Dashboard</h1>

      <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4'>
        <StatCard
          title='Total Applicants'
          value={applicantsLoading ? '...' : String(totalApplicants ?? 0)}
        />
        <StatCard
          title='Upcoming Interviews'
          value={interviewsLoading ? '...' : String(totalUpcoming ?? 0)}
        />
        <StatCard
          title='Hired'
          value={applicantsLoading ? '...' : String(countByStatus('hired'))}
        />
        <StatCard
          title='Rejected'
          value={applicantsLoading ? '...' : String(countByStatus('rejected'))}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Applicants by Status</CardTitle>
        </CardHeader>
        <CardContent>
          <div className='flex flex-wrap gap-4'>
            {STATUSES.map((status) => (
              <div key={status} className='flex items-center gap-2'>
                <Badge variant={STATUS_VARIANTS[status]}>{status}</Badge>
                <span className='text-sm font-medium'>
                  {applicantsLoading ? '...' : countByStatus(status)}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className='grid grid-cols-1 gap-6 lg:grid-cols-2'>
        <Card>
          <CardHeader>
            <CardTitle>Recent Applicants</CardTitle>
          </CardHeader>
          <CardContent>
            {applicantsLoading ? (
              <p className='text-sm text-muted-foreground'>Loading...</p>
            ) : recentApplicants.length === 0 ? (
              <p className='text-sm text-muted-foreground'>
                No applicants yet.
              </p>
            ) : (
              <ul className='space-y-3'>
                {recentApplicants.map((a) => (
                  <li
                    key={a.id}
                    className='flex items-center justify-between text-sm'
                  >
                    <div>
                      <p className='font-medium'>
                        {[a.first_name, a.last_name]
                          .filter(Boolean)
                          .join(' ') || '-'}
                      </p>
                      <p className='text-muted-foreground'>
                        {a.applied_role || '-'}
                      </p>
                    </div>
                    <Badge variant={STATUS_VARIANTS[a.status] ?? 'secondary'}>
                      {a.status}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Upcoming Interviews</CardTitle>
          </CardHeader>
          <CardContent>
            {interviewsLoading ? (
              <p className='text-sm text-muted-foreground'>Loading...</p>
            ) : !upcomingInterviews || upcomingInterviews.length === 0 ? (
              <p className='text-sm text-muted-foreground'>
                No upcoming interviews.
              </p>
            ) : (
              <ul className='space-y-3'>
                {upcomingInterviews.map((i) => (
                  <li
                    key={i.id}
                    className='flex items-center justify-between text-sm'
                  >
                    <div>
                      <p className='font-medium'>{i.title || '-'}</p>
                      <p className='text-muted-foreground'>
                        Interviewer: {i.interviewer || '-'}
                      </p>
                    </div>
                    <span className='text-muted-foreground'>
                      {i.interview_date
                        ? new Date(i.interview_date).toLocaleDateString()
                        : '-'}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StatCard({ title, value }: { title: string; value: string }) {
  return (
    <Card>
      <CardHeader className='pb-2'>
        <CardTitle className='text-sm font-medium text-muted-foreground'>
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className='text-3xl font-bold'>{value}</p>
      </CardContent>
    </Card>
  );
}
