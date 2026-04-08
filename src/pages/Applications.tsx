import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { FileText, Calendar, Eye, Download, ClipboardList } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import type { Tables } from "@/integrations/supabase/types";

type AppRow = Tables<"applications">;

function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return iso;
  }
}

const Applications = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: applications = [], isLoading } = useQuery({
    queryKey: ["applications", user?.id],
    enabled: !!user?.id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("applications")
        .select("*")
        .eq("user_id", user!.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as AppRow[];
    },
  });

  const [activeTab, setActiveTab] = useState("all");

  const withdrawMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("applications").update({ status: "withdrawn" }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["applications", user?.id] });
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

  const filteredApplications = applications.filter((app) => {
    if (activeTab === "all") return true;
    return app.status === activeTab;
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <DashboardHeader />
      <div className="flex">
        <DashboardSidebar />
        <main className="flex-1 p-6">
          <div className="max-w-6xl mx-auto">
            <div className="mb-6">
              <h1 className="text-3xl font-bold mb-2">My Applications</h1>
              <p className="text-gray-600">Track and manage your application status</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <Card>
                <CardContent className="p-4">
                  <div className="text-2xl font-bold text-blue-600">
                    {applications.filter((a) => a.status === "pending").length}
                  </div>
                  <div className="text-sm text-gray-600">Under Review</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="text-2xl font-bold text-purple-600">
                    {applications.filter((a) => a.status === "interview").length}
                  </div>
                  <div className="text-sm text-gray-600">Interviews</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="text-2xl font-bold text-green-600">
                    {applications.filter((a) => a.status === "accepted").length}
                  </div>
                  <div className="text-sm text-gray-600">Accepted</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="text-2xl font-bold text-gray-600">{applications.length}</div>
                  <div className="text-sm text-gray-600">Total</div>
                </CardContent>
              </Card>
            </div>

            {isLoading && <p className="text-gray-600">Loading applications…</p>}

            {!isLoading && applications.length === 0 ? (
              <Card>
                <CardContent className="py-16 text-center">
                  <ClipboardList className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No applications yet</h3>
                  <p className="text-gray-500 mb-6 max-w-md mx-auto">
                    You haven&apos;t applied to any opportunities. Browse available research positions and internships to get started.
                  </p>
                  <Button asChild>
                    <Link to="/opportunities">Browse Opportunities</Link>
                  </Button>
                </CardContent>
              </Card>
            ) : (
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="mb-6">
                <TabsTrigger value="all">All</TabsTrigger>
                <TabsTrigger value="pending">Under Review</TabsTrigger>
                <TabsTrigger value="interview">Interview</TabsTrigger>
                <TabsTrigger value="accepted">Accepted</TabsTrigger>
                <TabsTrigger value="rejected">Rejected</TabsTrigger>
              </TabsList>

              <TabsContent value={activeTab}>
                <div className="space-y-4">
                  {filteredApplications.length === 0 && (
                    <Card>
                      <CardContent className="py-8 text-center">
                        <p className="text-gray-500">No applications in this category.</p>
                      </CardContent>
                    </Card>
                  )}
                  {filteredApplications.map((app) => (
                    <Card key={app.id}>
                      <CardHeader>
                        <div className="flex justify-between items-start">
                          <div>
                            <CardTitle className="text-lg">{app.position}</CardTitle>
                            <CardDescription>{app.university}</CardDescription>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline">{app.app_type}</Badge>
                            {getStatusBadge(app.status)}
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                          <div>
                            <div className="flex items-center gap-4 text-sm text-gray-600 mb-4">
                              <div className="flex items-center gap-1">
                                <Calendar className="h-4 w-4" />
                                Applied: {formatDate(app.date_applied)}
                              </div>
                              {app.deadline && (
                                <div className="flex items-center gap-1">
                                  <Calendar className="h-4 w-4" />
                                  Deadline: {app.deadline}
                                </div>
                              )}
                            </div>

                            {app.next_step && (
                              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
                                <h4 className="font-medium text-blue-900 mb-1">Next Step</h4>
                                <p className="text-sm text-blue-800">{app.next_step}</p>
                              </div>
                            )}

                            <div>
                              <h4 className="font-medium mb-2">Application Progress</h4>
                              <Progress value={app.progress} className="mb-2" />
                              <p className="text-sm text-gray-600">{app.progress}% complete</p>
                            </div>
                          </div>

                          <div>
                            <h4 className="font-medium mb-2">Submitted Documents</h4>
                            <div className="space-y-2 mb-4">
                              {app.documents.map((doc, index) => (
                                <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                                  <div className="flex items-center gap-2">
                                    <FileText className="h-4 w-4" />
                                    <span className="text-sm">{doc}</span>
                                  </div>
                                  <div className="flex gap-1">
                                    <Button variant="ghost" size="sm">
                                      <Eye className="h-4 w-4" />
                                    </Button>
                                    <Button variant="ghost" size="sm">
                                      <Download className="h-4 w-4" />
                                    </Button>
                                  </div>
                                </div>
                              ))}
                            </div>

                            <div className="flex gap-2">
                              <Button variant="outline" size="sm">
                                View Details
                              </Button>
                              {app.status === "pending" && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => withdrawMutation.mutate(app.id)}
                                  className="text-red-600 hover:text-red-700"
                                >
                                  Withdraw
                                </Button>
                              )}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>
            </Tabs>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Applications;
