// 'use client';

// import Link from 'next/link';
// import { Heart, Menu, X } from 'lucide-react';
// import { useEffect, useState } from 'react';
// import { useRouter } from 'next/navigation';
// import { Button } from './ui/button';
// import { SessionService } from '@/services/session.service';

// const links = [['Discover', '/search'], ['Membership', '/membership'], ['How it works', '/#how-it-works']];
// export function SiteHeader() {
//   const [open, setOpen] = useState(false);
//   const [signedIn, setSignedIn] = useState(false);
//   const router = useRouter();
//   useEffect(() => setSignedIn(SessionService.signedIn()), []);
//   const logout = () => { SessionService.signOut(); setSignedIn(false); setOpen(false); router.push('/'); };
//   const authLinks = signedIn ? <><Link href="/dashboard"><Button variant="secondary">Dashboard</Button></Link><button onClick={logout} className="text-sm font-bold text-green-700">Log out</button></> : <Link href="/login"><Button>Sign in</Button></Link>;
//   return <header className="sticky top-0 z-40 border-b border-green-100/70 bg-[#f8faf8]/90 backdrop-blur"><div className="shell flex h-16 items-center justify-between"><Link href="/" className="flex items-center gap-2 font-bold text-green-800"><span className="grid h-9 w-9 place-items-center rounded-xl bg-green-600 text-white"><Heart size={18} fill="currentColor" /></span><span>Sindhi <em className="font-serif not-italic">Match Making</em></span></Link><nav className="hidden items-center gap-5 md:flex">{links.map(([label, href]) => <Link key={label} href={href} className="nav-link">{label}</Link>)}{authLinks}</nav><button aria-label="Toggle menu" onClick={() => setOpen(!open)} className="grid h-11 w-11 place-items-center rounded-xl text-green-800 md:hidden">{open ? <X /> : <Menu />}</button></div>{open && <nav className="shell flex flex-col gap-2 border-t border-green-100 py-3 md:hidden">{links.map(([label, href]) => <Link onClick={() => setOpen(false)} key={label} href={href} className="nav-link rounded-lg px-3 py-3">{label}</Link>)}{signedIn ? <><Link href="/dashboard" onClick={() => setOpen(false)}><Button variant="secondary" className="w-full">Dashboard</Button></Link><Button variant="ghost" onClick={logout} className="w-full">Log out</Button></> : <Link href="/login" onClick={() => setOpen(false)}><Button className="w-full">Sign in</Button></Link>}</nav>}</header>;
// }





'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Heart,
  Menu,
  X,
  UserRound,
  ChevronDown,
  Settings,
  LogOut,
} from 'lucide-react';

import { Button } from './ui/button';
import { SessionService } from '@/services/session.service';

const publicLinks = [
  ['Discover', '/search'],
  ['Membership', '/membership'],
  ['How it works', '/#how-it-works'],
];

const privateLinks = [
  ['Discover', '/search'],
  ['Membership', '/membership'],
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [profileMenu, setProfileMenu] = useState(false);
  const [signedIn, setSignedIn] = useState(false);

  const router = useRouter();

  useEffect(() => {
    setSignedIn(SessionService.signedIn());
  }, []);

  const logout = () => {
    SessionService.signOut();
    setSignedIn(false);
    setProfileMenu(false);
    setOpen(false);
    router.push('/');
  };

  const links = signedIn ? privateLinks : publicLinks;

  return (
    <header className="sticky top-0 z-50 border-b border-green-100/70 bg-[#f8faf8]/95 backdrop-blur">
      <div className="shell flex h-16 items-center justify-between">

        {/* Logo */}
        <Link
          href={signedIn ? '/search' : '/'}
          className="flex items-center gap-2 font-bold text-green-800"
        >
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-green-600 text-white">
            <Heart size={18} fill="currentColor" />
          </span>

          <span>
            Sindhi <em className="font-serif not-italic">Match Making</em>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-6 md:flex">
          {links.map(([label, href]) => (
            <Link key={label} href={href} className="nav-link">
              {label}
            </Link>
          ))}

          {!signedIn ? (
            <Link href="/login">
              <Button>Sign in</Button>
            </Link>
          ) : (
            <div className="relative">
              <button
                onClick={() => setProfileMenu(!profileMenu)}
                className="flex items-center gap-2 rounded-full border border-green-100 bg-white px-3 py-2 font-semibold text-green-800 hover:bg-green-50"
              >
                <span className="grid h-8 w-8 place-items-center rounded-full bg-green-100">
                  <UserRound size={18} />
                </span>

                <span>My Account</span>
                <ChevronDown size={16} />
              </button>

              {profileMenu && (
                <div className="absolute right-0 top-12 w-52 overflow-hidden rounded-xl border border-green-100 bg-white py-2 shadow-xl">

                  <Link
                    href="/my-profile"
                    onClick={() => setProfileMenu(false)}
                    className="flex items-center gap-3 px-4 py-3 text-sm hover:bg-green-50"
                  >
                    <UserRound size={17} />
                    My Profile
                  </Link>

                  <Link
                    href="/setup"
                    onClick={() => setProfileMenu(false)}
                    className="flex items-center gap-3 px-4 py-3 text-sm hover:bg-green-50"
                  >
                    <Settings size={17} />
                    Edit Profile
                  </Link>

                  <div className="my-1 border-t border-green-100" />

                  <button
                    onClick={logout}
                    className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm font-semibold text-red-600 hover:bg-red-50"
                  >
                    <LogOut size={17} />
                    Log out
                  </button>
                </div>
              )}
            </div>
          )}
        </nav>

        {/* Mobile Menu Button */}
        <button
          aria-label="Toggle menu"
          onClick={() => setOpen(!open)}
          className="grid h-11 w-11 place-items-center rounded-xl text-green-800 md:hidden"
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>

      {/* Mobile Navigation */}
      {open && (
        <nav className="shell flex flex-col gap-2 border-t border-green-100 py-3 md:hidden">

          {links.map(([label, href]) => (
            <Link
              key={label}
              href={href}
              onClick={() => setOpen(false)}
              className="nav-link rounded-lg px-3 py-3"
            >
              {label}
            </Link>
          ))}

          {signedIn ? (
            <>
              <Link
                href="/my-profile"
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-semibold hover:bg-green-50"
              >
                <UserRound size={18} />
                My Profile
              </Link>

              <Link
                href="/setup"
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-semibold hover:bg-green-50"
              >
                <Settings size={18} />
                Edit Profile
              </Link>

              <Button
                variant="ghost"
                onClick={logout}
                className="w-full justify-start text-red-600"
              >
                <LogOut size={17} />
                Log out
              </Button>
            </>
          ) : (
            <Link href="/login" onClick={() => setOpen(false)}>
              <Button className="w-full">Sign in</Button>
            </Link>
          )}
        </nav>
      )}
    </header>
  );
}
