import { ObscuredUser } from '@/db/schema';
import Link from 'next/link';

type AuthenticatedNavbarProps = {
  user: ObscuredUser;
};

export default async function AuthenticatedNavbar({ user }: AuthenticatedNavbarProps) {
  return (
    <nav className="flex gap-4 items-center p-2">
      <Link href="/">Home</Link>
      <span>{user.email}</span>
      <div className="flex-grow" />
      <Link href="/logout">Logout</Link>
    </nav>
  );
}
