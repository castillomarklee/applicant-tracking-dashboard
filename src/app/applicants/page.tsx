'use client';

import { useTable } from '@refinedev/react-table';
import { createColumnHelper } from '@tanstack/react-table';
import React from 'react';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

import { DeleteButton } from '@/components/refine-ui/buttons/delete';
import { EditButton } from '@/components/refine-ui/buttons/edit';
import { ShowButton } from '@/components/refine-ui/buttons/show';
import { DataTable } from '@/components/refine-ui/data-table/data-table';
import {
  ListView,
  ListViewHeader,
} from '@/components/refine-ui/views/list-view';
import { Badge } from '@/components/ui/badge';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from '@/components/ui/input-group';
import { Search } from 'lucide-react';

type Applicant = {
  id: number;
  first_name: string;
  last_name: string;
  middle_name: string;
  email: string;
  phone: string;
  position: string;
  applied_role: string;
  years_of_exp: string;
  expected_salary: number;
  available_start_date: string;
  skills: string;
  status: string;
  notes: string;
  created_at: string;
};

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

export default function ApplicantList() {
  const columns = React.useMemo(() => {
    const columnHelper = createColumnHelper<Applicant>();

    return [
      columnHelper.accessor('id', {
        id: 'id',
        header: 'ID',
        enableSorting: true,
      }),
      columnHelper.accessor('first_name', {
        id: 'first_name',
        header: 'Name',
        enableSorting: true,
        cell: ({ row }) => {
          const { first_name, last_name } = row.original;
          return `${first_name ?? ''} ${last_name ?? ''}`.trim() || '-';
        },
      }),
      columnHelper.accessor('email', {
        id: 'email',
        header: 'Email',
        enableSorting: true,
      }),
      columnHelper.accessor('applied_role', {
        id: 'applied_role',
        header: 'Applied Role',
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
      columnHelper.accessor('created_at', {
        id: 'created_at',
        header: 'Applied At',
        enableSorting: true,
        cell: ({ getValue }) => {
          const date = getValue();
          return date ? new Date(date).toLocaleDateString() : '-';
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
  }, []);

  const table = useTable({
    columns,
    refineCoreProps: {
      syncWithLocation: true,
      filters: {
        initial: [],
      },
      sorters: {
        initial: [
          {
            field: 'id',
            order: 'asc',
          },
        ],
      },
    },
  });

  const { setFilters } = table.refineCore;

  if (table.refineCore.tableQuery.isError)
    return (
      <p className='text-destructive text-sm'>Failed to load applicants.</p>
    );

  return (
    <ListView>
      <ListViewHeader />
      <div className='w-full flex justify-end gap-2'>
        <Select
          onValueChange={(value) =>
            setFilters(
              value === 'all'
                ? []
                : [{ field: 'status', operator: 'eq', value }],
              'replace'
            )
          }
        >
          <SelectTrigger className='w-40 h-8'>
            <SelectValue placeholder='Filter by status' />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value='all'>All</SelectItem>
            <SelectItem value='new'>New</SelectItem>
            <SelectItem value='reviewing'>Reviewing</SelectItem>
            <SelectItem value='interview'>Interview</SelectItem>
            <SelectItem value='hired'>Hired</SelectItem>
            <SelectItem value='rejected'>Rejected</SelectItem>
          </SelectContent>
        </Select>

        <InputGroup className='max-w-xs h-9'>
          <InputGroupInput
            placeholder='Search by name...'
            onChange={(e) =>
              setFilters(
                [
                  {
                    field: 'first_name',
                    operator: 'contains',
                    value: e.target.value,
                  },
                ],
                'replace'
              )
            }
          />
          <InputGroupAddon>
            <Search />
          </InputGroupAddon>
        </InputGroup>
      </div>
      <DataTable table={table} />
    </ListView>
  );
}
