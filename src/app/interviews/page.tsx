'use client';

import { useList } from '@refinedev/core';
import { useTable } from '@refinedev/react-table';
import { createColumnHelper } from '@tanstack/react-table';
import React from 'react';

import { DeleteButton } from '@/components/refine-ui/buttons/delete';
import { EditButton } from '@/components/refine-ui/buttons/edit';
import { ShowButton } from '@/components/refine-ui/buttons/show';
import { DataTable } from '@/components/refine-ui/data-table/data-table';
import {
  ListView,
  ListViewHeader,
} from '@/components/refine-ui/views/list-view';
import { Badge } from '@/components/ui/badge';

type Interview = {
  id: number;
  applicant_id: number;
  title: string;
  interview_date: string;
  interviewer: string;
  status: string;
  notes: string;
  created_at: string;
};

const STATUS_VARIANTS: Record<
  string,
  'default' | 'secondary' | 'destructive' | 'outline'
> = {
  scheduled: 'outline',
  completed: 'default',
  cancelled: 'destructive',
};

export default function InterviewList() {
  const {
    result: { data: applicants },
    query: { isLoading: applicantsLoading },
  } = useList({
    resource: 'applicants',
    pagination: { currentPage: 1, pageSize: 999 },
  });

  const columns = React.useMemo(() => {
    const columnHelper = createColumnHelper<Interview>();

    return [
      columnHelper.accessor('id', {
        id: 'id',
        header: 'ID',
        enableSorting: false,
      }),
      columnHelper.accessor('title', {
        id: 'title',
        header: 'Title',
        enableSorting: true,
      }),
      columnHelper.accessor('applicant_id', {
        id: 'applicant_id',
        header: 'Applicant',
        enableSorting: false,
        cell: ({ getValue }) => {
          const id = getValue();
          const applicant = applicants?.find((a) => a.id === id);
          if (applicantsLoading) return 'Loading...';
          if (!applicant) return id ?? '-';
          return (
            `${applicant.first_name ?? ''} ${
              applicant.last_name ?? ''
            }`.trim() || String(id)
          );
        },
      }),
      columnHelper.accessor('interview_date', {
        id: 'interview_date',
        header: 'Interview Date',
        enableSorting: true,
        cell: ({ getValue }) => {
          const date = getValue();
          return date ? new Date(date).toLocaleDateString() : '-';
        },
      }),
      columnHelper.accessor('interviewer', {
        id: 'interviewer',
        header: 'Interviewer',
        enableSorting: true,
        cell: ({ getValue }) => getValue() || '-',
      }),
      columnHelper.accessor('status', {
        id: 'status',
        header: 'Status',
        enableSorting: true,
        cell: ({ getValue }) => {
          const status = getValue();
          return (
            <Badge variant={STATUS_VARIANTS[status] ?? 'secondary'}>
              {status}
            </Badge>
          );
        },
      }),
      columnHelper.display({
        id: 'actions',
        header: 'Actions',
        cell: ({ row }) => (
          <div className='flex gap-2'>
            <EditButton recordItemId={row.original.id} size='sm' />
            <ShowButton recordItemId={row.original.id} size='sm' />
            <DeleteButton recordItemId={row.original.id} size='sm' />
          </div>
        ),
        enableSorting: false,
        size: 290,
      }),
    ];
  }, [applicants, applicantsLoading]);

  const table = useTable({
    columns,
    refineCoreProps: {
      syncWithLocation: true,
    },
  });

  if (table.refineCore.tableQuery.isError)
    return (
      <p className='text-destructive text-sm'>Failed to load interviews.</p>
    );

  return (
    <ListView>
      <ListViewHeader />
      <DataTable table={table} />
    </ListView>
  );
}
