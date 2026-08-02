import { FlowPage } from "@/components/flow/FlowPage";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <FlowPage route={`/offer/${id}`} />;
}
