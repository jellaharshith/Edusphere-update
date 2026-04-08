export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          bio: string | null
          created_at: string | null
          email: string
          full_name: string | null
          github: string | null
          gpa: string | null
          id: string
          linkedin: string | null
          location: string | null
          major: string | null
          opportunities_viewed: number | null
          profile_completion: number | null
          profile_views: number | null
          role: Database["public"]["Enums"]["user_role"]
          university_name: string | null
          updated_at: string | null
          website: string | null
          year: string | null
        }
        Insert: {
          bio?: string | null
          created_at?: string | null
          email: string
          full_name?: string | null
          github?: string | null
          gpa?: string | null
          id: string
          linkedin?: string | null
          location?: string | null
          major?: string | null
          opportunities_viewed?: number | null
          profile_completion?: number | null
          profile_views?: number | null
          role?: Database["public"]["Enums"]["user_role"]
          university_name?: string | null
          updated_at?: string | null
          website?: string | null
          year?: string | null
        }
        Update: {
          bio?: string | null
          created_at?: string | null
          email?: string
          full_name?: string | null
          github?: string | null
          gpa?: string | null
          id?: string
          linkedin?: string | null
          location?: string | null
          major?: string | null
          opportunities_viewed?: number | null
          profile_completion?: number | null
          profile_views?: number | null
          role?: Database["public"]["Enums"]["user_role"]
          university_name?: string | null
          updated_at?: string | null
          website?: string | null
          year?: string | null
        }
        Relationships: []
      }
      universities: {
        Row: {
          id: string
          name: string
          country: string
          uni_type: string
          ranking: string | null
          image_url: string | null
          opportunities_count: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          country: string
          uni_type: string
          ranking?: string | null
          image_url?: string | null
          opportunities_count?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          country?: string
          uni_type?: string
          ranking?: string | null
          image_url?: string | null
          opportunities_count?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      listings: {
        Row: {
          id: string
          kind: Database["public"]["Enums"]["listing_kind"]
          title: string
          institution: string | null
          company: string | null
          location: string | null
          field: string | null
          duration: string | null
          deadline: string | null
          deadline_date: string | null
          description: string | null
          requirements: string[]
          logo_url: string | null
          research_or_internship_type: string | null
          professor: string | null
          funding: string | null
          paid: boolean | null
          stipend: string | null
          is_published: boolean
          posted_by: string | null
          apply_url: string | null
          source: string
          source_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          kind: Database["public"]["Enums"]["listing_kind"]
          title: string
          institution?: string | null
          company?: string | null
          location?: string | null
          field?: string | null
          duration?: string | null
          deadline?: string | null
          deadline_date?: string | null
          description?: string | null
          requirements?: string[]
          logo_url?: string | null
          research_or_internship_type?: string | null
          professor?: string | null
          funding?: string | null
          paid?: boolean | null
          stipend?: string | null
          is_published?: boolean
          posted_by?: string | null
          apply_url?: string | null
          source?: string
          source_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          kind?: Database["public"]["Enums"]["listing_kind"]
          title?: string
          institution?: string | null
          company?: string | null
          location?: string | null
          field?: string | null
          duration?: string | null
          deadline?: string | null
          deadline_date?: string | null
          description?: string | null
          requirements?: string[]
          logo_url?: string | null
          research_or_internship_type?: string | null
          professor?: string | null
          funding?: string | null
          paid?: boolean | null
          stipend?: string | null
          is_published?: boolean
          posted_by?: string | null
          apply_url?: string | null
          source?: string
          source_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "listings_posted_by_fkey"
            columns: ["posted_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      saved_listings: {
        Row: {
          user_id: string
          listing_id: string
          saved_at: string
        }
        Insert: {
          user_id: string
          listing_id: string
          saved_at?: string
        }
        Update: {
          user_id?: string
          listing_id?: string
          saved_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "saved_listings_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      applications: {
        Row: {
          id: string
          user_id: string
          listing_id: string | null
          position: string
          university: string
          app_type: string
          status: Database["public"]["Enums"]["application_status"]
          date_applied: string
          deadline: string | null
          next_step: string | null
          documents: string[]
          progress: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          listing_id?: string | null
          position: string
          university: string
          app_type: string
          status?: Database["public"]["Enums"]["application_status"]
          date_applied?: string
          deadline?: string | null
          next_step?: string | null
          documents?: string[]
          progress?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          listing_id?: string | null
          position?: string
          university?: string
          app_type?: string
          status?: Database["public"]["Enums"]["application_status"]
          date_applied?: string
          deadline?: string | null
          next_step?: string | null
          documents?: string[]
          progress?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "applications_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      conversations: {
        Row: {
          id: string
          user_id: string
          contact_name: string
          contact_role: string | null
          contact_university: string | null
          contact_avatar_url: string | null
          contact_initials: string | null
          last_message_preview: string | null
          last_message_at: string | null
          unread_count: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          contact_name: string
          contact_role?: string | null
          contact_university?: string | null
          contact_avatar_url?: string | null
          contact_initials?: string | null
          last_message_preview?: string | null
          last_message_at?: string | null
          unread_count?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          contact_name?: string
          contact_role?: string | null
          contact_university?: string | null
          contact_avatar_url?: string | null
          contact_initials?: string | null
          last_message_preview?: string | null
          last_message_at?: string | null
          unread_count?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      messages: {
        Row: {
          id: string
          conversation_id: string
          sender_is_user: boolean
          content: string
          sent_at: string
          attachments: string[]
        }
        Insert: {
          id?: string
          conversation_id: string
          sender_is_user?: boolean
          content: string
          sent_at?: string
          attachments?: string[]
        }
        Update: {
          id?: string
          conversation_id?: string
          sender_is_user?: boolean
          content?: string
          sent_at?: string
          attachments?: string[]
        }
        Relationships: [
          {
            foreignKeyName: "messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      profile_education: {
        Row: {
          id: string
          user_id: string
          degree: string
          institution: string
          year: string | null
          gpa: string | null
          sort_order: number
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          degree: string
          institution: string
          year?: string | null
          gpa?: string | null
          sort_order?: number
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          degree?: string
          institution?: string
          year?: string | null
          gpa?: string | null
          sort_order?: number
          created_at?: string
        }
        Relationships: []
      }
      profile_experience: {
        Row: {
          id: string
          user_id: string
          title: string
          organization: string
          duration: string | null
          description: string | null
          sort_order: number
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          title: string
          organization: string
          duration?: string | null
          description?: string | null
          sort_order?: number
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          title?: string
          organization?: string
          duration?: string | null
          description?: string | null
          sort_order?: number
          created_at?: string
        }
        Relationships: []
      }
      profile_skills: {
        Row: {
          id: string
          user_id: string
          name: string
          level: Database["public"]["Enums"]["skill_level"]
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          level?: Database["public"]["Enums"]["skill_level"]
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          level?: Database["public"]["Enums"]["skill_level"]
          created_at?: string
        }
        Relationships: []
      }
      user_settings: {
        Row: {
          user_id: string
          notifications: Json
          privacy: Json
          appearance: Json
          updated_at: string
        }
        Insert: {
          user_id: string
          notifications?: Json
          privacy?: Json
          appearance?: Json
          updated_at?: string
        }
        Update: {
          user_id?: string
          notifications?: Json
          privacy?: Json
          appearance?: Json
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      user_role: "student" | "professor"
      listing_kind: "research_internship" | "research_project" | "internship"
      application_status: "pending" | "interview" | "accepted" | "rejected" | "withdrawn"
      skill_level: "beginner" | "intermediate" | "advanced"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DefaultSchema = Database[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof Database },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof Database },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof Database }
  ? Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      user_role: ["student", "professor"],
      listing_kind: ["research_internship", "research_project", "internship"],
      application_status: ["pending", "interview", "accepted", "rejected", "withdrawn"],
      skill_level: ["beginner", "intermediate", "advanced"],
    },
  },
} as const
