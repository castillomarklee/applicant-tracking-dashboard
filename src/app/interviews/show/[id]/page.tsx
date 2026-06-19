"use client";

import { useOne, useShow } from "@refinedev/core";

import { ShowView } from "@/components/refine-ui/views/show-view";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

const STATUS_VARIANTS: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  scheduled: "outline",
  completed: "default",
  cancelled: "destructive",
};

function Field({ label, value }: { label: string; value?: string | number | null }) {
  return (
    <div>
      <h4 className="text-sm font-medium mb-1">{label}</h4>
      <p className="text-sm text-muted-foreground">{value ?? "-"}</p>
    </div>
  );
}

export default function InterviewShow() {
  const { result: record, query } = useShow({});
  const { isLoading } = query;

  const {
    result: applicant,
    query: { isLoading: applicantLoading },
  } = useOne({
    resource: "applicants",
    id: record?.applicant_id || "",
    queryOptions: { enabled: !!record?.applicant_id },
  });

  if (isLoading) return <ShowView><p className="text-muted-foreground">Loading...</p></ShowView>;

  const applicantName = applicantLoading
    ? "Loading..."
    : [applicant?.first_name, applicant?.last_name].filter(Boolean).join(" ") || String(record?.applicant_id ?? "-");

  return (
    <ShowView>
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>{record?.title ?? "-"}</CardTitle>
            <CardDescription>
              <div className="flex items-center gap-4">
                <Badge variant={STATUS_VARIANTS[record?.status] ?? "secondary"}>
                  {record?.status}
                </Badge>
                <span className="text-sm text-muted-foreground">ID: {record?.id}</span>
              </div>
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Field label="Applicant" value={applicantName} />

            <Separator />

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Field
                label="Interview Date"
                value={record?.interview_date ? new Date(record.interview_date).toLocaleDateString() : undefined}
              />
              <Field label="Interviewer" value={record?.interviewer} />
            </div>

            <Separator />

            <Field label="Notes" value={record?.notes} />

            <Separator />

            <Field
              label="Created At"
              value={record?.created_at ? new Date(record.created_at).toLocaleDateString() : undefined}
            />
          </CardContent>
        </Card>
      </div>
    </ShowView>
  );
}
