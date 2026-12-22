"use client";
import NextLink from "next/link";
import { useParams, usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, type ReactNode } from "react";

export const Slot = createContext<ReactNode>(null);
export const Outlet = () => <>{useContext(Slot)}</>;
export const useLocation = () => ({ pathname: usePathname().replace(/(.)\/$/, "$1") });
export { useParams };
export const Link = ({ to, ...props }: any) => <NextLink href={to} {...props} />;
export function NavLink({ to, end, className, children, ...props }: any) {
  const path = usePathname();
  const isActive = path === to || (!end && path.startsWith(`${to}/`));
  const cls = typeof className === "function" ? className({ isActive }) : className;
  return <NextLink href={to} className={cls} {...props}>{children}</NextLink>;
}
export function Navigate({ to }: { to: string }) {
  const router = useRouter();
  useEffect(() => router.replace(to), [router, to]);
  return null;
}
export function ScrollRestoration() { return null; }
