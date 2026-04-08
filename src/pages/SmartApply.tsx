import { useEffect, useState } from "react";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import {
  Loader2,
  Sparkles,
  CheckCircle2,
  XCircle,
  ArrowRight,
  ArrowLeft,
  Copy,
  FileText,
  MessageSquare,
  Send,
  Target,
  TrendingUp,
  AlertTriangle,
  Lightbulb,
  ChevronDown,
  ChevronUp,
  ExternalLink,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import {
  analyzeMatch,
  generateCoverLetter,
  generateInterviewPrep,
  type MatchAnalysis,
  type InterviewPrep,
  type ProfileSnapshot,
  type ListingSnapshot,
} from "@/lib/smartApply";
import type { Tables } from "@/integrations/supabase/types";

type Step = "analyzing" | "score" | "cover-letter" | "interview" | "confirm";

const STEPS: { key: Step; label: string; icon: React.ReactNode }[] = [
  { key: "score", label: "Match Score", icon: <Target className="h-4 w-4" /> },
  { key: "cover-letter", label: "Cover Letter", icon: <FileText className="h-4 w-4" /> },
  { key: "interview", label: "Interview Prep", icon: <MessageSquare className="h-4 w-4" /> },
  { key: "confirm", label: "Submit", icon: <Send className="h-4 w-4" /> },
];

function gradeColor(grade: string) {
  switch (grade) {
    case "A": return "text-green-700 bg-green-100 border-green-200";
    case "B": return "text-blue-700 bg-blue-100 border-blue-200";
    case "C": return "text-yellow-700 bg-yellow-100 border-yellow-200";
    case "D": return "text-orange-700 bg-orange-100 border-orange-200";
    default: return "text-red-700 bg-red-100 border-red-200";
  }
}

function scoreBarColor(score: number) {
  if (score >= 80) return "bg-green-500";
  if (score >= 60) return "bg-blue-500";
  if (score >= 40) return "bg-yellow-500";
  return "bg-red-500";
}

const SmartApply = () => {
  const [searchParams] = useSearchParams();
  const listingId = searchParams.get("listing");
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const userId = user?.id;

  const [step, setStep] = useState<Step>("analyzing");
  const [matchData, setMatchData] = useState<MatchAnalysis | null>(null);
  const [coverLetter, setCoverLetter] = useState("");
  const [interviewData, setInterviewData] = useState<InterviewPrep | null>(null);
  const [isGeneratingCL, setIsGeneratingCL] = useState(false);
  const [isGeneratingIP, setIsGeneratingIP] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [expandedQ, setExpandedQ] = useState<number | null>(null);
  const [expandedStar, setExpandedStar] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { data: listing } = useQuery({
    queryKey: ["listing_detail", listingId],
    enabled: !!listingId,
    queryFn: async () => {
      const { data, error: e } = await supabase
        .from("listings")
        .select("*")
        .eq("id", listingId!)
        .single();
      if (e) throw e;
      return data as Tables<"listings">;
    },
  });

  const { data: profileBundle } = useQuery({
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
        profile: pRes.data,
        education: eRes.data ?? [],
        experience: xRes.data ?? [],
        skills: sRes.data ?? [],
      };
    },
  });

  const profileSnap: ProfileSnapshot | null = profileBundle
    ? {
        fullName: profileBundle.profile.full_name ?? "",
        bio: profileBundle.profile.bio ?? "",
        university: profileBundle.profile.university_name ?? "",
        major: profileBundle.profile.major ?? "",
        year: profileBundle.profile.year ?? "",
        gpa: profileBundle.profile.gpa ?? "",
        skills: profileBundle.skills.map((s) => s.name),
        education: profileBundle.education.map((e) => ({
          degree: e.degree,
          institution: e.institution,
          year: e.year ?? "",
        })),
        experience: profileBundle.experience.map((e) => ({
          title: e.title,
          organization: e.organization,
          duration: e.duration ?? "",
          description: e.description ?? "",
        })),
      }
    : null;

  const listingSnap: ListingSnapshot | null = listing
    ? {
        id: listing.id,
        title: listing.title,
        institution: listing.institution ?? "",
        field: listing.field ?? "",
        location: listing.location ?? "",
        duration: listing.duration ?? "",
        deadline: listing.deadline ?? "",
        description: listing.description ?? "",
        requirements: listing.requirements ?? [],
        type: listing.research_or_internship_type ?? "Research",
      }
    : null;

  const applyUrl = listing?.apply_url ?? null;

  useEffect(() => {
    if (!profileSnap || !listingSnap || matchData || error) return;
    let cancelled = false;
    setStep("analyzing");

    void analyzeMatch(profileSnap, listingSnap)
      .then((result) => {
        if (cancelled) return;
        setMatchData(result);
        setStep("score");
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Failed to analyze match");
      });

    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [!!profileSnap, !!listingSnap]);

  const handleGenerateCoverLetter = async () => {
    if (!profileSnap || !listingSnap || !matchData) return;
    setIsGeneratingCL(true);
    try {
      const cl = await generateCoverLetter(profileSnap, listingSnap, matchData);
      setCoverLetter(cl);
      setStep("cover-letter");
    } catch (err) {
      toast({ title: "Failed to generate cover letter", description: err instanceof Error ? err.message : "Unknown error", variant: "destructive" });
    } finally {
      setIsGeneratingCL(false);
    }
  };

  const handleGenerateInterviewPrep = async () => {
    if (!profileSnap || !listingSnap) return;
    setIsGeneratingIP(true);
    try {
      const ip = await generateInterviewPrep(profileSnap, listingSnap);
      setInterviewData(ip);
      setStep("interview");
    } catch (err) {
      toast({ title: "Failed to generate interview prep", description: err instanceof Error ? err.message : "Unknown error", variant: "destructive" });
    } finally {
      setIsGeneratingIP(false);
    }
  };

  const handleSubmitApplication = async () => {
    if (!userId || !listingSnap) return;
    setIsSubmitting(true);
    try {
      const { error: insErr } = await supabase.from("applications").insert({
        user_id: userId,
        listing_id: listingSnap.id,
        position: listingSnap.title,
        university: listingSnap.institution,
        app_type: listingSnap.type,
        status: "pending",
        date_applied: new Date().toISOString().split("T")[0],
        deadline: listingSnap.deadline || null,
        next_step: "Application submitted — awaiting review",
        documents: ["Cover Letter (AI-Generated)", "Resume"],
        progress: 25,
      });
      if (insErr) throw insErr;

      void queryClient.invalidateQueries({ queryKey: ["applications", userId] });
      setStep("confirm");
      toast({ title: "Application submitted!", description: `You applied to ${listingSnap.title} at ${listingSnap.institution}.` });
    } catch (err) {
      toast({ title: "Submission failed", description: err instanceof Error ? err.message : "Unknown error", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const copyToClipboard = (text: string) => {
    void navigator.clipboard.writeText(text);
    toast({ title: "Copied to clipboard" });
  };

  if (!listingId) {
    return (
      <div className="min-h-screen bg-gray-50">
        <DashboardHeader />
        <div className="flex">
          <DashboardSidebar />
          <main className="flex-1 p-6">
            <Card className="max-w-lg mx-auto mt-12">
              <CardContent className="py-12 text-center">
                <AlertTriangle className="h-10 w-10 text-amber-500 mx-auto mb-4" />
                <h2 className="text-xl font-semibold mb-2">No listing selected</h2>
                <p className="text-gray-500 mb-6">Select an opportunity first, then click "Smart Apply".</p>
                <Button asChild><Link to="/opportunities">Browse Opportunities</Link></Button>
              </CardContent>
            </Card>
          </main>
        </div>
      </div>
    );
  }

  const currentStepIdx = STEPS.findIndex((s) => s.key === step);

  return (
    <div className="min-h-screen bg-gray-50">
      <DashboardHeader />
      <div className="flex">
        <DashboardSidebar />
        <main className="flex-1 p-6">
          <div className="max-w-4xl mx-auto">
            <div className="mb-6">
              <h1 className="text-3xl font-bold mb-1 flex items-center gap-2">
                <Sparkles className="h-7 w-7 text-blue-600" />
                Smart Apply
              </h1>
              {listingSnap && (
                <p className="text-gray-600">
                  Applying to <strong>{listingSnap.title}</strong> at {listingSnap.institution}
                </p>
              )}
            </div>

            {step !== "analyzing" && step !== "confirm" && (
              <div className="mb-8">
                <div className="flex items-center gap-1">
                  {STEPS.map((s, i) => {
                    const isActive = s.key === step;
                    const isDone = i < currentStepIdx;
                    return (
                      <div key={s.key} className="flex items-center gap-1 flex-1">
                        <div className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${isActive ? "bg-blue-100 text-blue-800" : isDone ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-400"}`}>
                          {isDone ? <CheckCircle2 className="h-4 w-4" /> : s.icon}
                          <span className="hidden sm:inline">{s.label}</span>
                        </div>
                        {i < STEPS.length - 1 && <div className={`h-0.5 flex-1 ${i < currentStepIdx ? "bg-green-300" : "bg-gray-200"}`} />}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {error && (
              <Card className="mb-6 border-red-200 bg-red-50">
                <CardContent className="py-6 text-center">
                  <XCircle className="h-8 w-8 text-red-500 mx-auto mb-3" />
                  <h3 className="font-semibold text-red-800 mb-2">Analysis Failed</h3>
                  <p className="text-sm text-red-600 mb-4">{error}</p>
                  <Button variant="outline" onClick={() => { setError(null); setMatchData(null); }}>Try Again</Button>
                </CardContent>
              </Card>
            )}

            {step === "analyzing" && !error && (
              <Card>
                <CardContent className="py-16 text-center">
                  <Loader2 className="h-12 w-12 text-blue-600 animate-spin mx-auto mb-4" />
                  <h3 className="text-xl font-semibold mb-2">Analyzing Your Match</h3>
                  <p className="text-gray-500">AI is comparing your profile against the position requirements…</p>
                </CardContent>
              </Card>
            )}

            {step === "score" && matchData && (
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span>Match Analysis</span>
                      <Badge className={`text-lg px-4 py-1 ${gradeColor(matchData.grade)}`}>
                        {matchData.grade} — {matchData.score}%
                      </Badge>
                    </CardTitle>
                    <CardDescription>{matchData.summary}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div>
                      <div className="flex items-center justify-between text-sm mb-2">
                        <span className="font-medium">Match Score</span>
                        <span className="font-semibold">{matchData.score}/100</span>
                      </div>
                      <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                        <div className={`h-full rounded-full transition-all duration-1000 ${scoreBarColor(matchData.score)}`} style={{ width: `${matchData.score}%` }} />
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <h4 className="font-semibold mb-3 flex items-center gap-2 text-green-700">
                          <TrendingUp className="h-4 w-4" /> Your Strengths
                        </h4>
                        <ul className="space-y-2">
                          {matchData.strengths.map((s, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm">
                              <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                              <span>{s}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <h4 className="font-semibold mb-3 flex items-center gap-2 text-amber-700">
                          <AlertTriangle className="h-4 w-4" /> Gaps to Address
                        </h4>
                        <ul className="space-y-2">
                          {matchData.gaps.length === 0 ? (
                            <li className="text-sm text-gray-500">No significant gaps found!</li>
                          ) : (
                            matchData.gaps.map((g, i) => (
                              <li key={i} className="flex items-start gap-2 text-sm">
                                <XCircle className="h-4 w-4 text-amber-500 mt-0.5 flex-shrink-0" />
                                <span>{g}</span>
                              </li>
                            ))
                          )}
                        </ul>
                      </div>
                    </div>

                    {matchData.tips.length > 0 && (
                      <div>
                        <h4 className="font-semibold mb-3 flex items-center gap-2 text-blue-700">
                          <Lightbulb className="h-4 w-4" /> Tips to Strengthen Your Application
                        </h4>
                        <ul className="space-y-2">
                          {matchData.tips.map((t, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm bg-blue-50 p-3 rounded-lg">
                              <span className="text-blue-500 font-semibold">{i + 1}.</span>
                              <span>{t}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </CardContent>
                </Card>

                <div className="flex justify-end">
                  <Button onClick={handleGenerateCoverLetter} disabled={isGeneratingCL} size="lg" className="bg-blue-600 hover:bg-blue-700">
                    {isGeneratingCL ? (
                      <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Generating…</>
                    ) : (
                      <>Generate Cover Letter <ArrowRight className="h-4 w-4 ml-2" /></>
                    )}
                  </Button>
                </div>
              </div>
            )}

            {step === "cover-letter" && (
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle>AI-Generated Cover Letter</CardTitle>
                        <CardDescription>Review and edit before continuing. This letter is tailored to the position.</CardDescription>
                      </div>
                      <Button variant="outline" size="sm" onClick={() => copyToClipboard(coverLetter)}>
                        <Copy className="h-4 w-4 mr-2" /> Copy
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <Textarea
                      value={coverLetter}
                      onChange={(e) => setCoverLetter(e.target.value)}
                      rows={18}
                      className="font-serif text-sm leading-relaxed"
                    />
                  </CardContent>
                </Card>

                <div className="flex justify-between">
                  <Button variant="outline" onClick={() => setStep("score")}>
                    <ArrowLeft className="h-4 w-4 mr-2" /> Back to Score
                  </Button>
                  <Button onClick={handleGenerateInterviewPrep} disabled={isGeneratingIP} size="lg" className="bg-blue-600 hover:bg-blue-700">
                    {isGeneratingIP ? (
                      <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Generating…</>
                    ) : (
                      <>Interview Prep <ArrowRight className="h-4 w-4 ml-2" /></>
                    )}
                  </Button>
                </div>
              </div>
            )}

            {step === "interview" && interviewData && (
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Interview Preparation</CardTitle>
                    <CardDescription>Likely questions and STAR stories based on your experience and this role.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <h4 className="font-semibold">Potential Interview Questions</h4>
                    <div className="space-y-2">
                      {interviewData.questions.map((q, i) => (
                        <div key={i} className="border rounded-lg overflow-hidden">
                          <button
                            type="button"
                            className="w-full flex items-center justify-between p-4 text-left hover:bg-gray-50"
                            onClick={() => setExpandedQ(expandedQ === i ? null : i)}
                          >
                            <span className="font-medium text-sm">{i + 1}. {q.question}</span>
                            {expandedQ === i ? <ChevronUp className="h-4 w-4 text-gray-400" /> : <ChevronDown className="h-4 w-4 text-gray-400" />}
                          </button>
                          {expandedQ === i && (
                            <div className="px-4 pb-4 border-t bg-green-50">
                              <p className="text-sm text-green-900 pt-3 leading-relaxed">{q.suggestedAnswer}</p>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>

                    {interviewData.starStories.length > 0 && (
                      <>
                        <h4 className="font-semibold mt-6">STAR Stories from Your Experience</h4>
                        <div className="space-y-2">
                          {interviewData.starStories.map((s, i) => (
                            <div key={i} className="border rounded-lg overflow-hidden">
                              <button
                                type="button"
                                className="w-full flex items-center justify-between p-4 text-left hover:bg-gray-50"
                                onClick={() => setExpandedStar(expandedStar === i ? null : i)}
                              >
                                <span className="font-medium text-sm">{s.label}</span>
                                {expandedStar === i ? <ChevronUp className="h-4 w-4 text-gray-400" /> : <ChevronDown className="h-4 w-4 text-gray-400" />}
                              </button>
                              {expandedStar === i && (
                                <div className="px-4 pb-4 border-t bg-blue-50 space-y-2 text-sm">
                                  <div className="pt-3"><strong className="text-blue-700">Situation:</strong> {s.situation}</div>
                                  <div><strong className="text-blue-700">Task:</strong> {s.task}</div>
                                  <div><strong className="text-blue-700">Action:</strong> {s.action}</div>
                                  <div><strong className="text-blue-700">Result:</strong> {s.result}</div>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </>
                    )}
                  </CardContent>
                </Card>

                <div className="flex justify-between">
                  <Button variant="outline" onClick={() => setStep("cover-letter")}>
                    <ArrowLeft className="h-4 w-4 mr-2" /> Back to Cover Letter
                  </Button>
                  <Button onClick={handleSubmitApplication} disabled={isSubmitting} size="lg" className="bg-green-600 hover:bg-green-700">
                    {isSubmitting ? (
                      <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Submitting…</>
                    ) : (
                      <><Send className="h-4 w-4 mr-2" /> Submit Application</>
                    )}
                  </Button>
                </div>
              </div>
            )}

            {step === "confirm" && (
              <Card>
                <CardContent className="py-16 text-center">
                  <div className="h-16 w-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                    <CheckCircle2 className="h-8 w-8 text-green-600" />
                  </div>
                  <h2 className="text-2xl font-bold mb-2">Application Submitted!</h2>
                  <p className="text-gray-500 mb-2">
                    Your application to <strong>{listingSnap?.title}</strong> at <strong>{listingSnap?.institution}</strong> has been recorded.
                  </p>
                  <p className="text-sm text-gray-400 mb-8">You can track its status on the Applications page.</p>

                  {applyUrl && (
                    <div className="mb-6">
                      <a
                        href={applyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Button size="lg" className="bg-green-600 hover:bg-green-700">
                          <ExternalLink className="h-4 w-4 mr-2" />
                          Apply on Company Portal
                        </Button>
                      </a>
                      <p className="text-xs text-gray-400 mt-2">Opens the official application page in a new tab</p>
                    </div>
                  )}

                  <div className="flex gap-4 justify-center">
                    <Button variant="outline" asChild>
                      <Link to="/applications">View My Applications</Link>
                    </Button>
                    <Button asChild className="bg-blue-600 hover:bg-blue-700">
                      <Link to="/opportunities">Browse More Opportunities</Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default SmartApply;
