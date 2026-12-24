"use client";
import NextLink from "next/link";
import { useParams, usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, type ReactNode } from "react";

export const Slot = createContext<ReactNode>(null);
export const Outlet = () => <>{useContext(Slot)}</>;
export const useLocation = () => ({ pathname: usePathname().replace(/(.)\/$/, "$1") });
export { useParams };
// Only these routes belong to Next.js. Every other path is the legacy site and needs a real page load.
const isApp = (to: string) => /^\/(apply|offers|dsa|admin|portal|agent|member|customer)([/?#]|$)/.test(to);
export const Link = ({ to, ...props }: any) => (isApp(to) ? <NextLink href={to} {...props} /> : <a href={to} {...props} />);
export function NavLink({ to, end, className, children, ...props }: any) {
  const path = usePathname();
  const isActive = path === to || (!end && path.startsWith(`${to}/`));
  const cls = typeof className === "function" ? className({ isActive }) : className;
  return <Link to={to} className={cls} {...props}>{children}</Link>;
}
export function Navigate({ to }: { to: string }) {
  const router = useRouter();
  useEffect(() => router.replace(to), [router, to]);
  return null;
}
export function ScrollRestoration() { return null; }
