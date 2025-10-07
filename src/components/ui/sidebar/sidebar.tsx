'use client';

import { Link } from '@/i18n/routing';
import { useAdminStore } from '@/store/adminStore';
import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
} from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import ShortFooter from '../footer/short-footer';

interface NavLink {
  href: string;
  label: string;
}

interface VerticalSidebarProps {
  heading: string;
  headingLink: string;
  links: NavLink[];
}

export default function VerticalSidebar({
  heading,
  headingLink,
  links,
}: VerticalSidebarProps) {
  const { admin, logout } = useAdminStore();

  const handleLogout = async () => {
    await logout();
  };

  return (
    <Sidebar variant="sidebar">
      <SidebarHeader className="bg-primary p-6">
        <h2 className="text-2xl font-bold text-white">
          <Link href={headingLink}>{heading}</Link>
        </h2>
      </SidebarHeader>

      <SidebarContent className="bg-primary pl-6">
        <nav className="mt-4 flex flex-col gap-4">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-lg text-white hover:text-gray-200"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </SidebarContent>

      <SidebarFooter className="bg-primary">
        <div className="flex flex-col">
          <Button
            variant={'outline'}
            onClick={handleLogout}
            className="text-primary cursor-pointer text-lg hover:bg-white/90"
          >
            Logout
          </Button>
        </div>
        <ShortFooter />
      </SidebarFooter>
    </Sidebar>
  );
}
