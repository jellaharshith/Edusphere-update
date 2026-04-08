import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import type { Tables } from "@/integrations/supabase/types";

type AppRow = Tables<"applications">;

export function ApplicationStatus() {
  const { user } = useAuth();

  const { data: applications = [] } = useQuery({
    queryKey: ["applications", user?.id, "dashboard"],
    enabled: !!user?.id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("applications")
        .select("*")
        .eq("user_id", user!.id)
        .order("created_at", { ascending: false })
        .limit(5);
      if (error) throw error;
      return (data ?? []) as AppRow[];
    },
  });

  const getStatusBadge = (status: AppRow["status"]) => {
    switch (status) {
      case "pending":
        return (
          <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">
            Under Review
          </Badge>
        );
      case "interview":
        return <Badge className="bg-blue-500">Interview</Badge>;
      case "accepted":
        return <Badge className="bg-green-500">Accepted</Badge>;
      case "rejected":
        return <Badge variant="destructive">Not Selected</Badge>;
      case "withdrawn":
        return (
          <Badge variant="outline" className="bg-gray-50 text-gray-600">
            Withdrawn
          </Badge>
        );
      default:
        return null;
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Your Applications</CardTitle>
          <Badge variant="outline">{applications.length} Total</Badge>
        </div>
        <CardDescription>Track the status of your applications</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-5">
          {applications.length === 0 && (
            <p className="text-sm text-slate-500">No applications yet. Browse opportunities to apply.</p>
          )}
          {applications.map((app) => (
            <div key={app.id} className="border-b pb-4 last:border-0 last:pb-0">
              <div className="flex justify-between items-start mb-1">
                <h4 className="font-medium">{app.position}</h4>
                {getStatusBadge(app.status)}
              </div>
              <p className="text-sm text-slate-600">{app.university}</p>
              <div className="flex justify-between items-center mt-2 text-xs">
                <span className="text-slate-500">Applied: {app.date_applied}</span>
              </div>
              {app.next_step && (
                <p className="text-sm text-edu-primary mt-2">Next step: {app.next_step}</p>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
