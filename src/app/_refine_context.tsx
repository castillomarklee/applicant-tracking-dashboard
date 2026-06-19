'use client';

import { Refine } from '@refinedev/core';
import { RefineKbar, RefineKbarProvider } from '@refinedev/kbar';
import React from 'react';

import routerProvider from '@refinedev/nextjs-router';

import '@/app/globals.css';
import { Toaster } from '@/components/refine-ui/notification/toaster';
import { useNotificationProvider } from '@/components/refine-ui/notification/use-notification-provider';
import { ThemeProvider } from '@/components/refine-ui/theme/theme-provider';
import dataProvider from '@/providers/data-provider';
import { accessControlProvider } from '@/providers/access-control-provider';
type RefineContextProps = {
  children: React.ReactNode;
};

export const RefineContext = ({ children }: RefineContextProps) => {
  const notificationProvider = useNotificationProvider();

  return (
    <RefineKbarProvider>
      <ThemeProvider>
        <Refine
          dataProvider={dataProvider}
          notificationProvider={notificationProvider}
          routerProvider={routerProvider}
          accessControlProvider={accessControlProvider}
          resources={[
            {
              name: 'applicants',
              list: '/applicants',
              create: '/applicants/create',
              edit: '/applicants/edit/:id',
              show: '/applicants/show/:id',
              meta: { canDelete: true },
            },
            {
              name: 'interviews',
              list: '/interviews',
              create: '/interviews/create',
              edit: '/interviews/edit/:id',
              show: '/interviews/show/:id',
              meta: { canDelete: true },
            },
            {
              name: 'dashboard',
              list: '/dashboard',
              meta: { label: 'Dashboard' },
            },
          ]}
          options={{
            title: {
              text: 'Application Tracking',
            },
            syncWithLocation: true,
            warnWhenUnsavedChanges: true,
          }}
        >
          {children}
          <Toaster />
          <RefineKbar />
        </Refine>
      </ThemeProvider>
    </RefineKbarProvider>
  );
};
