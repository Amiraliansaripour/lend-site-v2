import { Fragment } from 'react';

import { Separator } from './ui/separator';
import { SidebarTrigger } from './ui/sidebar';

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from './ui/breadcrumb';

export type Breadcrumbs = { label: string; href?: string }[];

type PageContainerProps = {
  breadcrumbs?: Breadcrumbs;
  children: React.ReactNode;
};

export const PageContainer = ({ children, breadcrumbs = [] }: PageContainerProps) => {
  const lastCrumb = breadcrumbs.length > 0 ? breadcrumbs[breadcrumbs.length - 1] : null;

  return (
    <>
      {/* Desktop chrome only — avoids second SidebarTrigger on mobile */}
      <header className='hidden h-16 shrink-0 items-center gap-2 md:flex'>
        <div className='flex items-center gap-2 px-4'>
          <SidebarTrigger className='-ml-1' />
          {breadcrumbs.length > 0 && (
            <>
              <Separator orientation='vertical' className='mr-2 data-[orientation=vertical]:h-4' />
              <Breadcrumb>
                <BreadcrumbList>
                  {breadcrumbs.map(({ label }, index) => {
                    const isLast = index === breadcrumbs.length - 1;

                    return (
                      <Fragment key={label}>
                        <BreadcrumbItem>
                          <BreadcrumbPage>{label}</BreadcrumbPage>
                        </BreadcrumbItem>
                        {!isLast && <BreadcrumbSeparator className='rtl:-scale-x-100' />}
                      </Fragment>
                    );
                  })}
                </BreadcrumbList>
              </Breadcrumb>
            </>
          )}
        </div>
      </header>

      {lastCrumb ? (
        <div className='px-4 pb-1 pt-3 md:hidden'>
          <p className='text-xs text-muted-foreground'>پنل کاربری</p>
          <h1 className='text-base font-bold tracking-tight'>{lastCrumb.label}</h1>
        </div>
      ) : null}

      <main className='flex min-w-0 flex-1 flex-col gap-4 p-4 pt-0'>{children}</main>
    </>
  );
};
