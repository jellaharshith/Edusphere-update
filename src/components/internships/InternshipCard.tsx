import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BookmarkCheck, BookmarkPlus, Loader2, Sparkles, ExternalLink } from "lucide-react";
import { CompanyAvatar } from "@/components/ui/CompanyAvatar";
import type { Internship } from "@/pages/Internships";

interface InternshipCardProps {
  internship: Internship;
  isSaved?: boolean;
  canSave?: boolean;
  onToggleSave?: () => void;
  isSaving?: boolean;
}

export function InternshipCard({
  internship,
  isSaved = false,
  canSave = false,
  onToggleSave,
  isSaving = false,
}: InternshipCardProps) {
  const navigate = useNavigate();
  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-6">
        <div className="flex gap-4">
          <CompanyAvatar name={internship.company} logo={internship.logo} />
          <div className="flex-1">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-semibold text-lg">{internship.title}</h3>
                <p className="text-slate-600">{internship.company}</p>
              </div>
              {canSave && onToggleSave && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={onToggleSave}
                  type="button"
                  disabled={isSaving}
                  title={isSaving ? "Saving..." : "Toggle saved"}
                >
                  {isSaving ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : isSaved ? (
                    <BookmarkCheck className="h-5 w-5 text-edu-primary" />
                  ) : (
                    <BookmarkPlus className="h-5 w-5" />
                  )}
                </Button>
              )}
            </div>

            <div className="flex flex-wrap gap-2 mt-3">
              <Badge
                variant={internship.paid ? "default" : "outline"}
                className={internship.paid ? "" : "bg-gray-100 text-gray-800"}
              >
                {internship.paid ? `Paid (${internship.stipend ?? "—"})` : "Unpaid"}
              </Badge>
              {internship.field && (
                <Badge variant="outline" className="bg-slate-50">
                  {internship.field}
                </Badge>
              )}
              {internship.duration && (
                <Badge variant="outline" className="bg-slate-50">
                  {internship.duration}
                </Badge>
              )}
            </div>

            <p className="mt-3 text-sm text-slate-600 line-clamp-2">{internship.description}</p>

            <div className="flex items-center justify-between mt-4">
              <div className="text-sm text-slate-500">
                {internship.location && <span>📍 {internship.location}</span>}
                {internship.location && internship.deadline && <span className="mx-2">•</span>}
                {internship.deadline && <span>Deadline: {internship.deadline}</span>}
              </div>
              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  className="bg-blue-600 hover:bg-blue-700"
                  onClick={() => navigate(`/smart-apply?listing=${internship.id}`)}
                >
                  <Sparkles className="h-3.5 w-3.5 mr-1" /> Smart Apply
                </Button>
                {internship.apply_url && (
                  <a href={internship.apply_url} target="_blank" rel="noopener noreferrer">
                    <Button type="button" variant="outline" size="sm">
                      <ExternalLink className="h-3.5 w-3.5 mr-1" /> Apply
                    </Button>
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
