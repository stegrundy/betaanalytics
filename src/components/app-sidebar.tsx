import { Home, PanelLeftClose } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar';

const data = {
  navMain: [
    {
      title: 'Home',
      url: '/',
      icon: Home,
    },
  ],
};

export function AppSidebar() {
  const location = useLocation();
  const { toggleSidebar } = useSidebar();

  return (
    <Sidebar variant="inset">
      <SidebarHeader>
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 px-2">
            <img
              src="/logo.png"
              alt="Logo"
              className="size-8 ring-2 ring-background rounded-sm"
            />
            <span className="font-semibold">4f3f242c-b5cb-41df-8492-ab371d72ed1b</span>
          </Link>
          <button
            onClick={toggleSidebar}
            className="p-1.5 rounded-md hover:bg-sidebar-accent text-sidebar-foreground/70 hover:text-sidebar-foreground"
          >
            <PanelLeftClose className="size-4" />
          </button>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarMenu>
            {data.navMain.map((item) => (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton
                  asChild
                  isActive={location.pathname === item.url}
                >
                  <Link to={item.url}>
                    <item.icon className="size-4" />
                    <span>{item.title}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton asChild>
                <a
                  href="https://writer.com"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <img
                    src="/logo.ico"
                    alt="Writer"
                    className="size-4 ring-2 ring-background rounded-sm"
                  />
                  <span>Made with ❤️ by WRITER</span>
                </a>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
