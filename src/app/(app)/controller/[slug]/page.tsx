import { notFound } from "next/navigation";
import { ControllerDetail } from "@/components/controller/controller-detail";
import { isControllerSlug } from "@/lib/controller-catalog";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export default async function ControllerDetailPage({ params }: PageProps) {
  const { slug } = await params;
  if (!isControllerSlug(slug)) {
    notFound();
  }
  return <ControllerDetail slug={slug} />;
}
