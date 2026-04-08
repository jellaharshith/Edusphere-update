import { useEffect, useMemo, useState, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Edit, Upload, Plus, X, GraduationCap, Briefcase, FileUp, Loader2, Check, Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { parseResumeFile, type ParsedResume } from "@/lib/resumeParser";
import type { Tables } from "@/integrations/supabase/types";

type SkillLevelUi = "Beginner" | "Intermediate" | "Advanced";

function dbToSkillLevel(level: string): SkillLevelUi {
  const m: Record<string, SkillLevelUi> = {
    beginner: "Beginner",
    intermediate: "Intermediate",
    advanced: "Advanced",
  };
  return m[level] ?? "Intermediate";
}

interface Experience {
  id: string;
  title: string;
  organization: string;
  duration: string;
  description: string;
}

interface Education {
  id: string;
  degree: string;
  institution: string;
  year: string;
  gpa?: string;
}

interface Skill {
  id: string;
  name: string;
  level: SkillLevelUi;
}

const Profile = () => {
  const { profile, user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const userId = user?.id;

  const [isEditing, setIsEditing] = useState(false);
  const [profileData, setProfileData] = useState({
    fullName: "",
    email: "",
    bio: "",
    location: "",
    university: "",
    major: "",
    year: "",
    gpa: "",
    website: "",
    linkedin: "",
    github: "",
  });

  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [education, setEducation] = useState<Education[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [newSkill, setNewSkill] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isParsing, setIsParsing] = useState(false);
  const [parsedResume, setParsedResume] = useState<ParsedResume | null>(null);
  const [showReviewDialog, setShowReviewDialog] = useState(false);
  const [isSavingParsed, setIsSavingParsed] = useState(false);

  const { data: bundle, isLoading } = useQuery({
    queryKey: ["profile_bundle", userId],
    enabled: !!userId,
    queryFn: async () => {
      const [pRes, eRes, xRes, sRes] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", userId!).single(),
        supabase.from("profile_education").select("*").eq("user_id", userId!).order("sort_order"),
        supabase.from("profile_experience").select("*").eq("user_id", userId!).order("sort_order"),
        supabase.from("profile_skills").select("*").eq("user_id", userId!),
      ]);
      if (pRes.error) throw pRes.error;
      return {
        profileRow: pRes.data,
        educationRows: eRes.data ?? [],
        experienceRows: xRes.data ?? [],
        skillRows: sRes.data ?? [],
      };
    },
  });

  useEffect(() => {
    if (!bundle?.profileRow) return;
    const p = bundle.profileRow;
    setProfileData({
      fullName: p.full_name ?? "",
      email: p.email ?? "",
      bio: p.bio ?? "",
      location: p.location ?? "",
      university: p.university_name ?? "",
      major: p.major ?? "",
      year: p.year ?? "",
      gpa: p.gpa ?? "",
      website: p.website ?? "",
      linkedin: p.linkedin ?? "",
      github: p.github ?? "",
    });
    setEducation(
      (bundle.educationRows as Tables<"profile_education">[]).map((r) => ({
        id: r.id,
        degree: r.degree,
        institution: r.institution,
        year: r.year ?? "",
        gpa: r.gpa ?? undefined,
      }))
    );
    setExperiences(
      (bundle.experienceRows as Tables<"profile_experience">[]).map((r) => ({
        id: r.id,
        title: r.title,
        organization: r.organization,
        duration: r.duration ?? "",
        description: r.description ?? "",
      }))
    );
    setSkills(
      (bundle.skillRows as Tables<"profile_skills">[]).map((r) => ({
        id: r.id,
        name: r.name,
        level: dbToSkillLevel(r.level),
      }))
    );
  }, [bundle]);

  const profileCompletion = useMemo(() => {
    const fields = [
      profileData.fullName,
      profileData.bio,
      profileData.location,
      profileData.university,
      profileData.major,
    ];
    const filled = fields.filter(Boolean).length;
    return Math.round((filled / fields.length) * 100);
  }, [profileData]);

  const saveProfileMutation = useMutation({
    mutationFn: async () => {
      if (!userId) return;
      const { error } = await supabase
        .from("profiles")
        .update({
          full_name: profileData.fullName,
          bio: profileData.bio,
          location: profileData.location,
          university_name: profileData.university,
          major: profileData.major,
          year: profileData.year,
          gpa: profileData.gpa,
          website: profileData.website,
          linkedin: profileData.linkedin,
          github: profileData.github,
          profile_completion: profileCompletion,
        })
        .eq("id", userId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile_bundle", userId] });
      queryClient.invalidateQueries({ queryKey: ["auth"] });
    },
  });

  const handleSaveProfile = () => {
    saveProfileMutation.mutate(undefined, {
      onSuccess: () => {
        setIsEditing(false);
        toast({
          title: "Profile updated",
          description: "Your profile has been successfully updated.",
        });
      },
      onError: () => {
        toast({
          title: "Update failed",
          description: "Could not save profile. Check your connection and database setup.",
          variant: "destructive",
        });
      },
    });
  };

  const addSkillMutation = useMutation({
    mutationFn: async (name: string) => {
      if (!userId) return;
      const { error } = await supabase.from("profile_skills").insert({
        user_id: userId,
        name,
        level: "intermediate",
      });
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["profile_bundle", userId] }),
  });

  const removeSkillMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("profile_skills").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["profile_bundle", userId] }),
  });

  const addSkill = () => {
    if (!newSkill.trim()) return;
    addSkillMutation.mutate(newSkill.trim(), {
      onSuccess: () => {
        setNewSkill("");
      },
    });
  };

  const removeSkill = (id: string) => {
    removeSkillMutation.mutate(id);
  };

  const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== "application/pdf") {
      toast({ title: "Invalid file", description: "Please upload a PDF file.", variant: "destructive" });
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast({ title: "File too large", description: "Maximum file size is 10 MB.", variant: "destructive" });
      return;
    }

    setIsParsing(true);
    try {
      const result = await parseResumeFile(file);
      setParsedResume(result);
      setShowReviewDialog(true);
    } catch (err) {
      toast({
        title: "Resume parsing failed",
        description: err instanceof Error ? err.message : "Could not parse the resume. Try a different file.",
        variant: "destructive",
      });
    } finally {
      setIsParsing(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const saveParsedResume = async () => {
    if (!userId || !parsedResume) return;
    setIsSavingParsed(true);

    try {
      const { error: profileError } = await supabase
        .from("profiles")
        .update({
          full_name: parsedResume.fullName || profileData.fullName,
          bio: parsedResume.bio || profileData.bio,
          location: parsedResume.location || profileData.location,
          university_name: parsedResume.university || profileData.university,
          major: parsedResume.major || profileData.major,
          year: parsedResume.year || profileData.year,
          gpa: parsedResume.gpa || profileData.gpa,
          website: parsedResume.website || profileData.website,
          linkedin: parsedResume.linkedin || profileData.linkedin,
          github: parsedResume.github || profileData.github,
        })
        .eq("id", userId);
      if (profileError) throw profileError;

      if (parsedResume.education.length > 0) {
        const eduRows = parsedResume.education.map((edu, i) => ({
          user_id: userId,
          degree: edu.degree,
          institution: edu.institution,
          year: edu.year ?? "",
          gpa: edu.gpa ?? null,
          sort_order: i,
        }));
        const { error: eduErr } = await supabase.from("profile_education").insert(eduRows);
        if (eduErr) throw eduErr;
      }

      if (parsedResume.experience.length > 0) {
        const expRows = parsedResume.experience.map((exp, i) => ({
          user_id: userId,
          title: exp.title,
          organization: exp.organization,
          duration: exp.duration ?? "",
          description: exp.description ?? "",
          sort_order: i,
        }));
        const { error: expErr } = await supabase.from("profile_experience").insert(expRows);
        if (expErr) throw expErr;
      }

      if (parsedResume.skills.length > 0) {
        const existingNames = new Set(skills.map((s) => s.name.toLowerCase()));
        const newSkills = parsedResume.skills.filter(
          (s) => !existingNames.has(s.name.toLowerCase())
        );
        if (newSkills.length > 0) {
          const skillRows = newSkills.map((s) => ({
            user_id: userId,
            name: s.name,
            level: s.level,
          }));
          const { error: skillErr } = await supabase.from("profile_skills").insert(skillRows);
          if (skillErr) throw skillErr;
        }
      }

      void queryClient.invalidateQueries({ queryKey: ["profile_bundle", userId] });
      void queryClient.invalidateQueries({ queryKey: ["auth"] });
      setShowReviewDialog(false);
      setParsedResume(null);
      toast({ title: "Profile updated from resume", description: "Your profile has been populated with resume data." });
    } catch (err) {
      toast({
        title: "Save failed",
        description: err instanceof Error ? err.message : "Could not save parsed data.",
        variant: "destructive",
      });
    } finally {
      setIsSavingParsed(false);
    }
  };

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-600">Sign in to view your profile.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <DashboardHeader />
      <div className="flex">
        <DashboardSidebar />
        <main className="flex-1 p-6">
          <div className="max-w-4xl mx-auto">
            <div className="mb-6">
              <h1 className="text-3xl font-bold mb-2">Profile</h1>
              <p className="text-gray-600">Manage your personal information and academic profile</p>
            </div>

            {isLoading && <p className="text-gray-600 mb-4">Loading profile…</p>}

            <Card className="mb-6">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium">Profile Completion</span>
                  <span className="text-sm text-gray-600">{profileCompletion}%</span>
                </div>
                <Progress value={profileCompletion} className="mb-2" />
                <p className="text-sm text-gray-500">
                  Complete your profile to increase visibility to professors and researchers
                </p>
              </CardContent>
            </Card>

            <Card className="mb-6 border-dashed border-2 border-blue-200 bg-blue-50/50">
              <CardContent className="p-5">
                <div className="flex items-center gap-4">
                  <div className="flex-shrink-0 h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center">
                    <Sparkles className="h-6 w-6 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">Auto-fill from Resume</h3>
                    <p className="text-sm text-gray-600">
                      Upload your resume (PDF) and our AI will extract your education, experience, and skills automatically.
                    </p>
                  </div>
                  <div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".pdf"
                      className="hidden"
                      onChange={handleResumeUpload}
                    />
                    <Button
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isParsing}
                      className="bg-blue-600 hover:bg-blue-700"
                    >
                      {isParsing ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Parsing…
                        </>
                      ) : (
                        <>
                          <FileUp className="h-4 w-4 mr-2" />
                          Upload Resume
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Tabs defaultValue="personal" className="space-y-6">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="personal">Personal</TabsTrigger>
                <TabsTrigger value="academic">Academic</TabsTrigger>
                <TabsTrigger value="experience">Experience</TabsTrigger>
                <TabsTrigger value="skills">Skills</TabsTrigger>
              </TabsList>

              <TabsContent value="personal">
                <Card>
                  <CardHeader>
                    <div className="flex justify-between items-center">
                      <div>
                        <CardTitle>Personal Information</CardTitle>
                        <CardDescription>Update your personal details and contact information</CardDescription>
                      </div>
                      <Button
                        variant="outline"
                        onClick={() => (isEditing ? handleSaveProfile() : setIsEditing(true))}
                      >
                        {isEditing ? (
                          "Save Changes"
                        ) : (
                          <>
                            <Edit className="h-4 w-4 mr-2" /> Edit
                          </>
                        )}
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="flex items-center gap-6">
                      <Avatar className="h-24 w-24">
                        <AvatarImage src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=96&h=96&fit=crop&crop=face" />
                        <AvatarFallback>
                          {profileData.fullName
                            .split(" ")
                            .map((n) => n[0])
                            .join("")}
                        </AvatarFallback>
                      </Avatar>
                      {isEditing && (
                        <Button variant="outline" size="sm" type="button">
                          <Upload className="h-4 w-4 mr-2" />
                          Change Photo
                        </Button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="fullName">Full Name</Label>
                        <Input
                          id="fullName"
                          value={profileData.fullName}
                          onChange={(e) => setProfileData((prev) => ({ ...prev, fullName: e.target.value }))}
                          disabled={!isEditing}
                        />
                      </div>
                      <div>
                        <Label htmlFor="email">Email</Label>
                        <Input id="email" value={profileData.email} disabled className="bg-gray-50" />
                      </div>
                      <div>
                        <Label htmlFor="location">Location</Label>
                        <Input
                          id="location"
                          value={profileData.location}
                          onChange={(e) => setProfileData((prev) => ({ ...prev, location: e.target.value }))}
                          disabled={!isEditing}
                        />
                      </div>
                      <div>
                        <Label htmlFor="website">Website</Label>
                        <Input
                          id="website"
                          value={profileData.website}
                          onChange={(e) => setProfileData((prev) => ({ ...prev, website: e.target.value }))}
                          disabled={!isEditing}
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="bio">Bio</Label>
                      <Textarea
                        id="bio"
                        value={profileData.bio}
                        onChange={(e) => setProfileData((prev) => ({ ...prev, bio: e.target.value }))}
                        disabled={!isEditing}
                        rows={4}
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="linkedin">LinkedIn</Label>
                        <Input
                          id="linkedin"
                          value={profileData.linkedin}
                          onChange={(e) => setProfileData((prev) => ({ ...prev, linkedin: e.target.value }))}
                          disabled={!isEditing}
                        />
                      </div>
                      <div>
                        <Label htmlFor="github">GitHub</Label>
                        <Input
                          id="github"
                          value={profileData.github}
                          onChange={(e) => setProfileData((prev) => ({ ...prev, github: e.target.value }))}
                          disabled={!isEditing}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="academic">
                <Card>
                  <CardHeader>
                    <CardTitle>Academic Information</CardTitle>
                    <CardDescription>Your educational background and academic achievements</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="university">University</Label>
                        <Input
                          id="university"
                          value={profileData.university}
                          onChange={(e) => setProfileData((p) => ({ ...p, university: e.target.value }))}
                          disabled={!isEditing}
                        />
                      </div>
                      <div>
                        <Label htmlFor="major">Major</Label>
                        <Input
                          id="major"
                          value={profileData.major}
                          onChange={(e) => setProfileData((p) => ({ ...p, major: e.target.value }))}
                          disabled={!isEditing}
                        />
                      </div>
                      <div>
                        <Label htmlFor="year">Academic Year</Label>
                        <Input
                          id="year"
                          value={profileData.year}
                          onChange={(e) => setProfileData((p) => ({ ...p, year: e.target.value }))}
                          disabled={!isEditing}
                        />
                      </div>
                      <div>
                        <Label htmlFor="gpa">GPA</Label>
                        <Input
                          id="gpa"
                          value={profileData.gpa}
                          onChange={(e) => setProfileData((p) => ({ ...p, gpa: e.target.value }))}
                          disabled={!isEditing}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-medium">Education History</h3>
                      </div>
                      <div className="space-y-3">
                        {education.length === 0 && (
                          <div className="text-center py-6">
                            <GraduationCap className="h-8 w-8 text-gray-300 mx-auto mb-2" />
                            <p className="text-sm text-gray-500">No education history added yet.</p>
                          </div>
                        )}
                        {education.map((edu) => (
                          <Card key={edu.id}>
                            <CardContent className="p-4">
                              <div className="flex justify-between items-start">
                                <div>
                                  <h4 className="font-medium">{edu.degree}</h4>
                                  <p className="text-sm text-gray-600">{edu.institution}</p>
                                  <p className="text-sm text-gray-500">
                                    {edu.year} {edu.gpa && `• GPA: ${edu.gpa}`}
                                  </p>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="experience">
                <Card>
                  <CardHeader>
                    <div className="flex justify-between items-center">
                      <div>
                        <CardTitle>Experience</CardTitle>
                        <CardDescription>Your research, work, and project experience</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {experiences.length === 0 && (
                        <div className="text-center py-6">
                          <Briefcase className="h-8 w-8 text-gray-300 mx-auto mb-2" />
                          <p className="text-sm text-gray-500">No experience added yet.</p>
                        </div>
                      )}
                      {experiences.map((exp) => (
                        <Card key={exp.id}>
                          <CardContent className="p-4">
                            <div className="flex justify-between items-start">
                              <div className="flex-1">
                                <h4 className="font-medium">{exp.title}</h4>
                                <p className="text-sm text-gray-600">{exp.organization}</p>
                                <p className="text-sm text-gray-500 mb-2">{exp.duration}</p>
                                <p className="text-sm">{exp.description}</p>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="skills">
                <Card>
                  <CardHeader>
                    <CardTitle>Skills & Expertise</CardTitle>
                    <CardDescription>Showcase your technical and research skills</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="flex gap-2">
                      <Input
                        placeholder="Add a new skill..."
                        value={newSkill}
                        onChange={(e) => setNewSkill(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && addSkill()}
                      />
                      <Button type="button" onClick={addSkill}>
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {skills.length === 0 && (
                        <p className="text-sm text-gray-500">No skills added yet. Use the input above to add your first skill.</p>
                      )}
                      {skills.map((skill) => (
                        <Badge
                          key={skill.id}
                          variant="outline"
                          className="flex items-center gap-2 py-1 px-3"
                        >
                          <span>{skill.name}</span>
                          <span className="text-xs">({skill.level})</span>
                          <Button
                            variant="ghost"
                            size="sm"
                            type="button"
                            onClick={() => removeSkill(skill.id)}
                            className="h-4 w-4 p-0 hover:bg-transparent"
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          <Dialog open={showReviewDialog} onOpenChange={setShowReviewDialog}>
            <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-blue-600" />
                  Review Extracted Data
                </DialogTitle>
                <DialogDescription>
                  We extracted the following from your resume. Review and confirm to save to your profile.
                </DialogDescription>
              </DialogHeader>

              {parsedResume && (
                <div className="space-y-5 py-2">
                  <div>
                    <h4 className="font-semibold mb-2 text-gray-900">Personal Info</h4>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      {parsedResume.fullName && (
                        <div><span className="text-gray-500">Name:</span> {parsedResume.fullName}</div>
                      )}
                      {parsedResume.location && (
                        <div><span className="text-gray-500">Location:</span> {parsedResume.location}</div>
                      )}
                      {parsedResume.university && (
                        <div><span className="text-gray-500">University:</span> {parsedResume.university}</div>
                      )}
                      {parsedResume.major && (
                        <div><span className="text-gray-500">Major:</span> {parsedResume.major}</div>
                      )}
                      {parsedResume.gpa && (
                        <div><span className="text-gray-500">GPA:</span> {parsedResume.gpa}</div>
                      )}
                      {parsedResume.linkedin && (
                        <div className="col-span-2"><span className="text-gray-500">LinkedIn:</span> {parsedResume.linkedin}</div>
                      )}
                      {parsedResume.github && (
                        <div className="col-span-2"><span className="text-gray-500">GitHub:</span> {parsedResume.github}</div>
                      )}
                      {parsedResume.website && (
                        <div className="col-span-2"><span className="text-gray-500">Website:</span> {parsedResume.website}</div>
                      )}
                    </div>
                    {parsedResume.bio && (
                      <p className="mt-2 text-sm text-gray-700 italic">"{parsedResume.bio}"</p>
                    )}
                  </div>

                  {parsedResume.education.length > 0 && (
                    <div>
                      <h4 className="font-semibold mb-2 text-gray-900">Education ({parsedResume.education.length})</h4>
                      <div className="space-y-2">
                        {parsedResume.education.map((edu, i) => (
                          <div key={i} className="p-3 rounded-lg bg-gray-50 text-sm">
                            <div className="font-medium">{edu.degree}</div>
                            <div className="text-gray-600">{edu.institution}</div>
                            <div className="text-gray-500">{edu.year}{edu.gpa ? ` • GPA: ${edu.gpa}` : ""}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {parsedResume.experience.length > 0 && (
                    <div>
                      <h4 className="font-semibold mb-2 text-gray-900">Experience ({parsedResume.experience.length})</h4>
                      <div className="space-y-2">
                        {parsedResume.experience.map((exp, i) => (
                          <div key={i} className="p-3 rounded-lg bg-gray-50 text-sm">
                            <div className="font-medium">{exp.title}</div>
                            <div className="text-gray-600">{exp.organization}</div>
                            <div className="text-gray-500">{exp.duration}</div>
                            {exp.description && <p className="mt-1 text-gray-700">{exp.description}</p>}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {parsedResume.skills.length > 0 && (
                    <div>
                      <h4 className="font-semibold mb-2 text-gray-900">Skills ({parsedResume.skills.length})</h4>
                      <div className="flex flex-wrap gap-2">
                        {parsedResume.skills.map((s, i) => (
                          <Badge key={i} variant="secondary" className="text-sm">
                            {s.name} <span className="text-xs ml-1 opacity-60">({s.level})</span>
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              <DialogFooter>
                <Button variant="outline" onClick={() => setShowReviewDialog(false)} disabled={isSavingParsed}>
                  Cancel
                </Button>
                <Button onClick={saveParsedResume} disabled={isSavingParsed} className="bg-blue-600 hover:bg-blue-700">
                  {isSavingParsed ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Saving…
                    </>
                  ) : (
                    <>
                      <Check className="h-4 w-4 mr-2" />
                      Save to Profile
                    </>
                  )}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </main>
      </div>
    </div>
  );
};

export default Profile;
