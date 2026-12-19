import ListingsPage from "@/components/ListingsPage";

export const dynamic = "force-dynamic";

export const metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return <ListingsPage />;
}
