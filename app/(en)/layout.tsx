import { Document, pageMetadata } from "@/app/document";

export const metadata = pageMetadata("en");

export default function Layout({ children }: { children: React.ReactNode }) {
  return <Document locale="en">{children}</Document>;
}
