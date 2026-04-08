import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";

const BASE_FIELDS = ["Technology", "Computer Science", "Engineering", "Biology", "Physics", "Data Science"];
const BASE_TYPES = ["Internship", "Research Internship", "Research Project"];

interface OpportunityFiltersProps {
  fields: string[];
  types: string[];
  onFieldChange: (field: string) => void;
  onTypeChange: (type: string) => void;
  locationQuery: string;
  onLocationChange: (loc: string) => void;
}

export function OpportunityFilters({
  fields,
  types,
  onFieldChange,
  onTypeChange,
  locationQuery,
  onLocationChange,
}: OpportunityFiltersProps) {
  const allFields = useMemo(() => {
    const set = new Set([...BASE_FIELDS, ...fields]);
    return Array.from(set).sort();
  }, [fields]);

  const allTypes = useMemo(() => {
    const set = new Set([...BASE_TYPES, ...types]);
    return Array.from(set).sort();
  }, [types]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Filters</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Field</label>
          <Select onValueChange={onFieldChange}>
            <SelectTrigger>
              <SelectValue placeholder="All Fields" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all-fields">All Fields</SelectItem>
              {allFields.map((f) => (
                <SelectItem key={f} value={f}>{f}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Location</label>
          <Input
            placeholder="Filter by city or state..."
            value={locationQuery}
            onChange={(e) => onLocationChange(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Type</label>
          <Select onValueChange={onTypeChange}>
            <SelectTrigger>
              <SelectValue placeholder="All Types" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all-types">All Types</SelectItem>
              {allTypes.map((t) => (
                <SelectItem key={t} value={t}>{t}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </CardContent>
    </Card>
  );
}
