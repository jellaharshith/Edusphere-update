import { useMemo, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Briefcase } from "lucide-react";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { InternshipCard } from "@/components/internships/InternshipCard";
import { InternshipFilters } from "@/components/internships/InternshipFilters";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import type { Tables } from "@/integrations/supabase/types";
import { useToast } from "@/hooks/use-toast";

export interface Internship {
  id: string;
  title: string;
  company: string;
  location: string;
  field: string;
  duration: string;
  deadline: string;
  description: string;
  requirements: string[];
  logo: string;
  paid: boolean;
  stipend?: string;
  apply_url?: string | null;
}

function mapRow(row: Tables<"listings">): Internship {
  return {
    id: row.id,
    title: row.title,
    company: row.company ?? "",
    location: row.location ?? "",
    field: row.field ?? "",
    duration: row.duration ?? "",
    deadline: row.deadline ?? "",
    description: row.description ?? "",
    requirements: row.requirements ?? [],
    logo: row.logo_url ?? "",
    paid: row.paid ?? false,
    stipend: row.stipend ?? undefined,
    apply_url: row.apply_url,
  };
}

const Internships = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedField, setSelectedField] = useState<string>("");
  const [selectedPaid, setSelectedPaid] = useState<string>("");
  const [locationQuery, setLocationQuery] = useState("");

  const { data: rows, isLoading, error, refetch } = useQuery({
    queryKey: ["listings", "internship"],
    queryFn: async () => {
      const { data, error: qErr } = await supabase
        .from("listings")
        .select("*")
        .eq("kind", "internship")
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
        title: "Could not update saved internship",
        description: "Please try again.",
        variant: "destructive",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["saved_listing_ids", user?.id] });
      queryClient.invalidateQueries({ queryKey: ["saved_listings", user?.id] });
    },
  });

  const internships = useMemo(() => (rows ?? []).map(mapRow), [rows]);

  const uniqueFields = useMemo(() => {
    const set = new Set<string>();
    for (const i of internships) {
      if (i.field) set.add(i.field);
    }
    return Array.from(set).sort();
  }, [internships]);

  const filteredInternships = internships.filter((internship) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      internship.title.toLowerCase().includes(q) ||
      internship.company.toLowerCase().includes(q) ||
      internship.location.toLowerCase().includes(q);
    const matchesField = !selectedField || selectedField === "all" || internship.field === selectedField;
    const matchesPaid =
      !selectedPaid ||
      selectedPaid === "all" ||
      (selectedPaid === "paid" && internship.paid) ||
      (selectedPaid === "unpaid" && !internship.paid);
    const locQ = locationQuery.toLowerCase();
    const matchesLocation = !locQ || internship.location.toLowerCase().includes(locQ);

    return matchesSearch && matchesField && matchesPaid && matchesLocation;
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
                  <Briefcase className="mr-2 h-6 w-6" />
                  Internship Opportunities
                </h1>
                <p className="text-slate-600">Find internships at top companies worldwide</p>
              </div>
              <Button>Post an Internship</Button>
            </div>

            {error && (
              <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700 flex items-center justify-between gap-3">
                <span>Could not load internships. Check database/migrations, then retry.</span>
                <Button variant="outline" size="sm" onClick={() => void refetch()} type="button">
                  Retry
                </Button>
              </div>
            )}

            <div className="grid gap-6 md:grid-cols-[300px,1fr]">
              <InternshipFilters
                fields={uniqueFields}
                onFieldChange={setSelectedField}
                onPaidChange={setSelectedPaid}
                locationQuery={locationQuery}
                onLocationChange={setLocationQuery}
              />

              <div className="space-y-6">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
                  <Input
                    placeholder="Search internships by title, company, or location..."
                    className="pl-10"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>

                {isLoading && <p className="text-slate-600">Loading internships…</p>}

                {!isLoading && filteredInternships.length === 0 ? (
                  <div className="text-center py-10">
                    <h3 className="text-lg font-medium">No internships found</h3>
                    <p className="text-slate-500 mt-2">Try adjusting your search or filters</p>
                  </div>
                ) : (
                  <div className="grid gap-4">
                    {filteredInternships.map((internship) => (
                      <InternshipCard
                        key={internship.id}
                        internship={internship}
                        isSaved={savedIdSet?.has(internship.id) ?? false}
                        canSave={!!user}
                        isSaving={toggleSave.isPending}
                        onToggleSave={() => {
                          if (!user) return;
                          const next = !savedIdSet?.has(internship.id);
                          toggleSave.mutate({ listingId: internship.id, save: next });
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

export default Internships;
