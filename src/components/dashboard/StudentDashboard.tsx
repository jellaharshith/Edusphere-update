import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { DashboardHeader } from "./DashboardHeader";
import { DashboardSidebar } from "./DashboardSidebar";
import { DashboardStats } from "./DashboardStats";
import { RecommendedOpportunities } from "./RecommendedOpportunities";
import { ApplicationStatus } from "./ApplicationStatus";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import { ensureDefaultUserSettings } from "@/lib/seedDemoData";
import { supabase } from "@/integrations/supabase/client";
import { Skeleton } from "@/components/ui/skeleton";

const StudentDashboard = () => {
  const { profile, user } = useAuth();
  const queryClient = useQueryClient();
  const userId = user?.id;

  useEffect(() => {
    if (!userId) return;
    void ensureDefaultUserSettings(userId).then(() => {
      queryClient.invalidateQueries({ queryKey: ["user_settings", userId] });
    });
  }, [userId, queryClient]);

  const { data: profileRow, isLoading: profileLoading, isError: profileError } = useQuery({
    queryKey: ["profiles", userId, "completion"],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("profile_completion")
        .eq("id", userId!)
        .single();
      if (error) throw error;
      return data;
    },
  });

  const { data: upcoming = [], isLoading: upcomingLoading, isError: upcomingError } = useQuery({
    queryKey: ["applications", userId, "upcoming"],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("applications")
        .select("position, deadline, next_step")
        .eq("user_id", userId!)
        .not("deadline", "is", null)
        .order("created_at", { ascending: false })
        .limit(2);
      if (error) throw error;
      return data ?? [];
    },
  });

  const completion = profileRow?.profile_completion ?? 60;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <DashboardHeader />
      <div className="flex-1 flex">
        <DashboardSidebar />
        <main className="flex-1 py-6 px-4 lg:px-8 overflow-auto">
          <div className="max-w-7xl mx-auto space-y-8">
            <div>
              <h1 className="text-2xl font-bold">Welcome back, {profile?.full_name || "Student"}!</h1>
              <p className="text-slate-600">
                Here&apos;s what&apos;s happening with your applications and recommendations.
              </p>
            </div>
            {(profileError || upcomingError) && (
              <Card className="border-red-200">
                <CardContent className="py-4">
                  <p className="text-sm text-red-600">
                    Some dashboard data could not be loaded. Please refresh in a few seconds.
                  </p>
                </CardContent>
              </Card>
            )}

            <DashboardStats />

            <div className="grid gap-6 md:grid-cols-3">
              <div className="md:col-span-2">
                <RecommendedOpportunities />
              </div>
              <div className="md:col-span-1">
                <ApplicationStatus />
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              <div className="md:col-span-1">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Upcoming Deadlines</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {upcomingLoading && (
                      <>
                        <Skeleton className="h-14 w-full" />
                        <Skeleton className="h-14 w-full" />
                      </>
                    )}
                    {upcoming.length === 0 && (
                      <p className="text-sm text-slate-500">No upcoming deadlines.</p>
                    )}
                    {upcoming.map((row, i) => (
                      <div
                        key={i}
                        className={`flex justify-between items-center p-3 rounded-lg border ${
                          i === 0 ? "bg-amber-50 border-amber-100" : "bg-slate-50 border-slate-100"
                        }`}
                      >
                        <div>
                          <p className="font-medium">{row.position}</p>
                          <p className="text-sm text-slate-600">Deadline: {row.deadline}</p>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>
              <div className="md:col-span-2">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Profile Completion</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {profileLoading ? (
                      <Skeleton className="h-8 w-full" />
                    ) : (
                      <div className="space-y-5">
                      <div>
                        <div className="flex justify-between items-center mb-1">
                          <p className="text-sm font-medium">Overall</p>
                          <span className="text-xs font-medium text-amber-600">{completion}%</span>
                        </div>
                        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-amber-500 rounded-full transition-all"
                            style={{ width: `${completion}%` }}
                          />
                        </div>
                      </div>
                    </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default StudentDashboard;
