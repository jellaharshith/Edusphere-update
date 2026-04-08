import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export function DashboardStats() {
  const { user } = useAuth();

  const { data: appCount = 0 } = useQuery({
    queryKey: ["applications", user?.id, "count"],
    enabled: !!user?.id,
    queryFn: async () => {
      const { count, error } = await supabase
        .from("applications")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user!.id);
      if (error) throw error;
      return count ?? 0;
    },
  });

  const { data: savedCount = 0 } = useQuery({
    queryKey: ["saved_listings", user?.id, "count"],
    enabled: !!user?.id,
    queryFn: async () => {
      const { count, error } = await supabase
        .from("saved_listings")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user!.id);
      if (error) throw error;
      return count ?? 0;
    },
  });

  const { data: unread = 0 } = useQuery({
    queryKey: ["conversations", user?.id, "unread"],
    enabled: !!user?.id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("conversations")
        .select("unread_count")
        .eq("user_id", user!.id);
      if (error) throw error;
      return (data ?? []).reduce((s, r) => s + (r.unread_count ?? 0), 0);
    },
  });

  const { data: viewed = 0 } = useQuery({
    queryKey: ["profiles", user?.id, "opportunities_viewed"],
    enabled: !!user?.id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("opportunities_viewed, profile_views")
        .eq("id", user!.id)
        .single();
      if (error) throw error;
      return data?.opportunities_viewed ?? data?.profile_views ?? 0;
    },
  });

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">Opportunities Viewed</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{viewed}</div>
          <p className="text-xs text-muted-foreground mt-1">Tracked in your profile</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">Applications</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{appCount}</div>
          <p className="text-xs text-muted-foreground mt-1">Total submitted</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">Saved listings</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{savedCount}</div>
          <p className="text-xs text-muted-foreground mt-1">Bookmarked opportunities</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">Unread messages</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{unread}</div>
          <p className="text-xs text-muted-foreground mt-1">Across conversations</p>
        </CardContent>
      </Card>
    </div>
  );
}
