import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BookmarkX, ExternalLink, MapPin, Calendar, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import type { Tables } from "@/integrations/supabase/types";
import { Skeleton } from "@/components/ui/skeleton";

interface SavedRow {
  saved_at: string;
  listings: Tables<"listings"> | null;
}

function listingDisplayType(row: Tables<"listings">): "Research" | "Internship" {
  if (row.kind === "internship") return "Internship";
  if (row.kind === "research_project") return "Research";
  return row.research_or_internship_type === "Internship" ? "Internship" : "Research";
}

function institutionLabel(row: Tables<"listings">): string {
  if (row.kind === "internship") return row.company ?? "";
  return row.institution ?? "";
}

const Saved = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("all");

  const { data: rawRows = [], isLoading, isError, error, refetch } = useQuery({
    queryKey: ["saved_listings", user?.id],
    enabled: !!user?.id,
    queryFn: async () => {
      const uid = user!.id;
      const { data: savedRows, error: savedErr } = await supabase
        .from("saved_listings")
        .select("saved_at, listing_id")
        .eq("user_id", uid)
        .order("saved_at", { ascending: false });
      if (savedErr) throw savedErr;
      if (!savedRows?.length) return [];

      const ids = [...new Set(savedRows.map((s) => s.listing_id))];
      const { data: listingRows, error: listErr } = await supabase
        .from("listings")
        .select("*")
        .in("id", ids);
      if (listErr) throw listErr;

      const byId = new Map((listingRows ?? []).map((l) => [l.id, l]));
      return savedRows.map((s) => ({
        saved_at: s.saved_at,
        listings: byId.get(s.listing_id) ?? null,
      })) as SavedRow[];
    },
  });

  useEffect(() => {
    if (!isError) return;
    toast({
      title: "Could not load saved opportunities",
      description: error instanceof Error ? error.message : "Please refresh and try again.",
      variant: "destructive",
    });
  }, [isError, error, toast]);

  const savedItems = useMemo(() => {
    return rawRows
      .filter((r) => r.listings)
      .map((r) => {
        const listing = r.listings!;
        return {
          id: listing.id,
          title: listing.title,
          university: institutionLabel(listing),
          location: listing.location ?? "",
          type: listingDisplayType(listing),
          field: listing.field ?? "",
          deadline: listing.deadline ?? "",
          savedDate: new Date(r.saved_at).toLocaleDateString(),
          description: listing.description ?? "",
        };
      });
  }, [rawRows]);

  const removeMutation = useMutation({
    mutationFn: async (listingId: string) => {
      const { error } = await supabase
        .from("saved_listings")
        .delete()
        .eq("user_id", user!.id)
        .eq("listing_id", listingId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["saved_listings", user?.id] });
      queryClient.invalidateQueries({ queryKey: ["saved_listing_ids", user?.id] });
    },
  });

  const handleUnsave = (id: string) => {
    removeMutation.mutate(id, {
      onSuccess: () => {
        toast({
          title: "Removed from saved",
          description: "The opportunity has been removed from your saved list.",
        });
      },
    });
  };

  const filteredItems = savedItems.filter((item) => {
    if (activeTab === "all") return true;
    return item.type.toLowerCase() === activeTab;
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <DashboardHeader />
      <div className="flex">
        <DashboardSidebar />
        <main className="flex-1 p-6">
          <div className="max-w-6xl mx-auto">
            <div className="mb-6">
              <h1 className="text-3xl font-bold mb-2">Saved Opportunities</h1>
              <p className="text-gray-600">Manage your saved research opportunities and internships</p>
            </div>

            {isLoading && (
              <div className="space-y-3 mb-4">
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-20 w-full" />
              </div>
            )}
            {isError && (
              <Card className="mb-4 border-red-200">
                <CardContent className="py-6 flex items-center justify-between gap-3">
                  <p className="text-sm text-red-600">
                    Failed to load saved data. Please retry after checking your connection.
                  </p>
                  <Button variant="outline" size="sm" type="button" onClick={() => void refetch()}>
                    Retry
                  </Button>
                </CardContent>
              </Card>
            )}

            <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-6">
              <TabsList>
                <TabsTrigger value="all">All ({savedItems.length})</TabsTrigger>
                <TabsTrigger value="research">
                  Research ({savedItems.filter((i) => i.type === "Research").length})
                </TabsTrigger>
                <TabsTrigger value="internship">
                  Internships ({savedItems.filter((i) => i.type === "Internship").length})
                </TabsTrigger>
              </TabsList>

              <TabsContent value={activeTab}>
                {filteredItems.length === 0 ? (
                  <Card>
                    <CardContent className="py-12 text-center">
                      <h3 className="text-lg font-medium mb-2">No saved opportunities</h3>
                      <p className="text-gray-500 mb-4">
                        Start exploring and save opportunities you&apos;re interested in.
                      </p>
                      <Button asChild>
                        <Link to="/opportunities">Explore Opportunities</Link>
                      </Button>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="grid gap-4">
                    {filteredItems.map((item) => (
                      <Card key={item.id} className="hover:shadow-md transition-shadow">
                        <CardHeader>
                          <div className="flex justify-between items-start">
                            <div>
                              <CardTitle className="text-lg">{item.title}</CardTitle>
                              <CardDescription className="mt-1">{item.university}</CardDescription>
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge variant={item.type === "Research" ? "default" : "outline"}>
                                {item.type}
                              </Badge>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleUnsave(item.id)}
                                className="text-red-600 hover:text-red-700"
                                disabled={removeMutation.isPending}
                              >
                                {removeMutation.isPending ? (
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                  <BookmarkX className="h-4 w-4" />
                                )}
                              </Button>
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <p className="text-gray-600 mb-4">{item.description}</p>
                          <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
                            <div className="flex items-center gap-1">
                              <MapPin className="h-4 w-4" />
                              {item.location}
                            </div>
                            <div className="flex items-center gap-1">
                              <Calendar className="h-4 w-4" />
                              Deadline: {item.deadline}
                            </div>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-xs text-gray-400">Saved on {item.savedDate}</span>
                            <div className="flex gap-2">
                              <Button variant="outline" size="sm">
                                <ExternalLink className="h-4 w-4 mr-1" />
                                View Details
                              </Button>
                              <Button size="sm" className="bg-edu-primary hover:bg-edu-primary/90" asChild>
                                <Link to="/applications">Apply Now</Link>
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Saved;
