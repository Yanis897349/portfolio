import { Document, pageMetadata } from "@/app/document";

export const metadata = pageMetadata("fr");

export default function Layout({ children }: { children: React.ReactNode }) {
  return <Document locale="fr">{children}</Document>;
}
