import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BookmarkCheck, BookmarkPlus, Loader2, Sparkles } from "lucide-react";
import type { ResearchProject } from "@/pages/ResearchProjects";

interface ProjectCardProps {
  project: ResearchProject;
  isSaved?: boolean;
  canSave?: boolean;
  onToggleSave?: () => void;
  isSaving?: boolean;
}

export function ProjectCard({
  project,
  isSaved = false,
  canSave = false,
  onToggleSave,
  isSaving = false,
}: ProjectCardProps) {
  const navigate = useNavigate();
  const getFundingColor = (funding: string) => {
    switch (funding) {
      case "Funded":
        return "bg-green-100 text-green-800 border-green-200";
      case "Partially Funded":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "Unfunded":
        return "bg-red-100 text-red-800 border-red-200";
      default:
        return "";
    }
  };

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-6">
        <div className="flex gap-4">
          <img
            src={project.logo}
            alt={project.institution}
            className="w-12 h-12 rounded-lg object-cover"
          />
          <div className="flex-1">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-semibold text-lg">{project.title}</h3>
                <p className="text-slate-600">{project.institution}</p>
                <p className="text-slate-500 text-sm">{project.professor}</p>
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
              <Badge variant="outline" className={getFundingColor(project.funding)}>
                {project.funding}
              </Badge>
              <Badge variant="outline" className="bg-slate-50">
                {project.field}
              </Badge>
              <Badge variant="outline" className="bg-slate-50">
                {project.duration}
              </Badge>
            </div>

            <p className="mt-3 text-sm text-slate-600 line-clamp-2">{project.description}</p>

            <div className="flex items-center justify-between mt-4">
              <div className="text-sm text-slate-500">
                <span>📍 {project.location}</span>
                <span className="mx-2">•</span>
                <span>Deadline: {project.deadline}</span>
              </div>
              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  className="bg-blue-600 hover:bg-blue-700"
                  onClick={() => navigate(`/smart-apply?listing=${project.id}`)}
                >
                  <Sparkles className="h-3.5 w-3.5 mr-1" /> Smart Apply
                </Button>
                <Button type="button" variant="secondary" size="sm">
                  View Details
                </Button>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
