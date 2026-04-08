import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { Tables } from "@/integrations/supabase/types";

function mapRow(row: Tables<"listings">) {
  const sub = row.research_or_internship_type ?? "Research";
  return {
    id: row.id,
    title: row.title,
    university: row.institution ?? "",
    location: row.location ?? "",
    type: sub === "Internship" ? ("Internship" as const) : ("Research" as const),
    field: row.field ?? "",
    deadline: row.deadline ?? "",
    logo: row.logo_url ?? "",
  };
}

function OpportunityCardMini({
  opportunity,
  isSaved,
  canSave,
  onToggleSave,
}: {
  opportunity: ReturnType<typeof mapRow>;
  isSaved: boolean;
  canSave: boolean;
  onToggleSave: () => void;
}) {
  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-2">
        <div className="flex justify-between items-start">
          <div className="flex items-center gap-4">
            <img
              src={opportunity.logo}
              alt={opportunity.university}
              className="w-10 h-10 rounded-md object-cover"
            />
            <div>
              <CardTitle className="text-base">{opportunity.title}</CardTitle>
              <CardDescription className="mt-1">{opportunity.university}</CardDescription>
            </div>
          </div>
          {canSave && (
            <Button variant="ghost" size="icon" type="button" onClick={onToggleSave}>
              {isSaved ? (
                <BookmarkCheck className="h-5 w-5 text-edu-primary" />
              ) : (
                <Bookmark className="h-5 w-5" />
              )}
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-center text-sm text-muted-foreground mb-3">
          <span className="mr-2">{opportunity.location}</span>
          <span>•</span>
          <span className="mx-2">{opportunity.field}</span>
        </div>

        <div className="flex items-center justify-between">
          <Badge variant={opportunity.type === "Research" ? "default" : "outline"}>
            {opportunity.type}
          </Badge>
          <div className="text-xs text-slate-500">Deadline: {opportunity.deadline}</div>
        </div>

        <div className="mt-4">
          <Button size="sm" className="w-full bg-edu-primary hover:bg-edu-primary/90" asChild>
            <Link to="/opportunities">View Details</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export function RecommendedOpportunities() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: rows = [] } = useQuery({
    queryKey: ["listings", "research_internship", "recommended"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("listings")
        .select("*")
        .eq("kind", "research_internship")
        .eq("is_published", true)
        .order("created_at", { ascending: false })
        .limit(3);
      if (error) throw error;
      return data ?? [];
    },
  });

  const opportunities = rows.map(mapRow);

  const { data: savedIdSet } = useQuery({
    queryKey: ["saved_listing_ids", user?.id],
    enabled: !!user?.id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("saved_listings")
        .select("listing_id")
        .eq("user_id", user!.id);
      if (error) throw error;
      return new Set((data ?? []).map((r) => r.listing_id));
    },
  });

  const toggleSave = useMutation({
    mutationFn: async ({ listingId, save }: { listingId: string; save: boolean }) => {
      if (!user?.id) return;
      if (save) {
        const { error } = await supabase.from("saved_listings").insert({ user_id: user.id, listing_id: listingId });
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("saved_listings")
          .delete()
          .eq("user_id", user.id)
          .eq("listing_id", listingId);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["saved_listing_ids", user?.id] });
    },
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-lg">Recommended For You</h3>
        <Button variant="link" className="text-edu-primary" asChild>
          <Link to="/opportunities">View All</Link>
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {opportunities.map((opportunity) => (
          <OpportunityCardMini
            key={opportunity.id}
            opportunity={opportunity}
            isSaved={savedIdSet?.has(opportunity.id) ?? false}
            canSave={!!user}
            onToggleSave={() => {
              if (!user) return;
              toggleSave.mutate({ listingId: opportunity.id, save: !savedIdSet?.has(opportunity.id) });
            }}
          />
        ))}
      </div>
    </div>
  );
}
