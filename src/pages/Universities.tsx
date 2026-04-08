import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { UniversityCard } from "@/components/universities/UniversityCard";
import { UniversityFilters } from "@/components/universities/UniversityFilters";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

export interface UniversityRow {
  id: string;
  name: string;
  country: string;
  type: string;
  ranking: string;
  image: string;
  opportunities: number;
}

function mapUniversity(row: Tables<"universities">): UniversityRow {
  return {
    id: row.id,
    name: row.name,
    country: row.country,
    type: row.uni_type,
    ranking: row.ranking ?? "",
    image: row.image_url ?? "",
    opportunities: row.opportunities_count,
  };
}

const Universities = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCountry, setSelectedCountry] = useState<string>("");
  const [selectedType, setSelectedType] = useState<string>("");

  const { data: rows, isLoading, error } = useQuery({
    queryKey: ["universities"],
    queryFn: async () => {
      const { data, error: qErr } = await supabase
        .from("universities")
        .select("*")
        .order("name", { ascending: true });
      if (qErr) throw qErr;
      return data ?? [];
    },
  });

  const universities = useMemo(() => (rows ?? []).map(mapUniversity), [rows]);

  const filteredUniversities = universities.filter((uni) => {
    const matchesSearch =
      uni.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      uni.country.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCountry =
      !selectedCountry || selectedCountry === "all-countries" || uni.country === selectedCountry;
    const matchesType = !selectedType || selectedType === "all-types" || uni.type === selectedType;

    return matchesSearch && matchesCountry && matchesType;
  });

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-grow pt-16">
        <section className="bg-slate-50 py-12">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto text-center">
              <h1 className="text-3xl md:text-4xl font-bold mb-4">Explore Top Universities</h1>
              <p className="text-slate-700 mb-6">
                Discover world-class institutions and their research opportunities
              </p>
              <div className="relative max-w-xl mx-auto">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
                <Input
                  placeholder="Search for universities..."
                  className="pl-10 pr-4 py-2"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
          </div>
        </section>

        <section className="py-12">
          <div className="container mx-auto px-4">
            {error && (
              <p className="text-center text-sm text-red-600 mb-6">
                Could not load universities. Apply database migrations in Supabase, then refresh.
              </p>
            )}
            <div className="flex flex-col lg:flex-row gap-8">
              <div className="w-full lg:w-64 flex-shrink-0">
                <UniversityFilters onCountryChange={setSelectedCountry} onTypeChange={setSelectedType} />
              </div>

              <div className="flex-1">
                {isLoading && <p className="text-slate-600">Loading universities…</p>}
                {!isLoading && (
                  <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {filteredUniversities.map((uni) => (
                      <UniversityCard key={uni.id} university={uni} />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Universities;
