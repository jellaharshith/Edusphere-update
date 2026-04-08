import { useCallback, useMemo, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search } from "lucide-react";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { OpportunityCard } from "@/components/opportunities/OpportunityCard";
import { OpportunityFilters } from "@/components/opportunities/OpportunityFilters";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import type { Tables } from "@/integrations/supabase/types";
import { useToast } from "@/hooks/use-toast";

export interface Opportunity {
  id: string;
  title: string;
  institution: string;
  location: string;
  type: string;
  field: string;
  duration: string;
  deadline: string;
  description: string;
  requirements: string[];
  logo: string;
  apply_url?: string | null;
}

const KIND_LABELS: Record<string, string> = {
  internship: "Internship",
  research_internship: "Research Internship",
  research_project: "Research Project",
};

function mapListingToOpportunity(row: Tables<"listings">): Opportunity {
  return {
    id: row.id,
    title: row.title,
    institution: row.institution ?? "",
    location: row.location ?? "",
    type: KIND_LABELS[row.kind] ?? row.research_or_internship_type ?? "Other",
    field: row.field ?? "",
    duration: row.duration ?? "",
    deadline: row.deadline ?? "",
    description: row.description ?? "",
    requirements: row.requirements ?? [],
    logo: row.logo_url ?? "",
    apply_url: row.apply_url,
  };
}

const Opportunities = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedField, setSelectedField] = useState<string>("");
  const [selectedType, setSelectedType] = useState<string>("");
  const [locationQuery, setLocationQuery] = useState("");

  const { data: rows, isLoading, error, refetch } = useQuery({
    queryKey: ["listings", "all"],
    queryFn: async () => {
      const { data, error: qErr } = await supabase
        .from("listings")
        .select("*")
        .eq("is_published", true)
        .order("created_at", { ascending: false })
        .limit(5000);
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
      if (ctx?.previous) {
        queryClient.setQueryData(["saved_listing_ids", user?.id], ctx.previous);
      }
      toast({
        title: "Could not update saved item",
        description: "Please try again.",
        variant: "destructive",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["saved_listing_ids", user?.id] });
      queryClient.invalidateQueries({ queryKey: ["saved_listings", user?.id] });
    },
  });

  const [visibleCount, setVisibleCount] = useState(30);

  const KIND_PRIORITY: Record<string, number> = {
    research_project: 0,
    research_internship: 1,
    internship: 2,
  };

  const opportunities = useMemo(() => {
    const mapped = (rows ?? []).map(mapListingToOpportunity);
    const rawRows = rows ?? [];
    const indexed = mapped.map((opp, i) => ({ opp, kind: rawRows[i]?.kind ?? "internship" }));
    indexed.sort((a, b) => (KIND_PRIORITY[a.kind] ?? 9) - (KIND_PRIORITY[b.kind] ?? 9));
    return indexed.map((x) => x.opp);
  }, [rows]);

  const uniqueFields = useMemo(() => {
    const set = new Set<string>();
    for (const o of opportunities) {
      if (o.field) set.add(o.field);
    }
    return Array.from(set).sort();
  }, [opportunities]);

  const uniqueTypes = useMemo(() => {
    const set = new Set<string>();
    for (const o of opportunities) {
      if (o.type) set.add(o.type);
    }
    return Array.from(set).sort();
  }, [opportunities]);

  const filteredOpportunities = useMemo(() => {
    const q = searchQuery.toLowerCase();
    const locQ = locationQuery.toLowerCase();
    return opportunities.filter((opp) => {
      const matchesSearch =
        !q ||
        opp.title.toLowerCase().includes(q) ||
        opp.institution.toLowerCase().includes(q) ||
        opp.location.toLowerCase().includes(q);
      const matchesField =
        !selectedField || selectedField === "all-fields" || opp.field === selectedField;
      const matchesType =
        !selectedType || selectedType === "all-types" || opp.type === selectedType;
      const matchesLocation = !locQ || opp.location.toLowerCase().includes(locQ);
      return matchesSearch && matchesField && matchesType && matchesLocation;
    });
  }, [opportunities, searchQuery, selectedField, selectedType, locationQuery]);

  const visibleOpportunities = filteredOpportunities.slice(0, visibleCount);
  const hasMore = visibleCount < filteredOpportunities.length;

  const handleShowMore = useCallback(() => {
    setVisibleCount((prev) => prev + 30);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <DashboardHeader />
      <div className="flex-1 flex">
        <DashboardSidebar />
        <main className="flex-1 py-6 px-4 lg:px-8">
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="flex flex-col lg:flex-row justify-between gap-4 items-start lg:items-center">
              <div>
                <h1 className="text-2xl font-bold">Research & Internship Opportunities</h1>
                <p className="text-slate-600">Discover and apply for opportunities worldwide</p>
              </div>
              <Button>Post Opportunity</Button>
            </div>

            {error && (
              <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700 flex items-center justify-between gap-3">
                <span>Could not load opportunities. Check database/migrations, then retry.</span>
                <Button variant="outline" size="sm" onClick={() => void refetch()} type="button">
                  Retry
                </Button>
              </div>
            )}

            <div className="grid gap-6 md:grid-cols-[300px,1fr]">
              <OpportunityFilters
                fields={uniqueFields}
                types={uniqueTypes}
                onFieldChange={setSelectedField}
                onTypeChange={setSelectedType}
                locationQuery={locationQuery}
                onLocationChange={setLocationQuery}
              />

              <div className="space-y-6">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
                  <Input
                    placeholder="Search opportunities..."
                    className="pl-10"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>

                <p className="text-sm text-slate-500">
                  Showing {visibleOpportunities.length} of {filteredOpportunities.length} results
                </p>

                <div className="grid gap-4">
                  {isLoading && <p className="text-slate-600">Loading opportunities…</p>}
                  {!isLoading && filteredOpportunities.length === 0 && (
                    <div className="text-center py-10">
                      <h3 className="text-lg font-medium">No opportunities found</h3>
                      <p className="text-slate-500 mt-2">Try adjusting your search or filters</p>
                    </div>
                  )}
                  {!isLoading &&
                    visibleOpportunities.map((opportunity) => (
                      <OpportunityCard
                        key={opportunity.id}
                        opportunity={opportunity}
                        isSaved={savedIdSet?.has(opportunity.id) ?? false}
                        canSave={!!user}
                        isSaving={toggleSave.isPending}
                        onToggleSave={() => {
                          if (!user) return;
                          const next = !savedIdSet?.has(opportunity.id);
                          toggleSave.mutate({ listingId: opportunity.id, save: next });
                        }}
                      />
                    ))}
                </div>

                {hasMore && (
                  <div className="text-center pt-2">
                    <Button variant="outline" onClick={handleShowMore}>
                      Show More ({filteredOpportunities.length - visibleCount} remaining)
                    </Button>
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

export default Opportunities;
