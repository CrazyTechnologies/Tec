import { useEffect, useState } from 'react';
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
import { type NavItem } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { LayoutGrid, Users, UserCheck, Shield, FolderCog } from 'lucide-react';
import AppLogo from './app-logo';
import axios from 'axios';
import { Spinner } from '@/components/ui/spinner';

// Cache to avoid re-fetching navigation data
let cachedNavItems: NavItem[] | null = null;

export function AppSidebar() {
    const [navItems, setNavItems] = useState<NavItem[]>(cachedNavItems ?? []);
    const [loading, setLoading] = useState(!cachedNavItems);
    const { url } = usePage();

    const iconMap: Record<string, any> = {
        LayoutGrid,
        FolderCog,
        Shield,
        UserCheck,
        Users,
    };

    const mapNavigation = (nav: any): NavItem => ({
        title: nav.name,
        href: nav.url || '#',
        icon: iconMap[nav.icon] || LayoutGrid,
        children: nav.children ? nav.children.map(mapNavigation) : [],
        expanded: false,
    });

    useEffect(() => {
        if (cachedNavItems) return;

        setLoading(true);
        axios
            .get('/user/navigation')
            .then((res) => {
                const mapped = res.data.data.map(mapNavigation);
                cachedNavItems = mapped;
                setNavItems(mapped);
            })
            .catch(() => setNavItems([]))
            .finally(() => setLoading(false));
    }, []);

    const toggleExpand = (item: NavItem) => {
        item.expanded = !item.expanded;
        setNavItems([...navItems]);
    };

    const isActive = (href?: string) => {
        if (!href || href === '#') return false;
        return url === href || url.startsWith(href);
    };

    const renderNavItem = (item: NavItem, level = 0) => {
        const hasChildren = (item.children ?? []).length > 0;
        const hrefString = typeof item.href === 'string' ? item.href : item.href?.url;
        const active = isActive(hrefString);

        const baseClasses =
            'peer flex w-full items-center gap-2 overflow-hidden rounded-md p-2 text-left outline-none ring-sidebar transition-[width,height,padding] focus-visible:ring-2 disabled:pointer-events-none disabled:opacity-50 [&>span:last-child]:truncate [&>svg]:w-4 [&>svg]:h-4 [&>svg]:shrink-0';
        const activeClasses =
            'bg-gradient-to-r from-green-300/30 to-green-600/30 text-green-900 dark:text-green-100 font-medium';
        const hoverClasses =
            'hover:!bg-green-200  dark:hover:text-white hover:text-[#008080] hover:bg-green-100 dark:hover:bg-green-500/20 cursor-pointer';
            // class="flex items-center gap-2 px-4 py-2 w-full text-left "

        return (
            <div key={item.title} className={`ml-[calc(0.5rem*${level})]`}>
                <SidebarMenuItem>
                    {hasChildren ? (
                        <SidebarMenuButton asChild size="sm">
                            <button
                                type="button"
                                onClick={() => toggleExpand(item)}
                                className={`${baseClasses} flex justify-between ${
                                    item.expanded ? activeClasses : hoverClasses
                                }`}
                                data-state={item.expanded ? 'open' : 'closed'}
                            >
                                <div className="flex items-center gap-2">
                                    {item.icon && <item.icon />}
                                    <span>{item.title}</span>
                                </div>
                                <span>{item.expanded ? '▾' : '▸'}</span>
                            </button>
                        </SidebarMenuButton>
                    ) : (
                        <SidebarMenuButton asChild size="sm">
                            <Link
                                href={String(item.href || '#')}
                                prefetch
                                className={`${baseClasses} ${active ? activeClasses : hoverClasses}`}
                                data-active={active ? 'true' : 'false'}
                            >
                                {item.icon && <item.icon />}
                                <span>{item.title}</span>
                            </Link>
                        </SidebarMenuButton>
                    )}
                </SidebarMenuItem>

                {item.expanded &&
                    hasChildren &&
                    item.children!.map((child) => renderNavItem(child, level + 1))}
            </div>
        );
    };

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={String(dashboard())} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                {loading ? (
                    <div className="flex justify-center p-4">
                        <Spinner className="w-6 h-6 animate-spin" />
                    </div>
                ) : (
                    <SidebarMenu className="mt-4">
                        {navItems.map((item) => renderNavItem(item))}
                    </SidebarMenu>
                )}
            </SidebarContent>

            <SidebarFooter className="border-t border-gray-200 dark:border-gray-700 p-0 rounded-t-md">
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
