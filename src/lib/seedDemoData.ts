import { supabase } from "@/integrations/supabase/client";

export async function ensureDefaultUserSettings(userId: string) {
  const { data } = await supabase.from("user_settings").select("user_id").eq("user_id", userId).maybeSingle();
  if (data) return;

  await supabase.from("user_settings").insert({
    user_id: userId,
    notifications: {
      emailNotifications: true,
      pushNotifications: true,
      applicationUpdates: true,
      newOpportunities: false,
      weeklyDigest: true,
      marketingEmails: false,
    },
    privacy: {
      profileVisibility: "public",
      showEmail: false,
      showPhone: false,
      allowMessages: true,
      allowApplications: true,
    },
    appearance: {
      language: "en",
      timezone: "PST",
    },
  });
}
