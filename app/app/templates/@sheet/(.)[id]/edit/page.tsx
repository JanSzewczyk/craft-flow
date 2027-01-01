import { auth } from "@clerk/nextjs/server";
import { notFound, redirect } from "next/navigation";
import { EditTemplateSheet } from "~/features/templates/components/forms/edit-template-sheet";
import { updateTemplateAction } from "~/features/templates/server/actions/update-template.action";
import { getTemplateById } from "~/features/templates/server/db/queries";
import { withRequestContext } from "~/lib/request-context";

export default async function EditTemplateInterceptedPage({ params }: PageProps<"/app/templates/[id]/edit">) {
  return withRequestContext(async () => {
    const { id } = await params;
    const { userId } = await auth();
    if (!userId) redirect("/sign-in");

    const [error, template] = await getTemplateById({ templateId: id });
    if (error || !template) notFound();

    return (
      <EditTemplateSheet
        defaultValues={{
          description: template.description ?? null,
          name: template.name,
          steps: template.steps.map((s) => ({ description: s.description ?? null, title: s.title }))
        }}
        onUpdateAction={updateTemplateAction}
        templateId={id}
      />
    );
  });
}
