import type { Metadata } from "next";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function Layout({ children }: LayoutProps<"/dashboard">) {
  return children;
}
