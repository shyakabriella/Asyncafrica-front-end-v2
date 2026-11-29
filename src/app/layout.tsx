import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "AsyncAfrica | Training and Internships in Rwanda",
    template: "%s | AsyncAfrica",
  },
  description:
    "Explore training programs, internship opportunities and training institutions across Rwanda with AsyncAfrica.",
};

export const viewport: Viewport = {
  viewportFit: "cover",
  themeColor: "#163b65",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className="flex min-h-dvh flex-col font-sans antialiased">{children}</body>
    </html>
  );
}
