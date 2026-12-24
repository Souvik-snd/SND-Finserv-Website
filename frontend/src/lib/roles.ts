export const HOME: Record<string, string> = { ADMIN: "/admin", OPS: "/admin", DSA: "/agent", MEMBER: "/member", CUSTOMER: "/customer" };
export const money = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;
