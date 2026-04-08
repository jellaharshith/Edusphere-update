import { useMemo, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, BookOpen } from "lucide-react";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { ProjectCard } from "@/components/research/ProjectCard";
import { ProjectFilters } from "@/components/research/ProjectFilters";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import type { Tables } from "@/integrations/supabase/types";
import { useToast } from "@/hooks/use-toast";

export interface ResearchProject {
  id: string;
  title: string;
  institution: string;
  location: string;
  field: string;
  duration: string;
  deadline: string;
  description: string;
  requirements: string[];
  logo: string;
  professor: string;
  funding: "Funded" | "Unfunded" | "Partially Funded";
}

function mapRow(row: Tables<"listings">): ResearchProject {
  const f = row.funding ?? "Unfunded";
  const funding =
    f === "Funded" || f === "Unfunded" || f === "Partially Funded"
      ? f
      : "Unfunded";
  return {
    id: row.id,
    title: row.title,
    institution: row.institution ?? "",
    location: row.location ?? "",
    field: row.field ?? "",
    duration: row.duration ?? "",
    deadline: row.deadline ?? "",
    description: row.description ?? "",
    requirements: row.requirements ?? [],
    logo: row.logo_url ?? "",
    professor: row.professor ?? "",
    funding,
  };
}

const ResearchProjects = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedField, setSelectedField] = useState<string>("");
  const [selectedFunding, setSelectedFunding] = useState<string>("");

  const { data: rows, isLoading, error, refetch } = useQuery({
    queryKey: ["listings", "research_project"],
    queryFn: async () => {
      const { data, error: qErr } = await supabase
        .from("listings")
        .select("*")
        .eq("kind", "research_project")
        .eq("is_published", true)
        .order("created_at", { ascending: false });
      if (qErr) throw qErr;
      return data ?? [];
    },
  });

  const { data: savedIdSet } = useQuery({
    queryKey: ["saved_listing_ids", user?.id],
    enabled: !!user?.id,
    queryFn: async () => {
      const { data, error: sErr } = await supabase
        .from("saved_listings")
        .select("listing_id")
        .eq("user_id", user!.id);
      if (sErr) throw sErr;
      return new Set((data ?? []).map((r) => r.listing_id));
    },
  });

  const toggleSave = useMutation({
    mutationFn: async ({ listingId, save }: { listingId: string; save: boolean }) => {
      if (!user?.id) return;
      if (save) {
        const { error: insErr } = await supabase.from("saved_listings").insert({
          user_id: user.id,
          listing_id: listingId,
        });
        if (insErr) throw insErr;
      } else {
        const { error: delErr } = await supabase
          .from("saved_listings")
          .delete()
          .eq("user_id", user.id)
          .eq("listing_id", listingId);
        if (delErr) throw delErr;
      }
    },
    onMutate: async ({ listingId, save }) => {
      await queryClient.cancelQueries({ queryKey: ["saved_listing_ids", user?.id] });
      const previous = queryClient.getQueryData<Set<string>>(["saved_listing_ids", user?.id]);
      const next = new Set(previous ?? []);
      if (save) next.add(listingId);
      else next.delete(listingId);
      queryClient.setQueryData(["saved_listing_ids", user?.id], next);
      return { previous };
    },
    onError: (_error, _vars, ctx) => {
      if (ctx?.previous) queryClient.setQueryData(["saved_listing_ids", user?.id], ctx.previous);
      toast({
        title: "Could not update saved project",
        description: "Please try again.",
        variant: "destructive",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["saved_listing_ids", user?.id] });
      queryClient.invalidateQueries({ queryKey: ["saved_listings", user?.id] });
    },
  });

  const researchProjects = useMemo(() => (rows ?? []).map(mapRow), [rows]);

  const filteredProjects = researchProjects.filter((project) => {
    const matchesSearch =
      project.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      project.institution.toLowerCase().includes(searchQuery.toLowerCase()) ||
      project.professor.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesField = !selectedField || selectedField === "all" || project.field === selectedField;
    const matchesFunding =
      !selectedFunding || selectedFunding === "all" || project.funding === selectedFunding;

    return matchesSearch && matchesField && matchesFunding;
  });

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <DashboardHeader />
      <div className="flex-1 flex">
        <DashboardSidebar />
        <main className="flex-1 py-6 px-4 lg:px-8">
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="flex flex-col lg:flex-row justify-between gap-4 items-start lg:items-center">
              <div>
                <h1 className="text-2xl font-bold flex items-center">
                  <BookOpen className="mr-2 h-6 w-6" />
                  Research Projects
                </h1>
                <p className="text-slate-600">Discover and apply for research opportunities worldwide</p>
              </div>
              <Button>Submit a Project</Button>
            </div>

            {error && (
              <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700 flex items-center justify-between gap-3">
                <span>Could not load projects. Check database/migrations, then retry.</span>
                <Button variant="outline" size="sm" onClick={() => void refetch()} type="button">
                  Retry
                </Button>
              </div>
            )}

            <div className="grid gap-6 md:grid-cols-[300px,1fr]">
              <ProjectFilters onFieldChange={setSelectedField} onFundingChange={setSelectedFunding} />

              <div className="space-y-6">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
                  <Input
                    placeholder="Search projects by title, institution, or professor..."
                    className="pl-10"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>

                {isLoading && <p className="text-slate-600">Loading projects…</p>}

                {!isLoading && filteredProjects.length === 0 ? (
                  <div className="text-center py-10">
                    <h3 className="text-lg font-medium">No projects found</h3>
                    <p className="text-slate-500 mt-2">Try adjusting your search or filters</p>
                  </div>
                ) : (
                  <div className="grid gap-4">
                    {filteredProjects.map((project) => (
                      <ProjectCard
                        key={project.id}
                        project={project}
                        isSaved={savedIdSet?.has(project.id) ?? false}
                        canSave={!!user}
                        isSaving={toggleSave.isPending}
                        onToggleSave={() => {
                          if (!user) return;
                          const next = !savedIdSet?.has(project.id);
                          toggleSave.mutate({ listingId: project.id, save: next });
                        }}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default ResearchProjects;
