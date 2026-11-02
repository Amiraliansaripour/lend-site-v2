'use client';

import { LogOut } from 'lucide-react';

import {
  Sidebar,
  SidebarMenu,
  SidebarGroup,
  SidebarContent,
  SidebarFooter,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarGroupContent,
} from '@/components/ui/sidebar';
import { Link } from '@/i18n/navigation';
import { AUTH_LOGOUT_EVENT } from '@/lib/auth/events';
import { useSiteTemplate } from '@/providers/site-template';
import { useUnreadMessageCount } from '@/queries/message';
import { PANEL_NAV_ITEMS } from '@/components/panel-nav-items';

export function AppSidebar() {
  const { brandName, getImageUrl } = useSiteTemplate();
  const logoUrl = getImageUrl('logo');
  const { data: unreadCount = 0 } = useUnreadMessageCount();

  return (
    <Sidebar>
      <SidebarContent>
        <SidebarGroup>
          <Link
            href='/'
            className='mb-3 flex w-full items-center justify-center border-b border-gray-200 py-4 dark:border-border'
          >
            {logoUrl ? <img src={logoUrl} alt={brandName} className='mx-auto w-44' /> : null}
          </Link>
          <SidebarGroupContent>
            <SidebarMenu>
              {PANEL_NAV_ITEMS.map(item => {
                const badge = item.badgeKey === 'messages' ? unreadCount : 0;

                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild>
                      <Link href={item.url} className='flex w-full items-center justify-between'>
                        <span className='flex items-center gap-2'>
                          <item.icon />
                          <span>{item.title}</span>
                        </span>
                        {badge > 0 && (
                          <span className='inline-flex size-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground'>
                            {badge}
                          </span>
                        )}
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              onClick={() => dispatchEvent(AUTH_LOGOUT_EVENT)}
              className='text-red-500 hover:text-red-600 data-[active=true]:bg-red-50 data-[active=true]:text-red-600 dark:hover:text-red-400 dark:data-[active=true]:bg-red-500/15'
            >
              <LogOut />
              <span>خروج</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
