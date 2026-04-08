import { useQuery } from "@tanstack/react-query";
import { DashboardHeader } from "./DashboardHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import { Users, FileText, Calendar, Award } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

const ProfessorDashboard = () => {
  const { profile } = useAuth();
  const professorId = profile?.id;

  const { data: openPositions = 0 } = useQuery({
    queryKey: ["prof_stats", professorId, "open"],
    enabled: !!professorId,
    queryFn: async () => {
      const { count, error } = await supabase
        .from("listings")
        .select("*", { count: "exact", head: true })
        .eq("posted_by", professorId!)
        .eq("is_published", true);
      if (error) throw error;
      return count ?? 0;
    },
  });

  const { data: listingIds = [] } = useQuery({
    queryKey: ["prof_listing_ids", professorId],
    enabled: !!professorId,
    queryFn: async () => {
      const { data, error } = await supabase.from("listings").select("id").eq("posted_by", professorId!);
      if (error) throw error;
      return (data ?? []).map((r) => r.id);
    },
  });

  const { data: pendingReviews = 0 } = useQuery({
    queryKey: ["prof_stats", professorId, "pending", listingIds.join(",")],
    enabled: !!professorId && listingIds.length > 0,
    queryFn: async () => {
      const { count, error } = await supabase
        .from("applications")
        .select("*", { count: "exact", head: true })
        .in("listing_id", listingIds)
        .eq("status", "pending");
      if (error) throw error;
      return count ?? 0;
    },
  });

  const { data: activeProjects = 0 } = useQuery({
    queryKey: ["prof_stats", professorId, "projects"],
    enabled: !!professorId,
    queryFn: async () => {
      const { count, error } = await supabase
        .from("listings")
        .select("*", { count: "exact", head: true })
        .eq("posted_by", professorId!)
        .eq("kind", "research_project");
      if (error) throw error;
      return count ?? 0;
    },
  });

  const { data: activeStudents = 0 } = useQuery({
    queryKey: ["prof_stats", professorId, "students", listingIds.join(",")],
    enabled: !!professorId && listingIds.length > 0,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("applications")
        .select("user_id")
        .in("listing_id", listingIds);
      if (error) throw error;
      const unique = new Set((data ?? []).map((r) => r.user_id));
      return unique.size;
    },
  });

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <DashboardHeader />
      <main className="flex-1 py-6 px-4 lg:px-8 overflow-auto">
        <div className="max-w-7xl mx-auto space-y-8">
          <div>
            <h1 className="text-2xl font-bold">Welcome, Professor {profile?.full_name || "Professor"}!</h1>
            <p className="text-slate-600">Manage your research opportunities and review student applications.</p>
          </div>

          <div className="grid gap-6 md:grid-cols-4">
            <Card>
              <CardContent className="flex items-center p-6">
                <div className="flex items-center space-x-4">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Users className="h-6 w-6 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{activeStudents}</p>
                    <p className="text-sm text-slate-600">Applicants</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="flex items-center p-6">
                <div className="flex items-center space-x-4">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <FileText className="h-6 w-6 text-green-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{openPositions}</p>
                    <p className="text-sm text-slate-600">Open Positions</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="flex items-center p-6">
                <div className="flex items-center space-x-4">
                  <div className="p-2 bg-amber-100 rounded-lg">
                    <Calendar className="h-6 w-6 text-amber-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{pendingReviews}</p>
                    <p className="text-sm text-slate-600">Pending Reviews</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="flex items-center p-6">
                <div className="flex items-center space-x-4">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <Award className="h-6 w-6 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{activeProjects}</p>
                    <p className="text-sm text-slate-600">Research Projects</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Recent Applications</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-slate-600">
                  Applications to your postings appear here once students apply to listings you own.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Active Research Projects</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-slate-600">
                  Post opportunities with your professor account to see them listed under your projects.
                </p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-4">
                <button
                  type="button"
                  className="p-4 text-left bg-blue-50 rounded-lg border border-blue-100 hover:bg-blue-100 transition-colors"
                >
                  <div className="font-medium text-blue-900">Post New Position</div>
                  <div className="text-sm text-blue-600">Create research opportunities</div>
                </button>
                <button
                  type="button"
                  className="p-4 text-left bg-green-50 rounded-lg border border-green-100 hover:bg-green-100 transition-colors"
                >
                  <div className="font-medium text-green-900">Review Applications</div>
                  <div className="text-sm text-green-600">Evaluate student applications</div>
                </button>
                <button
                  type="button"
                  className="p-4 text-left bg-amber-50 rounded-lg border border-amber-100 hover:bg-amber-100 transition-colors"
                >
                  <div className="font-medium text-amber-900">Manage Projects</div>
                  <div className="text-sm text-amber-600">Update project status</div>
                </button>
                <button
                  type="button"
                  className="p-4 text-left bg-purple-50 rounded-lg border border-purple-100 hover:bg-purple-100 transition-colors"
                >
                  <div className="font-medium text-purple-900">View Analytics</div>
                  <div className="text-sm text-purple-600">Track engagement metrics</div>
                </button>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default ProfessorDashboard;
