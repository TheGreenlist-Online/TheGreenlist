export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      ai_audit_logs: {
        Row: {
          created_at: string
          error_code: string | null
          estimated_cost_usd: number | null
          feature: string
          human_review_required: boolean
          id: string
          input_classification: string
          latency_ms: number
          model: string
          output_classification: string
          records_accessed: Json
          request_id: string
          status: string
          token_usage: Json | null
          tool_names: string[]
          user_id: string | null
        }
        Insert: {
          created_at?: string
          error_code?: string | null
          estimated_cost_usd?: number | null
          feature: string
          human_review_required?: boolean
          id?: string
          input_classification: string
          latency_ms?: number
          model: string
          output_classification: string
          records_accessed?: Json
          request_id: string
          status: string
          token_usage?: Json | null
          tool_names?: string[]
          user_id?: string | null
        }
        Update: {
          created_at?: string
          error_code?: string | null
          estimated_cost_usd?: number | null
          feature?: string
          human_review_required?: boolean
          id?: string
          input_classification?: string
          latency_ms?: number
          model?: string
          output_classification?: string
          records_accessed?: Json
          request_id?: string
          status?: string
          token_usage?: Json | null
          tool_names?: string[]
          user_id?: string | null
        }
        Relationships: []
      }
      audit_logs: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          entity_id: string | null
          entity_type: string | null
          id: string
          ip_hash: string | null
          metadata: Json | null
        }
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          ip_hash?: string | null
          metadata?: Json | null
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          ip_hash?: string | null
          metadata?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "audit_logs_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      automation_jobs: {
        Row: {
          created_at: string
          finished_at: string | null
          id: string
          items_processed: number
          message: string | null
          name: string
          started_at: string
          status: string
        }
        Insert: {
          created_at?: string
          finished_at?: string | null
          id?: string
          items_processed?: number
          message?: string | null
          name: string
          started_at?: string
          status: string
        }
        Update: {
          created_at?: string
          finished_at?: string | null
          id?: string
          items_processed?: number
          message?: string | null
          name?: string
          started_at?: string
          status?: string
        }
        Relationships: []
      }
      business_documents: {
        Row: {
          business_id: string
          created_at: string
          doc_type: string
          file_url: string
          id: string
          review_note: string | null
          status: string
          title: string
          updated_at: string
          uploaded_by: string | null
        }
        Insert: {
          business_id: string
          created_at?: string
          doc_type?: string
          file_url: string
          id?: string
          review_note?: string | null
          status?: string
          title: string
          updated_at?: string
          uploaded_by?: string | null
        }
        Update: {
          business_id?: string
          created_at?: string
          doc_type?: string
          file_url?: string
          id?: string
          review_note?: string | null
          status?: string
          title?: string
          updated_at?: string
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "business_documents_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_documents_uploaded_by_fkey"
            columns: ["uploaded_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      business_profiles: {
        Row: {
          business_type: string
          city: string | null
          created_at: string
          description: string | null
          external_affiliate_url: string | null
          id: string
          is_active: boolean
          is_claimed: boolean
          name: string
          owner_id: string | null
          search_vector: unknown
          slug: string
          sponsorship_status: string
          state: string | null
          transparency_score: number
          trust_rating: number
          updated_at: string
          verification_status: string
          website_url: string | null
        }
        Insert: {
          business_type: string
          city?: string | null
          created_at?: string
          description?: string | null
          external_affiliate_url?: string | null
          id?: string
          is_active?: boolean
          is_claimed?: boolean
          name: string
          owner_id?: string | null
          search_vector?: unknown
          slug: string
          sponsorship_status?: string
          state?: string | null
          transparency_score?: number
          trust_rating?: number
          updated_at?: string
          verification_status?: string
          website_url?: string | null
        }
        Update: {
          business_type?: string
          city?: string | null
          created_at?: string
          description?: string | null
          external_affiliate_url?: string | null
          id?: string
          is_active?: boolean
          is_claimed?: boolean
          name?: string
          owner_id?: string | null
          search_vector?: unknown
          slug?: string
          sponsorship_status?: string
          state?: string | null
          transparency_score?: number
          trust_rating?: number
          updated_at?: string
          verification_status?: string
          website_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "business_profiles_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      coa_reports: {
        Row: {
          authenticity_status: string
          batch_identifier_reported: string | null
          created_at: string
          extraction_status: string
          file_size: number
          human_review_status: string
          id: string
          intake_status: string
          owner_id: string
          product_name_reported: string | null
          publication_status: string
          received_at: string | null
          source_sha256: string
          storage_bucket: string
          storage_path: string
        }
        Insert: {
          authenticity_status?: string
          batch_identifier_reported?: string | null
          created_at?: string
          extraction_status?: string
          file_size: number
          human_review_status?: string
          id: string
          intake_status?: string
          owner_id: string
          product_name_reported?: string | null
          publication_status?: string
          received_at?: string | null
          source_sha256: string
          storage_bucket?: string
          storage_path: string
        }
        Update: {
          authenticity_status?: string
          batch_identifier_reported?: string | null
          created_at?: string
          extraction_status?: string
          file_size?: number
          human_review_status?: string
          id?: string
          intake_status?: string
          owner_id?: string
          product_name_reported?: string | null
          publication_status?: string
          received_at?: string | null
          source_sha256?: string
          storage_bucket?: string
          storage_path?: string
        }
        Relationships: []
      }
      drafts: {
        Row: {
          created_at: string
          form_type: string
          id: string
          payload: Json
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          form_type: string
          id?: string
          payload: Json
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          form_type?: string
          id?: string
          payload?: Json
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "drafts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      education_attachments: {
        Row: {
          created_at: string
          file_name: string
          file_size: number
          file_type: string
          id: string
          resource_id: string
          storage_bucket: string
          storage_path: string
          uploader_id: string
        }
        Insert: {
          created_at?: string
          file_name: string
          file_size: number
          file_type: string
          id?: string
          resource_id: string
          storage_bucket?: string
          storage_path: string
          uploader_id: string
        }
        Update: {
          created_at?: string
          file_name?: string
          file_size?: number
          file_type?: string
          id?: string
          resource_id?: string
          storage_bucket?: string
          storage_path?: string
          uploader_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "education_attachments_resource_id_fkey"
            columns: ["resource_id"]
            isOneToOne: false
            referencedRelation: "education_resources"
            referencedColumns: ["id"]
          },
        ]
      }
      education_resources: {
        Row: {
          category: string
          content: string
          created_at: string
          id: string
          search_vector: unknown
          source_urls: string[]
          status: string
          submitter_id: string
          summary: string
          title: string
          updated_at: string
        }
        Insert: {
          category: string
          content: string
          created_at?: string
          id?: string
          search_vector?: unknown
          source_urls?: string[]
          status?: string
          submitter_id: string
          summary: string
          title: string
          updated_at?: string
        }
        Update: {
          category?: string
          content?: string
          created_at?: string
          id?: string
          search_vector?: unknown
          source_urls?: string[]
          status?: string
          submitter_id?: string
          summary?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      evidence_files: {
        Row: {
          created_at: string
          file_name: string | null
          file_size: number | null
          file_type: string | null
          id: string
          metadata_stripped: boolean
          owner_id: string | null
          post_id: string | null
          report_id: string | null
          storage_bucket: string
          storage_path: string
          thread_id: string | null
          visibility: string
        }
        Insert: {
          created_at?: string
          file_name?: string | null
          file_size?: number | null
          file_type?: string | null
          id?: string
          metadata_stripped?: boolean
          owner_id?: string | null
          post_id?: string | null
          report_id?: string | null
          storage_bucket: string
          storage_path: string
          thread_id?: string | null
          visibility?: string
        }
        Update: {
          created_at?: string
          file_name?: string | null
          file_size?: number | null
          file_type?: string | null
          id?: string
          metadata_stripped?: boolean
          owner_id?: string | null
          post_id?: string | null
          report_id?: string | null
          storage_bucket?: string
          storage_path?: string
          thread_id?: string | null
          visibility?: string
        }
        Relationships: [
          {
            foreignKeyName: "evidence_files_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "evidence_files_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "forum_posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "evidence_files_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: false
            referencedRelation: "reports"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "evidence_files_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: false
            referencedRelation: "forum_threads"
            referencedColumns: ["id"]
          },
        ]
      }
      forum_posts: {
        Row: {
          author_id: string | null
          body: string
          created_at: string
          id: string
          is_anonymous: boolean
          parent_post_id: string | null
          risk_level: string
          status: string
          thread_id: string
          updated_at: string
        }
        Insert: {
          author_id?: string | null
          body: string
          created_at?: string
          id?: string
          is_anonymous?: boolean
          parent_post_id?: string | null
          risk_level?: string
          status?: string
          thread_id: string
          updated_at?: string
        }
        Update: {
          author_id?: string | null
          body?: string
          created_at?: string
          id?: string
          is_anonymous?: boolean
          parent_post_id?: string | null
          risk_level?: string
          status?: string
          thread_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "forum_posts_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "forum_posts_parent_post_id_fkey"
            columns: ["parent_post_id"]
            isOneToOne: false
            referencedRelation: "forum_posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "forum_posts_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: false
            referencedRelation: "forum_threads"
            referencedColumns: ["id"]
          },
        ]
      }
      forum_threads: {
        Row: {
          ai_summary: string | null
          author_id: string | null
          body: string | null
          created_at: string
          forum_id: string
          id: string
          is_anonymous: boolean
          is_locked: boolean
          is_pinned: boolean
          risk_level: string
          search_vector: unknown
          slug: string | null
          status: string
          title: string
          updated_at: string
          visibility: string
        }
        Insert: {
          ai_summary?: string | null
          author_id?: string | null
          body?: string | null
          created_at?: string
          forum_id: string
          id?: string
          is_anonymous?: boolean
          is_locked?: boolean
          is_pinned?: boolean
          risk_level?: string
          search_vector?: unknown
          slug?: string | null
          status?: string
          title: string
          updated_at?: string
          visibility?: string
        }
        Update: {
          ai_summary?: string | null
          author_id?: string | null
          body?: string | null
          created_at?: string
          forum_id?: string
          id?: string
          is_anonymous?: boolean
          is_locked?: boolean
          is_pinned?: boolean
          risk_level?: string
          search_vector?: unknown
          slug?: string | null
          status?: string
          title?: string
          updated_at?: string
          visibility?: string
        }
        Relationships: [
          {
            foreignKeyName: "forum_threads_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "forum_threads_forum_id_fkey"
            columns: ["forum_id"]
            isOneToOne: false
            referencedRelation: "forums"
            referencedColumns: ["id"]
          },
        ]
      }
      forums: {
        Row: {
          accent_color: string | null
          category: string | null
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          is_sensitive: boolean
          name: string
          requires_auth: boolean
          slug: string
          updated_at: string
        }
        Insert: {
          accent_color?: string | null
          category?: string | null
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          is_sensitive?: boolean
          name: string
          requires_auth?: boolean
          slug: string
          updated_at?: string
        }
        Update: {
          accent_color?: string | null
          category?: string | null
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          is_sensitive?: boolean
          name?: string
          requires_auth?: boolean
          slug?: string
          updated_at?: string
        }
        Relationships: []
      }
      moderation_batches: {
        Row: {
          created_at: string
          id: string
          queue_item_batch_status: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          queue_item_batch_status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          queue_item_batch_status?: string
          updated_at?: string
        }
        Relationships: []
      }
      moderation_queue: {
        Row: {
          admin_notes: string | null
          ai_notes: string | null
          assigned_to: string | null
          content_id: string
          content_type: string
          created_at: string
          id: string
          reason: string | null
          reported_by: string | null
          risk_level: string
          status: string
          updated_at: string
        }
        Insert: {
          admin_notes?: string | null
          ai_notes?: string | null
          assigned_to?: string | null
          content_id: string
          content_type: string
          created_at?: string
          id?: string
          reason?: string | null
          reported_by?: string | null
          risk_level?: string
          status?: string
          updated_at?: string
        }
        Update: {
          admin_notes?: string | null
          ai_notes?: string | null
          assigned_to?: string | null
          content_id?: string
          content_type?: string
          created_at?: string
          id?: string
          reason?: string | null
          reported_by?: string | null
          risk_level?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "moderation_queue_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "moderation_queue_reported_by_fkey"
            columns: ["reported_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      moderation_queue_items: {
        Row: {
          admin_notes: string | null
          ai_notes: string | null
          assigned_to: string | null
          batch_id: string | null
          content_id: string
          content_type: string
          created_at: string
          id: string
          queue_status: string
          reason: string | null
          report_id: string
          reported_by: string | null
          risk_level: string
          updated_at: string
        }
        Insert: {
          admin_notes?: string | null
          ai_notes?: string | null
          assigned_to?: string | null
          batch_id?: string | null
          content_id: string
          content_type: string
          created_at?: string
          id?: string
          queue_status?: string
          reason?: string | null
          report_id: string
          reported_by?: string | null
          risk_level?: string
          updated_at?: string
        }
        Update: {
          admin_notes?: string | null
          ai_notes?: string | null
          assigned_to?: string | null
          batch_id?: string | null
          content_id?: string
          content_type?: string
          created_at?: string
          id?: string
          queue_status?: string
          reason?: string | null
          report_id?: string
          reported_by?: string | null
          risk_level?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "moderation_queue_items_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "moderation_queue_items_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "moderation_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "moderation_queue_items_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: false
            referencedRelation: "reports"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "moderation_queue_items_reported_by_fkey"
            columns: ["reported_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      nda_signatures: {
        Row: {
          batch_id: string | null
          document_version: string
          id: string
          moderator_user_id: string
          queue_item_id: string | null
          report_id: string | null
          scope: string
          signed_at: string
          status: string
        }
        Insert: {
          batch_id?: string | null
          document_version?: string
          id?: string
          moderator_user_id: string
          queue_item_id?: string | null
          report_id?: string | null
          scope: string
          signed_at?: string
          status?: string
        }
        Update: {
          batch_id?: string | null
          document_version?: string
          id?: string
          moderator_user_id?: string
          queue_item_id?: string | null
          report_id?: string | null
          scope?: string
          signed_at?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "nda_signatures_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "moderation_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "nda_signatures_moderator_user_id_fkey"
            columns: ["moderator_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "nda_signatures_queue_item_id_fkey"
            columns: ["queue_item_id"]
            isOneToOne: false
            referencedRelation: "moderation_queue_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "nda_signatures_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: false
            referencedRelation: "reports"
            referencedColumns: ["id"]
          },
        ]
      }
      news: {
        Row: {
          category: string | null
          content: string | null
          created_at: string
          id: string
          published_at: string
          search_vector: unknown
          source_name: string | null
          source_url: string | null
          summary: string | null
          tags: string[] | null
          title: string
        }
        Insert: {
          category?: string | null
          content?: string | null
          created_at?: string
          id?: string
          published_at?: string
          search_vector?: unknown
          source_name?: string | null
          source_url?: string | null
          summary?: string | null
          tags?: string[] | null
          title: string
        }
        Update: {
          category?: string | null
          content?: string | null
          created_at?: string
          id?: string
          published_at?: string
          search_vector?: unknown
          source_name?: string | null
          source_url?: string | null
          summary?: string | null
          tags?: string[] | null
          title?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          body: string | null
          created_at: string
          id: string
          link_url: string | null
          profile_id: string
          read_at: string | null
          title: string
          type: string
        }
        Insert: {
          body?: string | null
          created_at?: string
          id?: string
          link_url?: string | null
          profile_id: string
          read_at?: string | null
          title: string
          type: string
        }
        Update: {
          body?: string | null
          created_at?: string
          id?: string
          link_url?: string | null
          profile_id?: string
          read_at?: string | null
          title?: string
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      organization_memberships: {
        Row: {
          accepted_at: string | null
          created_at: string
          id: string
          invited_at: string | null
          invited_by: string | null
          organization_id: string
          role: string
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          accepted_at?: string | null
          created_at?: string
          id?: string
          invited_at?: string | null
          invited_by?: string | null
          organization_id: string
          role: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          accepted_at?: string | null
          created_at?: string
          id?: string
          invited_at?: string | null
          invited_by?: string | null
          organization_id?: string
          role?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "organization_memberships_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "business_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      organization_verification_requests: {
        Row: {
          created_at: string
          id: string
          legal_name: string
          organization_id: string
          registration_authority: string | null
          registration_reference: string | null
          review_note: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          submitted_by: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          legal_name: string
          organization_id: string
          registration_authority?: string | null
          registration_reference?: string | null
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          submitted_by: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          legal_name?: string
          organization_id?: string
          registration_authority?: string | null
          registration_reference?: string | null
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          submitted_by?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "organization_verification_requests_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "business_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          account_status: string
          avatar_url: string | null
          bio: string | null
          created_at: string
          display_name: string | null
          id: string
          is_anonymous_allowed: boolean
          is_public: boolean
          last_moderated_at: string | null
          role: Database["public"]["Enums"]["app_role"]
          status_reason: string | null
          status_until: string | null
          transparency_score: number
          trust_score: number
          updated_at: string
          username: string
          verification_status: string
        }
        Insert: {
          account_status?: string
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          display_name?: string | null
          id: string
          is_anonymous_allowed?: boolean
          is_public?: boolean
          last_moderated_at?: string | null
          role?: Database["public"]["Enums"]["app_role"]
          status_reason?: string | null
          status_until?: string | null
          transparency_score?: number
          trust_score?: number
          updated_at?: string
          username: string
          verification_status?: string
        }
        Update: {
          account_status?: string
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          display_name?: string | null
          id?: string
          is_anonymous_allowed?: boolean
          is_public?: boolean
          last_moderated_at?: string | null
          role?: Database["public"]["Enums"]["app_role"]
          status_reason?: string | null
          status_until?: string | null
          transparency_score?: number
          trust_score?: number
          updated_at?: string
          username?: string
          verification_status?: string
        }
        Relationships: []
      }
      reports: {
        Row: {
          admin_notes: string | null
          business_id: string | null
          business_name_reported: string | null
          confidence_score: number
          created_at: string
          description: string
          forum_thread_id: string | null
          id: string
          is_anonymous: boolean
          location_city: string | null
          location_state: string | null
          public_summary: string | null
          report_type: string
          reporter_id: string | null
          risk_level: string
          status: string
          title: string
          updated_at: string
          verification_status: string
        }
        Insert: {
          admin_notes?: string | null
          business_id?: string | null
          business_name_reported?: string | null
          confidence_score?: number
          created_at?: string
          description: string
          forum_thread_id?: string | null
          id?: string
          is_anonymous?: boolean
          location_city?: string | null
          location_state?: string | null
          public_summary?: string | null
          report_type: string
          reporter_id?: string | null
          risk_level?: string
          status?: string
          title: string
          updated_at?: string
          verification_status?: string
        }
        Update: {
          admin_notes?: string | null
          business_id?: string | null
          business_name_reported?: string | null
          confidence_score?: number
          created_at?: string
          description?: string
          forum_thread_id?: string | null
          id?: string
          is_anonymous?: boolean
          location_city?: string | null
          location_state?: string | null
          public_summary?: string | null
          report_type?: string
          reporter_id?: string | null
          risk_level?: string
          status?: string
          title?: string
          updated_at?: string
          verification_status?: string
        }
        Relationships: [
          {
            foreignKeyName: "transparency_reports_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transparency_reports_forum_thread_id_fkey"
            columns: ["forum_thread_id"]
            isOneToOne: false
            referencedRelation: "forum_threads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transparency_reports_reporter_id_fkey"
            columns: ["reporter_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      role_catalog: {
        Row: {
          category: string
          description: string
          label: string
          role: Database["public"]["Enums"]["app_role"]
          sort_order: number
        }
        Insert: {
          category: string
          description: string
          label: string
          role: Database["public"]["Enums"]["app_role"]
          sort_order: number
        }
        Update: {
          category?: string
          description?: string
          label?: string
          role?: Database["public"]["Enums"]["app_role"]
          sort_order?: number
        }
        Relationships: []
      }
      role_permissions: {
        Row: {
          created_at: string
          permission: string
          role: Database["public"]["Enums"]["app_role"]
        }
        Insert: {
          created_at?: string
          permission: string
          role: Database["public"]["Enums"]["app_role"]
        }
        Update: {
          created_at?: string
          permission?: string
          role?: Database["public"]["Enums"]["app_role"]
        }
        Relationships: []
      }
      support_tickets: {
        Row: {
          assigned_to: string | null
          created_at: string
          email: string | null
          id: string
          message: string
          priority: string
          profile_id: string | null
          status: string
          subject: string
          ticket_type: string
          updated_at: string
        }
        Insert: {
          assigned_to?: string | null
          created_at?: string
          email?: string | null
          id?: string
          message: string
          priority?: string
          profile_id?: string | null
          status?: string
          subject: string
          ticket_type: string
          updated_at?: string
        }
        Update: {
          assigned_to?: string | null
          created_at?: string
          email?: string | null
          id?: string
          message?: string
          priority?: string
          profile_id?: string | null
          status?: string
          subject?: string
          ticket_type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_tickets_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "support_tickets_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_moderation_actions: {
        Row: {
          action: string
          actor_id: string
          created_at: string
          duration_until: string | null
          id: string
          new_status: string | null
          notes: string | null
          previous_status: string | null
          reason: string | null
          reversed_at: string | null
          reversed_by: string | null
          target_user_id: string
        }
        Insert: {
          action: string
          actor_id: string
          created_at?: string
          duration_until?: string | null
          id?: string
          new_status?: string | null
          notes?: string | null
          previous_status?: string | null
          reason?: string | null
          reversed_at?: string | null
          reversed_by?: string | null
          target_user_id: string
        }
        Update: {
          action?: string
          actor_id?: string
          created_at?: string
          duration_until?: string | null
          id?: string
          new_status?: string | null
          notes?: string | null
          previous_status?: string | null
          reason?: string | null
          reversed_at?: string | null
          reversed_by?: string | null
          target_user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_moderation_actions_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_moderation_actions_reversed_by_fkey"
            columns: ["reversed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_moderation_actions_target_user_id_fkey"
            columns: ["target_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      verified_facts: {
        Row: {
          category: string
          created_at: string
          fact_text: string
          id: string
          source_url: string | null
          subject_business_id: string | null
          subject_user_id: string | null
          updated_at: string
          verified_at: string
          verified_by: string | null
        }
        Insert: {
          category?: string
          created_at?: string
          fact_text: string
          id?: string
          source_url?: string | null
          subject_business_id?: string | null
          subject_user_id?: string | null
          updated_at?: string
          verified_at?: string
          verified_by?: string | null
        }
        Update: {
          category?: string
          created_at?: string
          fact_text?: string
          id?: string
          source_url?: string | null
          subject_business_id?: string | null
          subject_user_id?: string | null
          updated_at?: string
          verified_at?: string
          verified_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "verified_facts_subject_business_id_fkey"
            columns: ["subject_business_id"]
            isOneToOne: false
            referencedRelation: "business_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "verified_facts_subject_user_id_fkey"
            columns: ["subject_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "verified_facts_verified_by_fkey"
            columns: ["verified_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      app_role:
        | "USER"
        | "BUSINESS"
        | "CULTIVATOR"
        | "DISTRIBUTOR"
        | "MODERATOR"
        | "ADMIN"
      profile_visibility:
        | "PUBLIC"
        | "PRIVATE"
        | "BUSINESS_VISIBLE"
        | "ADMIN_ONLY"
        | "ANONYMOUS_REPORTING"
      report_status:
        | "SUBMITTED"
        | "UNDER_REVIEW"
        | "NEEDS_MORE_INFO"
        | "RESOLVED"
        | "REJECTED"
        | "ARCHIVED"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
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
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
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
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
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
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: [
        "USER",
        "BUSINESS",
        "CULTIVATOR",
        "DISTRIBUTOR",
        "MODERATOR",
        "ADMIN",
      ],
      profile_visibility: [
        "PUBLIC",
        "PRIVATE",
        "BUSINESS_VISIBLE",
        "ADMIN_ONLY",
        "ANONYMOUS_REPORTING",
      ],
      report_status: [
        "SUBMITTED",
        "UNDER_REVIEW",
        "NEEDS_MORE_INFO",
        "RESOLVED",
        "REJECTED",
        "ARCHIVED",
      ],
    },
  },
} as const
