import { Link, usePage } from '@inertiajs/react';
import {
    BookOpen,
    Briefcase,
    Building2,
    FileText,
    LayoutGrid,
} from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { dashboard } from '@/routes';
import type { NavItem } from '@/types';

// Sidebar navigation with strict role separation:
// - Candidates see Dashboard, My CV, Career Preparation, and Browse Jobs
// - Employers see Dashboard and Employer Workspace
export function AppSidebar() {
    const { auth } = usePage<{
        auth: { user?: { is_employer?: boolean; account_type?: string } };
    }>().props;

    if (!auth.user) {
        return null;
    }

    // Determine if logged-in user is an employer
    const isEmployer = Boolean(
        auth.user?.is_employer || auth.user?.account_type === 'employer',
    );

    // Simple navigation items based on user role
    const mainNavItems: NavItem[] = isEmployer
        ? [
              {
                  title: 'Dashboard',
                  href: dashboard(),
                  icon: LayoutGrid,
              },
              {
                  title: 'Employer Workspace',
                  href: '/workspace',
                  icon: Building2,
              },
          ]
        : [
              {
                  title: 'Dashboard',
                  href: dashboard(),
                  icon: LayoutGrid,
              },
              {
                  title: 'My CV & Safety Scan',
                  href: '/cv-upload',
                  icon: FileText,
              },
              {
                  title: 'Career Preparation',
                  href: '/preparation',
                  icon: BookOpen,
              },
              {
                  title: 'Browse Jobs',
                  href: '/jobs',
                  icon: Briefcase,
              },
          ];

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            size="default"
                            className="h-10"
                            asChild
                        >
                            <Link href={dashboard()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={mainNavItems} />
            </SidebarContent>

            <SidebarFooter>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
