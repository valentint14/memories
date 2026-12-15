export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      activation_reminder_links: {
        Row: {
          event_id: string
          stopped_at: string | null
          token: string
        }
        Insert: {
          event_id: string
          stopped_at?: string | null
          token?: string
        }
        Update: {
          event_id?: string
          stopped_at?: string | null
          token?: string
        }
        Relationships: [
          {
            foreignKeyName: "activation_reminder_links_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: true
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activation_reminder_links_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: true
            referencedRelation: "organizer_events"
            referencedColumns: ["id"]
          },
        ]
      }
      activation_reminders: {
        Row: {
          enqueued_at: string
          event_id: string
          failed_at: string | null
          kind: Database["public"]["Enums"]["activation_reminder_kind"]
          sent_at: string | null
        }
        Insert: {
          enqueued_at?: string
          event_id: string
          failed_at?: string | null
          kind: Database["public"]["Enums"]["activation_reminder_kind"]
          sent_at?: string | null
        }
        Update: {
          enqueued_at?: string
          event_id?: string
          failed_at?: string | null
          kind?: Database["public"]["Enums"]["activation_reminder_kind"]
          sent_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "activation_reminders_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activation_reminders_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "organizer_events"
            referencedColumns: ["id"]
          },
        ]
      }
      activation_requests: {
        Row: {
          event_id: string
          id: number
          requested_at: string
        }
        Insert: {
          event_id: string
          id?: never
          requested_at?: string
        }
        Update: {
          event_id?: string
          id?: never
          requested_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "activation_requests_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activation_requests_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "organizer_events"
            referencedColumns: ["id"]
          },
        ]
      }
      app_audit_log: {
        Row: {
          action: string
          created_at: string
          details: Json
          event_id: string | null
          id: number
        }
        Insert: {
          action: string
          created_at?: string
          details?: Json
          event_id?: string | null
          id?: never
        }
        Update: {
          action?: string
          created_at?: string
          details?: Json
          event_id?: string | null
          id?: never
        }
        Relationships: []
      }
      archive_jobs: {
        Row: {
          archive_path: string | null
          completed_at: string | null
          created_at: string
          event_id: string
          expires_at: string | null
          file_count: number | null
          id: string
          requested_by: string | null
          skipped_count: number | null
          status: Database["public"]["Enums"]["archive_status"]
          total_bytes: number | null
        }
        Insert: {
          archive_path?: string | null
          completed_at?: string | null
          created_at?: string
          event_id: string
          expires_at?: string | null
          file_count?: number | null
          id?: string
          requested_by?: string | null
          skipped_count?: number | null
          status?: Database["public"]["Enums"]["archive_status"]
          total_bytes?: number | null
        }
        Update: {
          archive_path?: string | null
          completed_at?: string | null
          created_at?: string
          event_id?: string
          expires_at?: string | null
          file_count?: number | null
          id?: string
          requested_by?: string | null
          skipped_count?: number | null
          status?: Database["public"]["Enums"]["archive_status"]
          total_bytes?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "archive_jobs_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "archive_jobs_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "organizer_events"
            referencedColumns: ["id"]
          },
        ]
      }
      auth_requests: {
        Row: {
          created_at: string
          email: string
          event_id: string | null
          expires_at: string
          failed_attempts: number
          id: string
          purpose: Database["public"]["Enums"]["auth_request_purpose"]
          status: Database["public"]["Enums"]["auth_request_status"]
          used_at: string | null
        }
        Insert: {
          created_at?: string
          email: string
          event_id?: string | null
          expires_at?: string
          failed_attempts?: number
          id?: string
          purpose: Database["public"]["Enums"]["auth_request_purpose"]
          status?: Database["public"]["Enums"]["auth_request_status"]
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          event_id?: string | null
          expires_at?: string
          failed_attempts?: number
          id?: string
          purpose?: Database["public"]["Enums"]["auth_request_purpose"]
          status?: Database["public"]["Enums"]["auth_request_status"]
          used_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "auth_requests_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "auth_requests_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "organizer_events"
            referencedColumns: ["id"]
          },
        ]
      }
      client_invitations: {
        Row: {
          email: string
          invited_at: string
          invited_by: string | null
        }
        Insert: {
          email: string
          invited_at?: string
          invited_by?: string | null
        }
        Update: {
          email?: string
          invited_at?: string
          invited_by?: string | null
        }
        Relationships: []
      }
      discount_applications: {
        Row: {
          applied_at: string
          discount_code_id: string
          event_id: string
        }
        Insert: {
          applied_at?: string
          discount_code_id: string
          event_id: string
        }
        Update: {
          applied_at?: string
          discount_code_id?: string
          event_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "discount_applications_discount_code_id_fkey"
            columns: ["discount_code_id"]
            isOneToOne: false
            referencedRelation: "discount_codes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "discount_applications_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: true
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "discount_applications_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: true
            referencedRelation: "organizer_events"
            referencedColumns: ["id"]
          },
        ]
      }
      discount_codes: {
        Row: {
          batch_id: string
          code: string
          created_at: string
          created_by: string | null
          disabled_at: string | null
          discount_type: Database["public"]["Enums"]["discount_type"]
          discount_value: number
          expires_at: string | null
          id: string
          kind: Database["public"]["Enums"]["discount_kind"]
          max_uses: number
          note: string | null
        }
        Insert: {
          batch_id: string
          code: string
          created_at?: string
          created_by?: string | null
          disabled_at?: string | null
          discount_type: Database["public"]["Enums"]["discount_type"]
          discount_value: number
          expires_at?: string | null
          id?: string
          kind: Database["public"]["Enums"]["discount_kind"]
          max_uses: number
          note?: string | null
        }
        Update: {
          batch_id?: string
          code?: string
          created_at?: string
          created_by?: string | null
          disabled_at?: string | null
          discount_type?: Database["public"]["Enums"]["discount_type"]
          discount_value?: number
          expires_at?: string | null
          id?: string
          kind?: Database["public"]["Enums"]["discount_kind"]
          max_uses?: number
          note?: string | null
        }
        Relationships: []
      }
      event_card_designs: {
        Row: {
          background: string
          design: Json
          event_id: string
          updated_at: string
        }
        Insert: {
          background: string
          design: Json
          event_id: string
          updated_at?: string
        }
        Update: {
          background?: string
          design?: Json
          event_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_card_designs_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: true
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_card_designs_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: true
            referencedRelation: "organizer_events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_retention_changes: {
        Row: {
          actor_kind: Database["public"]["Enums"]["retention_actor"]
          actor_user_id: string | null
          created_at: string
          event_id: string
          from_final_price_minor: number | null
          from_months: number | null
          id: number
          to_final_price_minor: number
          to_months: number
          to_purge_at: string
        }
        Insert: {
          actor_kind: Database["public"]["Enums"]["retention_actor"]
          actor_user_id?: string | null
          created_at?: string
          event_id: string
          from_final_price_minor?: number | null
          from_months?: number | null
          id?: never
          to_final_price_minor: number
          to_months: number
          to_purge_at: string
        }
        Update: {
          actor_kind?: Database["public"]["Enums"]["retention_actor"]
          actor_user_id?: string | null
          created_at?: string
          event_id?: string
          from_final_price_minor?: number | null
          from_months?: number | null
          id?: never
          to_final_price_minor?: number
          to_months?: number
          to_purge_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_retention_changes_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_retention_changes_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "organizer_events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_status_changes: {
        Row: {
          actor_user_id: string | null
          created_at: string
          event_id: string
          external_ref: string | null
          from_status: Database["public"]["Enums"]["event_status"] | null
          id: number
          note: string | null
          reason: string | null
          source: Database["public"]["Enums"]["status_change_source"]
          to_status: Database["public"]["Enums"]["event_status"]
        }
        Insert: {
          actor_user_id?: string | null
          created_at?: string
          event_id: string
          external_ref?: string | null
          from_status?: Database["public"]["Enums"]["event_status"] | null
          id?: never
          note?: string | null
          reason?: string | null
          source: Database["public"]["Enums"]["status_change_source"]
          to_status: Database["public"]["Enums"]["event_status"]
        }
        Update: {
          actor_user_id?: string | null
          created_at?: string
          event_id?: string
          external_ref?: string | null
          from_status?: Database["public"]["Enums"]["event_status"] | null
          id?: never
          note?: string | null
          reason?: string | null
          source?: Database["public"]["Enums"]["status_change_source"]
          to_status?: Database["public"]["Enums"]["event_status"]
        }
        Relationships: [
          {
            foreignKeyName: "event_status_changes_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_status_changes_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "organizer_events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_status_transitions: {
        Row: {
          from_status: Database["public"]["Enums"]["event_status"]
          to_status: Database["public"]["Enums"]["event_status"]
        }
        Insert: {
          from_status: Database["public"]["Enums"]["event_status"]
          to_status: Database["public"]["Enums"]["event_status"]
        }
        Update: {
          from_status?: Database["public"]["Enums"]["event_status"]
          to_status?: Database["public"]["Enums"]["event_status"]
        }
        Relationships: []
      }
      events: {
        Row: {
          activated_at: string | null
          anonymized_at: string | null
          base_price_minor: number | null
          created_at: string
          deletion_keeps_billing: boolean
          event_date: string
          expired_at: string | null
          final_price_minor: number | null
          id: string
          max_files_per_guest: number
          max_photo_bytes: number
          max_video_bytes: number
          name: string | null
          organizer_email: string | null
          origin: Database["public"]["Enums"]["event_origin"]
          package_id: string | null
          pending_purge_at: string | null
          public_token: string
          purge_at: string | null
          retention_months: number
          retention_option_id: string | null
          retention_surcharge_minor: number
          status: Database["public"]["Enums"]["event_status"]
          updated_at: string
          upload_ends_at: string | null
          upload_starts_at: string | null
        }
        Insert: {
          activated_at?: string | null
          anonymized_at?: string | null
          base_price_minor?: number | null
          created_at?: string
          deletion_keeps_billing?: boolean
          event_date: string
          expired_at?: string | null
          final_price_minor?: number | null
          id?: string
          max_files_per_guest?: number
          max_photo_bytes?: number
          max_video_bytes?: number
          name?: string | null
          organizer_email?: string | null
          origin?: Database["public"]["Enums"]["event_origin"]
          package_id?: string | null
          pending_purge_at?: string | null
          public_token?: string
          purge_at?: string | null
          retention_months?: number
          retention_option_id?: string | null
          retention_surcharge_minor?: number
          status?: Database["public"]["Enums"]["event_status"]
          updated_at?: string
          upload_ends_at?: string | null
          upload_starts_at?: string | null
        }
        Update: {
          activated_at?: string | null
          anonymized_at?: string | null
          base_price_minor?: number | null
          created_at?: string
          deletion_keeps_billing?: boolean
          event_date?: string
          expired_at?: string | null
          final_price_minor?: number | null
          id?: string
          max_files_per_guest?: number
          max_photo_bytes?: number
          max_video_bytes?: number
          name?: string | null
          organizer_email?: string | null
          origin?: Database["public"]["Enums"]["event_origin"]
          package_id?: string | null
          pending_purge_at?: string | null
          public_token?: string
          purge_at?: string | null
          retention_months?: number
          retention_option_id?: string | null
          retention_surcharge_minor?: number
          status?: Database["public"]["Enums"]["event_status"]
          updated_at?: string
          upload_ends_at?: string | null
          upload_starts_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "events_package_fk"
            columns: ["package_id"]
            isOneToOne: false
            referencedRelation: "packages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "events_retention_option_id_fkey"
            columns: ["retention_option_id"]
            isOneToOne: false
            referencedRelation: "retention_options"
            referencedColumns: ["id"]
          },
        ]
      }
      guest_sessions: {
        Row: {
          created_at: string
          display_name: string | null
          event_id: string
          files_reserved: number
          id: string
          last_seen_at: string
        }
        Insert: {
          created_at?: string
          display_name?: string | null
          event_id: string
          files_reserved?: number
          id?: string
          last_seen_at?: string
        }
        Update: {
          created_at?: string
          display_name?: string | null
          event_id?: string
          files_reserved?: number
          id?: string
          last_seen_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "guest_sessions_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "guest_sessions_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "organizer_events"
            referencedColumns: ["id"]
          },
        ]
      }
      legal_documents: {
        Row: {
          content_sha256: string
          effective_at: string
          kind: Database["public"]["Enums"]["legal_document_kind"]
          version: string
        }
        Insert: {
          content_sha256: string
          effective_at: string
          kind: Database["public"]["Enums"]["legal_document_kind"]
          version: string
        }
        Update: {
          content_sha256?: string
          effective_at?: string
          kind?: Database["public"]["Enums"]["legal_document_kind"]
          version?: string
        }
        Relationships: []
      }
      media_items: {
        Row: {
          actual_bytes: number | null
          created_at: string
          declared_bytes: number
          declared_mime: string
          detected_mime: string | null
          display_path: string | null
          duration_ms: number | null
          event_id: string
          guest_name: string | null
          guest_session_id: string
          height: number | null
          id: string
          incoming_path: string
          kind: Database["public"]["Enums"]["media_kind"]
          original_filename: string
          original_path: string | null
          playback_path: string | null
          processing_error: string | null
          status: Database["public"]["Enums"]["media_status"]
          thumb_path: string | null
          updated_at: string
          uploaded_at: string | null
          width: number | null
        }
        Insert: {
          actual_bytes?: number | null
          created_at?: string
          declared_bytes: number
          declared_mime: string
          detected_mime?: string | null
          display_path?: string | null
          duration_ms?: number | null
          event_id: string
          guest_name?: string | null
          guest_session_id: string
          height?: number | null
          id?: string
          incoming_path: string
          kind: Database["public"]["Enums"]["media_kind"]
          original_filename: string
          original_path?: string | null
          playback_path?: string | null
          processing_error?: string | null
          status?: Database["public"]["Enums"]["media_status"]
          thumb_path?: string | null
          updated_at?: string
          uploaded_at?: string | null
          width?: number | null
        }
        Update: {
          actual_bytes?: number | null
          created_at?: string
          declared_bytes?: number
          declared_mime?: string
          detected_mime?: string | null
          display_path?: string | null
          duration_ms?: number | null
          event_id?: string
          guest_name?: string | null
          guest_session_id?: string
          height?: number | null
          id?: string
          incoming_path?: string
          kind?: Database["public"]["Enums"]["media_kind"]
          original_filename?: string
          original_path?: string | null
          playback_path?: string | null
          processing_error?: string | null
          status?: Database["public"]["Enums"]["media_status"]
          thumb_path?: string | null
          updated_at?: string
          uploaded_at?: string | null
          width?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "media_items_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "media_items_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "organizer_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "media_items_guest_session_id_fkey"
            columns: ["guest_session_id"]
            isOneToOne: false
            referencedRelation: "guest_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      packages: {
        Row: {
          code: string
          id: string
          max_files_per_guest: number
          max_photo_bytes: number
          max_video_bytes: number
          name: string
          price_minor: number
          retention_option_id: string | null
          updated_at: string
        }
        Insert: {
          code: string
          id?: string
          max_files_per_guest?: number
          max_photo_bytes?: number
          max_video_bytes?: number
          name: string
          price_minor?: number
          retention_option_id?: string | null
          updated_at?: string
        }
        Update: {
          code?: string
          id?: string
          max_files_per_guest?: number
          max_photo_bytes?: number
          max_video_bytes?: number
          name?: string
          price_minor?: number
          retention_option_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "packages_retention_option_id_fkey"
            columns: ["retention_option_id"]
            isOneToOne: false
            referencedRelation: "retention_options"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          amount_minor: number
          base_price_minor: number
          billing_address: Json | null
          billing_company: string | null
          billing_name: string | null
          billing_tax_id: string | null
          checkout_url: string | null
          created_at: string
          created_by: string | null
          currency: string
          discount_code_id: string | null
          discount_minor: number | null
          disputed_at: string | null
          event_id: string | null
          event_name: string | null
          expires_at: string
          full_amount_minor: number | null
          id: string
          organizer_email: string | null
          paid_at: string | null
          previous_retention_months: number | null
          previous_retention_option_id: string | null
          previous_surcharge_minor: number | null
          purpose: Database["public"]["Enums"]["payment_purpose"]
          refund_effect: string | null
          refund_reason: string | null
          refunded_at: string | null
          refunded_minor: number
          retention_months: number
          retention_option_id: string
          status: Database["public"]["Enums"]["payment_status"]
          stripe_payment_intent_id: string | null
          stripe_session_id: string | null
          surcharge_minor: number
          updated_at: string
          withdrawal_waived_at: string | null
        }
        Insert: {
          amount_minor: number
          base_price_minor: number
          billing_address?: Json | null
          billing_company?: string | null
          billing_name?: string | null
          billing_tax_id?: string | null
          checkout_url?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          discount_code_id?: string | null
          discount_minor?: number | null
          disputed_at?: string | null
          event_id?: string | null
          event_name?: string | null
          expires_at: string
          full_amount_minor?: number | null
          id?: string
          organizer_email?: string | null
          paid_at?: string | null
          previous_retention_months?: number | null
          previous_retention_option_id?: string | null
          previous_surcharge_minor?: number | null
          purpose: Database["public"]["Enums"]["payment_purpose"]
          refund_effect?: string | null
          refund_reason?: string | null
          refunded_at?: string | null
          refunded_minor?: number
          retention_months: number
          retention_option_id: string
          status?: Database["public"]["Enums"]["payment_status"]
          stripe_payment_intent_id?: string | null
          stripe_session_id?: string | null
          surcharge_minor: number
          updated_at?: string
          withdrawal_waived_at?: string | null
        }
        Update: {
          amount_minor?: number
          base_price_minor?: number
          billing_address?: Json | null
          billing_company?: string | null
          billing_name?: string | null
          billing_tax_id?: string | null
          checkout_url?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          discount_code_id?: string | null
          discount_minor?: number | null
          disputed_at?: string | null
          event_id?: string | null
          event_name?: string | null
          expires_at?: string
          full_amount_minor?: number | null
          id?: string
          organizer_email?: string | null
          paid_at?: string | null
          previous_retention_months?: number | null
          previous_retention_option_id?: string | null
          previous_surcharge_minor?: number | null
          purpose?: Database["public"]["Enums"]["payment_purpose"]
          refund_effect?: string | null
          refund_reason?: string | null
          refunded_at?: string | null
          refunded_minor?: number
          retention_months?: number
          retention_option_id?: string
          status?: Database["public"]["Enums"]["payment_status"]
          stripe_payment_intent_id?: string | null
          stripe_session_id?: string | null
          surcharge_minor?: number
          updated_at?: string
          withdrawal_waived_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payments_discount_code_id_fkey"
            columns: ["discount_code_id"]
            isOneToOne: false
            referencedRelation: "discount_codes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "organizer_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_previous_retention_option_id_fkey"
            columns: ["previous_retention_option_id"]
            isOneToOne: false
            referencedRelation: "retention_options"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_retention_option_id_fkey"
            columns: ["retention_option_id"]
            isOneToOne: false
            referencedRelation: "retention_options"
            referencedColumns: ["id"]
          },
        ]
      }
      platform_admins: {
        Row: {
          created_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          user_id?: string
        }
        Relationships: []
      }
      print_orders: {
        Row: {
          amount_minor: number
          background: string
          billing_address: Json | null
          billing_company: string | null
          billing_name: string | null
          billing_tax_id: string | null
          card_format: string
          checkout_url: string | null
          cream_minor: number
          created_at: string
          created_by: string | null
          currency: string
          design: Json
          disputed_at: string | null
          event_id: string | null
          event_name: string | null
          expires_at: string
          extra_minor: number
          id: string
          included_quantity: number
          organizer_email: string | null
          paid_at: string | null
          personalized_ack_at: string
          quantity: number
          refund_reason: string | null
          refunded_at: string | null
          refunded_minor: number
          ship_address: string | null
          ship_city: string | null
          ship_county: string | null
          ship_name: string | null
          ship_notes: string | null
          ship_phone: string | null
          ship_postal_code: string | null
          shipped_at: string | null
          shipping_erased_at: string | null
          shipping_minor: number
          status: Database["public"]["Enums"]["print_order_status"]
          stripe_payment_intent_id: string | null
          stripe_session_id: string | null
          tracking: string | null
          updated_at: string
        }
        Insert: {
          amount_minor: number
          background: string
          billing_address?: Json | null
          billing_company?: string | null
          billing_name?: string | null
          billing_tax_id?: string | null
          card_format: string
          checkout_url?: string | null
          cream_minor: number
          created_at?: string
          created_by?: string | null
          currency?: string
          design: Json
          disputed_at?: string | null
          event_id?: string | null
          event_name?: string | null
          expires_at: string
          extra_minor: number
          id?: string
          included_quantity: number
          organizer_email?: string | null
          paid_at?: string | null
          personalized_ack_at: string
          quantity: number
          refund_reason?: string | null
          refunded_at?: string | null
          refunded_minor?: number
          ship_address?: string | null
          ship_city?: string | null
          ship_county?: string | null
          ship_name?: string | null
          ship_notes?: string | null
          ship_phone?: string | null
          ship_postal_code?: string | null
          shipped_at?: string | null
          shipping_erased_at?: string | null
          shipping_minor: number
          status?: Database["public"]["Enums"]["print_order_status"]
          stripe_payment_intent_id?: string | null
          stripe_session_id?: string | null
          tracking?: string | null
          updated_at?: string
        }
        Update: {
          amount_minor?: number
          background?: string
          billing_address?: Json | null
          billing_company?: string | null
          billing_name?: string | null
          billing_tax_id?: string | null
          card_format?: string
          checkout_url?: string | null
          cream_minor?: number
          created_at?: string
          created_by?: string | null
          currency?: string
          design?: Json
          disputed_at?: string | null
          event_id?: string | null
          event_name?: string | null
          expires_at?: string
          extra_minor?: number
          id?: string
          included_quantity?: number
          organizer_email?: string | null
          paid_at?: string | null
          personalized_ack_at?: string
          quantity?: number
          refund_reason?: string | null
          refunded_at?: string | null
          refunded_minor?: number
          ship_address?: string | null
          ship_city?: string | null
          ship_county?: string | null
          ship_name?: string | null
          ship_notes?: string | null
          ship_phone?: string | null
          ship_postal_code?: string | null
          shipped_at?: string | null
          shipping_erased_at?: string | null
          shipping_minor?: number
          status?: Database["public"]["Enums"]["print_order_status"]
          stripe_payment_intent_id?: string | null
          stripe_session_id?: string | null
          tracking?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "print_orders_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "print_orders_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "organizer_events"
            referencedColumns: ["id"]
          },
        ]
      }
      rate_limit_counters: {
        Row: {
          bucket_key: string
          count: number
          window_end: string
          window_start: string
        }
        Insert: {
          bucket_key: string
          count?: number
          window_end: string
          window_start: string
        }
        Update: {
          bucket_key?: string
          count?: number
          window_end?: string
          window_start?: string
        }
        Relationships: []
      }
      retention_notices: {
        Row: {
          enqueued_at: string
          event_id: string
          failed_at: string | null
          purge_at: string
          sent_at: string | null
          threshold: Database["public"]["Enums"]["notice_threshold"]
        }
        Insert: {
          enqueued_at?: string
          event_id: string
          failed_at?: string | null
          purge_at: string
          sent_at?: string | null
          threshold: Database["public"]["Enums"]["notice_threshold"]
        }
        Update: {
          enqueued_at?: string
          event_id?: string
          failed_at?: string | null
          purge_at?: string
          sent_at?: string | null
          threshold?: Database["public"]["Enums"]["notice_threshold"]
        }
        Relationships: [
          {
            foreignKeyName: "retention_notices_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "retention_notices_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "organizer_events"
            referencedColumns: ["id"]
          },
        ]
      }
      retention_options: {
        Row: {
          active: boolean
          created_at: string
          id: string
          months: number
          surcharge_minor: number
          updated_at: string
        }
        Insert: {
          active?: boolean
          created_at?: string
          id?: string
          months: number
          surcharge_minor: number
          updated_at?: string
        }
        Update: {
          active?: boolean
          created_at?: string
          id?: string
          months?: number
          surcharge_minor?: number
          updated_at?: string
        }
        Relationships: []
      }
      self_service_settings: {
        Row: {
          id: boolean
          max_awaiting_events_per_organizer: number
          updated_at: string
        }
        Insert: {
          id?: boolean
          max_awaiting_events_per_organizer?: number
          updated_at?: string
        }
        Update: {
          id?: boolean
          max_awaiting_events_per_organizer?: number
          updated_at?: string
        }
        Relationships: []
      }
      stripe_webhook_events: {
        Row: {
          id: string
          outcome: string | null
          processed_at: string | null
          received_at: string
          type: string
        }
        Insert: {
          id: string
          outcome?: string | null
          processed_at?: string | null
          received_at?: string
          type: string
        }
        Update: {
          id?: string
          outcome?: string | null
          processed_at?: string | null
          received_at?: string
          type?: string
        }
        Relationships: []
      }
      terms_acceptances: {
        Row: {
          accepted_at: string
          document_kind: Database["public"]["Enums"]["legal_document_kind"]
          email: string | null
          event_id: string | null
          id: number
          user_id: string | null
          version: string
        }
        Insert: {
          accepted_at?: string
          document_kind: Database["public"]["Enums"]["legal_document_kind"]
          email?: string | null
          event_id?: string | null
          id?: never
          user_id?: string | null
          version: string
        }
        Update: {
          accepted_at?: string
          document_kind?: Database["public"]["Enums"]["legal_document_kind"]
          email?: string | null
          event_id?: string | null
          id?: never
          user_id?: string | null
          version?: string
        }
        Relationships: [
          {
            foreignKeyName: "terms_acceptances_document_kind_version_fkey"
            columns: ["document_kind", "version"]
            isOneToOne: false
            referencedRelation: "legal_documents"
            referencedColumns: ["kind", "version"]
          },
          {
            foreignKeyName: "terms_acceptances_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "terms_acceptances_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "organizer_events"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      organizer_events: {
        Row: {
          activated_at: string | null
          created_at: string | null
          event_date: string | null
          expired_at: string | null
          final_price_minor: number | null
          id: string | null
          name: string | null
          origin: Database["public"]["Enums"]["event_origin"] | null
          pending_purge_at: string | null
          purge_at: string | null
          retention_months: number | null
          status: Database["public"]["Enums"]["event_status"] | null
          upload_ends_at: string | null
          upload_starts_at: string | null
        }
        Insert: {
          activated_at?: string | null
          created_at?: string | null
          event_date?: string | null
          expired_at?: string | null
          final_price_minor?: number | null
          id?: string | null
          name?: string | null
          origin?: Database["public"]["Enums"]["event_origin"] | null
          pending_purge_at?: string | null
          purge_at?: string | null
          retention_months?: number | null
          status?: Database["public"]["Enums"]["event_status"] | null
          upload_ends_at?: string | null
          upload_starts_at?: string | null
        }
        Update: {
          activated_at?: string | null
          created_at?: string | null
          event_date?: string | null
          expired_at?: string | null
          final_price_minor?: number | null
          id?: string | null
          name?: string | null
          origin?: Database["public"]["Enums"]["event_origin"] | null
          pending_purge_at?: string | null
          purge_at?: string | null
          retention_months?: number | null
          status?: Database["public"]["Enums"]["event_status"] | null
          upload_ends_at?: string | null
          upload_starts_at?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      accept_legal_documents: {
        Args: { p_privacy_version: string; p_terms_version: string }
        Returns: undefined
      }
      activate_event: {
        Args: {
          p_event_id: string
          p_external_ref?: string
          p_payment_id?: string
          p_reason?: string
          p_source: Database["public"]["Enums"]["status_change_source"]
        }
        Returns: {
          already_active: boolean
        }[]
      }
      activation_quote: {
        Args: { p_event_id: string }
        Returns: {
          amount_minor: number
          included: boolean
          months: number
          option_id: string
          purge_at: string
          surcharge_minor: number
          upload_last_day: string
        }[]
      }
      activation_reminders_preview: {
        Args: { p_token: string }
        Returns: {
          event_name: string
          stopped: boolean
        }[]
      }
      admin_discount_codes: {
        Args: never
        Returns: {
          code: string
          created_at: string
          disabled_at: string
          discount_type: Database["public"]["Enums"]["discount_type"]
          discount_value: number
          expires_at: string
          id: string
          kind: Database["public"]["Enums"]["discount_kind"]
          max_uses: number
          note: string
          redemptions: Json
          status: string
          uses: number
        }[]
      }
      admin_event_stats: {
        Args: { p_event_id?: string }
        Returns: {
          event_id: string
          file_count: number
          total_bytes: number
        }[]
      }
      admin_event_token: { Args: { p_event_id: string }; Returns: string }
      admin_invite_organizer: {
        Args: { p_event_id: string; p_notify?: boolean }
        Returns: undefined
      }
      admin_ship_print_order: {
        Args: { p_order_id: string; p_tracking: string }
        Returns: undefined
      }
      admin_update_pending_event: {
        Args: { p_event_date: string; p_event_id: string; p_name: string }
        Returns: undefined
      }
      allow_event_write: { Args: never; Returns: undefined }
      anonymize_expired_events: { Args: { p_now?: string }; Returns: number }
      apply_paid_extension: { Args: { p_payment_id: string }; Returns: string }
      assert_current_legal_versions: {
        Args: { p_privacy_version: string; p_terms_version: string }
        Returns: undefined
      }
      assert_event_input: {
        Args: { p_event_date: string; p_name: string }
        Returns: undefined
      }
      assert_reason: { Args: { p_reason: string }; Returns: undefined }
      attach_checkout_session: {
        Args: {
          p_checkout_url: string
          p_payment_id: string
          p_session_id: string
        }
        Returns: undefined
      }
      attach_print_checkout: {
        Args: {
          p_checkout_url: string
          p_order_id: string
          p_session_id: string
        }
        Returns: undefined
      }
      auth_mail_allowed: {
        Args: { p_email: string; p_ip_hash: string; p_ip_limit: number }
        Returns: boolean
      }
      auth_request_email: { Args: { p_request_id: string }; Returns: string }
      auth_request_preview: {
        Args: { p_request_id: string }
        Returns: {
          event_name: string
          purpose: Database["public"]["Enums"]["auth_request_purpose"]
        }[]
      }
      check_discount_code: {
        Args: {
          p_code: Database["public"]["Tables"]["discount_codes"]["Row"]
          p_email: string
          p_ignore_payment?: string
        }
        Returns: undefined
      }
      check_rate_limit: {
        Args: { p_key: string; p_limit: number; p_window: string }
        Returns: boolean
      }
      complete_auth_request: {
        Args: { p_request_id: string }
        Returns: {
          event_id: string
          outcome: string
          purpose: Database["public"]["Enums"]["auth_request_purpose"]
        }[]
      }
      complete_event_expiry: {
        Args: { p_event_id: string }
        Returns: undefined
      }
      complete_payment: {
        Args: {
          p_billing: Json
          p_payment_intent_id: string
          p_session_id: string
        }
        Returns: {
          event_id: string
          outcome: string
        }[]
      }
      complete_print_order: {
        Args: {
          p_billing: Json
          p_payment_intent_id: string
          p_session_id: string
        }
        Returns: {
          event_id: string
          outcome: string
        }[]
      }
      create_event_as_organizer: {
        Args: {
          p_event_date: string
          p_name: string
          p_privacy_version?: string
          p_terms_version?: string
        }
        Returns: string
      }
      current_legal_versions: {
        Args: never
        Returns: {
          effective_at: string
          kind: Database["public"]["Enums"]["legal_document_kind"]
          version: string
        }[]
      }
      delete_discount_code: { Args: { p_id: string }; Returns: undefined }
      delete_media: {
        Args: { p_event_id: string; p_media_ids: string[] }
        Returns: {
          media_id: string
          paths: string[]
        }[]
      }
      disable_discount_code: { Args: { p_id: string }; Returns: undefined }
      discount_amount: {
        Args: {
          p_code: Database["public"]["Tables"]["discount_codes"]["Row"]
          p_full: number
        }
        Returns: number
      }
      discount_code_uses: {
        Args: { p_code_id: string; p_ignore_payment?: string }
        Returns: number
      }
      discount_quote: {
        Args: {
          p_code: string
          p_email: string
          p_event_id: string
          p_ip_hash: string
          p_ip_limit: number
        }
        Returns: {
          amount_minor: number
          code: string
          discount_minor: number
          error: string
          full_amount_minor: number
          included: boolean
          months: number
          option_id: string
          purge_at: string
          upload_last_day: string
        }[]
      }
      enqueue_activation_notices: { Args: { p_now?: string }; Returns: number }
      enqueue_activation_reminders: {
        Args: { p_now?: string }
        Returns: number
      }
      enqueue_retention_notices: { Args: { p_now?: string }; Returns: number }
      erase_print_shipping: { Args: { p_now?: string }; Returns: number }
      event_organizer_email: { Args: { p_event_id: string }; Returns: string }
      event_slug: { Args: { p_name: string }; Returns: string }
      expire_archives: { Args: never; Returns: number }
      expire_due_events: { Args: { p_now?: string }; Returns: number }
      expire_payment: { Args: { p_session_id: string }; Returns: undefined }
      expire_payment_by_id: {
        Args: { p_payment_id: string }
        Returns: undefined
      }
      expire_print_order: { Args: { p_session_id: string }; Returns: undefined }
      expire_print_order_by_id: {
        Args: { p_order_id: string }
        Returns: undefined
      }
      expire_stale_payments: { Args: never; Returns: number }
      expire_stale_print_orders: { Args: never; Returns: undefined }
      extend_retention: {
        Args: {
          p_event_id: string
          p_expected_final_price_minor: number
          p_option_id: string
        }
        Returns: {
          final_price_minor: number
          purge_at: string
        }[]
      }
      fail_payment: { Args: { p_session_id: string }; Returns: undefined }
      fail_print_order: { Args: { p_session_id: string }; Returns: undefined }
      finalize_media_deletion: {
        Args: { p_media_ids: string[] }
        Returns: number
      }
      finish_webhook_event: {
        Args: { p_id: string; p_outcome: string }
        Returns: undefined
      }
      format_discount_code: { Args: { p_code: string }; Returns: string }
      generate_discount_codes: {
        Args: {
          p_count: number
          p_discount_type: Database["public"]["Enums"]["discount_type"]
          p_discount_value: number
          p_expires_at: string
          p_kind: Database["public"]["Enums"]["discount_kind"]
          p_max_uses: number
          p_note: string
        }
        Returns: {
          code: string
          id: string
        }[]
      }
      guest_open_event: {
        Args: { p_token: string }
        Returns: {
          activated_at: string | null
          anonymized_at: string | null
          base_price_minor: number | null
          created_at: string
          deletion_keeps_billing: boolean
          event_date: string
          expired_at: string | null
          final_price_minor: number | null
          id: string
          max_files_per_guest: number
          max_photo_bytes: number
          max_video_bytes: number
          name: string | null
          organizer_email: string | null
          origin: Database["public"]["Enums"]["event_origin"]
          package_id: string | null
          pending_purge_at: string | null
          public_token: string
          purge_at: string | null
          retention_months: number
          retention_option_id: string | null
          retention_surcharge_minor: number
          status: Database["public"]["Enums"]["event_status"]
          updated_at: string
          upload_ends_at: string | null
          upload_starts_at: string | null
        }
        SetofOptions: {
          from: "*"
          to: "events"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      guest_rate_limit: {
        Args: { p_key: string; p_limit: number }
        Returns: undefined
      }
      guest_remaining: { Args: { p_session_id: string }; Returns: number }
      guest_uploads: {
        Args: { p_session_id: string }
        Returns: {
          media_id: string
          name: string
          remaining: number
          status: Database["public"]["Enums"]["media_status"]
        }[]
      }
      is_admin: { Args: never; Returns: boolean }
      is_platform_admin_user: { Args: never; Returns: boolean }
      new_auth_request: {
        Args: {
          p_email: string
          p_event_id: string
          p_purpose: Database["public"]["Enums"]["auth_request_purpose"]
        }
        Returns: string
      }
      new_event_token: { Args: { p_name: string }; Returns: string }
      normalize_discount_code: { Args: { p_code: string }; Returns: string }
      organizer_card_design: {
        Args: { p_event_id: string }
        Returns: {
          background: string
          design: Json
          updated_at: string
        }[]
      }
      organizer_event_token: { Args: { p_event_id: string }; Returns: string }
      organizer_must_accept_terms: { Args: never; Returns: boolean }
      organizer_needs_terms: { Args: never; Returns: boolean }
      organizer_owns_active_event: {
        Args: { p_object_name: string }
        Returns: boolean
      }
      organizer_payment_state: {
        Args: { p_event_id: string }
        Returns: {
          paid_at: string
          purpose: Database["public"]["Enums"]["payment_purpose"]
          status: Database["public"]["Enums"]["payment_status"]
          updated_at: string
        }[]
      }
      organizer_print_order: {
        Args: { p_event_id: string }
        Returns: {
          amount_minor: number
          background: string
          card_format: string
          created_at: string
          paid_at: string
          quantity: number
          shipped_at: string
          status: Database["public"]["Enums"]["print_order_status"]
          tracking: string
        }[]
      }
      organizer_status_history: {
        Args: { p_event_id: string }
        Returns: {
          created_at: string
          from_status: Database["public"]["Enums"]["event_status"]
          source: Database["public"]["Enums"]["status_change_source"]
          to_status: Database["public"]["Enums"]["event_status"]
        }[]
      }
      organizer_update_event: {
        Args: { p_event_date: string; p_event_id: string; p_name: string }
        Returns: undefined
      }
      orphan_organizer_user_id: { Args: { p_email: string }; Returns: string }
      prepare_payment: {
        Args: {
          p_discount_code?: string
          p_event_id: string
          p_expected_amount_minor: number
          p_option_id: string
          p_purpose: Database["public"]["Enums"]["payment_purpose"]
        }
        Returns: {
          amount_minor: number
          expires_at: string
          payment_id: string
          replaced_session_id: string
          reuse_url: string
        }[]
      }
      prepare_print_order: {
        Args: {
          p_background: string
          p_design: Json
          p_event_id: string
          p_expected_amount_minor: number
          p_format: string
          p_personalized_ack: boolean
          p_quantity: number
          p_shipping: Json
        }
        Returns: {
          amount_minor: number
          expires_at: string
          order_id: string
          replaced_session_id: string
        }[]
      }
      print_design_valid: { Args: { p: Json }; Returns: boolean }
      print_included_cards: {
        Args: { p_retention_months: number }
        Returns: number
      }
      print_order_amount: {
        Args: { p_cream: boolean; p_included: number; p_quantity: number }
        Returns: number
      }
      public_pricing: {
        Args: never
        Returns: {
          amount_minor: number
          included: boolean
          max_files_per_guest: number
          max_photo_bytes: number
          max_video_bytes: number
          months: number
        }[]
      }
      purge_auth_requests: { Args: { p_now?: string }; Returns: number }
      purge_payment_noise: { Args: never; Returns: undefined }
      purge_stale_auth_users: { Args: { p_now?: string }; Returns: number }
      purge_unactivated_events: { Args: { p_now?: string }; Returns: number }
      purge_unconfirmed_events: { Args: { p_now?: string }; Returns: number }
      raise_app_error: {
        Args: { p_code: string; p_detail?: Json }
        Returns: undefined
      }
      rate_limit_retry_after: { Args: { p_window: string }; Returns: number }
      reactivate_event: {
        Args: { p_event_id: string; p_reason: string }
        Returns: undefined
      }
      reconcile_deletions: { Args: never; Returns: number }
      record_webhook_event: {
        Args: { p_id: string; p_type: string }
        Returns: boolean
      }
      refund_activation_effect: {
        Args: { pay: Database["public"]["Tables"]["payments"]["Row"] }
        Returns: string
      }
      refund_extension_effect: {
        Args: { pay: Database["public"]["Tables"]["payments"]["Row"] }
        Returns: string
      }
      register_dispute: {
        Args: { p_payment_intent_id: string }
        Returns: {
          event_id: string
          outcome: string
        }[]
      }
      register_failed_code: {
        Args: { p_request_id: string }
        Returns: Database["public"]["Enums"]["auth_request_status"]
      }
      register_print_dispute: {
        Args: { p_payment_intent_id: string }
        Returns: string
      }
      register_print_refund: {
        Args: {
          p_payment_intent_id: string
          p_refunded_at: string
          p_refunded_minor: number
        }
        Returns: string
      }
      register_refund: {
        Args: {
          p_payment_intent_id: string
          p_refunded_at: string
          p_refunded_minor: number
        }
        Returns: {
          event_id: string
          outcome: string
        }[]
      }
      request_activation: { Args: { p_event_id: string }; Returns: string }
      request_archive: { Args: { p_event_id: string }; Returns: string }
      request_event_deletion: {
        Args: { p_confirm_name: string; p_event_id: string }
        Returns: undefined
      }
      request_login: {
        Args: { p_email: string; p_ip_hash?: string; p_ip_limit?: number }
        Returns: string
      }
      request_self_service_event: {
        Args: {
          p_email: string
          p_event_date: string
          p_ip_hash?: string
          p_ip_limit?: number
          p_name: string
          p_privacy_version: string
          p_terms_version: string
        }
        Returns: string
      }
      resend_auth_request: {
        Args: { p_ip_hash?: string; p_ip_limit?: number; p_request_id: string }
        Returns: string
      }
      reserve_upload: {
        Args: {
          p_bytes: number
          p_filename: string
          p_mime: string
          p_replace_media_id?: string
          p_session_id: string
          p_token: string
        }
        Returns: {
          media_id: string
          path: string
          remaining: number
        }[]
      }
      resolve_event_for_guest: {
        Args: { p_token: string }
        Returns: {
          event_id: string
          name: string
          state: string
          upload_starts_at: string
        }[]
      }
      retention_quote: {
        Args: { p_event_id: string }
        Returns: {
          final_price_minor: number
          months: number
          option_id: string
          purge_at: string
          selectable: boolean
          surcharge_minor: number
        }[]
      }
      save_event_card_design: {
        Args: { p_background: string; p_design: Json; p_event_id: string }
        Returns: undefined
      }
      start_guest_session: {
        Args: { p_display_name?: string; p_ip_hash: string; p_token: string }
        Returns: string
      }
      stop_activation_reminders: { Args: { p_token: string }; Returns: boolean }
      suspend_event: {
        Args: { p_event_id: string; p_reason: string }
        Returns: undefined
      }
      transition_event: {
        Args: {
          p_actor?: string
          p_event_id: string
          p_external_ref?: string
          p_note?: string
          p_reason?: string
          p_source: Database["public"]["Enums"]["status_change_source"]
          p_to: Database["public"]["Enums"]["event_status"]
        }
        Returns: undefined
      }
      update_guest_name: {
        Args: { p_display_name?: string; p_session_id: string; p_token: string }
        Returns: undefined
      }
      upload_last_day: {
        Args: { p_activated_on: string; p_event_date: string; p_months: number }
        Returns: string
      }
    }
    Enums: {
      activation_reminder_kind: "after_creation" | "before_event"
      archive_status: "pending" | "building" | "ready" | "failed" | "expired"
      auth_request_purpose: "create" | "login"
      auth_request_status: "pending" | "used" | "invalidated"
      discount_kind: "personal" | "campaign"
      discount_type: "fixed" | "percent"
      event_origin: "admin" | "self_service"
      event_status:
        | "unconfirmed"
        | "awaiting_activation"
        | "active"
        | "suspended"
        | "expiring"
        | "expired"
        | "deleting"
      legal_document_kind: "terms" | "privacy"
      media_kind: "photo" | "video"
      media_status:
        | "reserved"
        | "uploaded"
        | "processing"
        | "ready"
        | "failed"
        | "rejected"
        | "deleting"
      notice_threshold: "30d" | "7d" | "1d" | "activation_7d"
      payment_purpose: "activation" | "retention_extension"
      payment_status: "open" | "paid" | "failed" | "expired" | "refund_due"
      print_order_status:
        | "open"
        | "paid"
        | "shipped"
        | "failed"
        | "expired"
        | "refund_due"
      retention_actor: "admin" | "organizer" | "system" | "payment"
      status_change_source: "organizer" | "admin" | "system" | "payment"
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
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      activation_reminder_kind: ["after_creation", "before_event"],
      archive_status: ["pending", "building", "ready", "failed", "expired"],
      auth_request_purpose: ["create", "login"],
      auth_request_status: ["pending", "used", "invalidated"],
      discount_kind: ["personal", "campaign"],
      discount_type: ["fixed", "percent"],
      event_origin: ["admin", "self_service"],
      event_status: [
        "unconfirmed",
        "awaiting_activation",
        "active",
        "suspended",
        "expiring",
        "expired",
        "deleting",
      ],
      legal_document_kind: ["terms", "privacy"],
      media_kind: ["photo", "video"],
      media_status: [
        "reserved",
        "uploaded",
        "processing",
        "ready",
        "failed",
        "rejected",
        "deleting",
      ],
      notice_threshold: ["30d", "7d", "1d", "activation_7d"],
      payment_purpose: ["activation", "retention_extension"],
      payment_status: ["open", "paid", "failed", "expired", "refund_due"],
      print_order_status: [
        "open",
        "paid",
        "shipped",
        "failed",
        "expired",
        "refund_due",
      ],
      retention_actor: ["admin", "organizer", "system", "payment"],
      status_change_source: ["organizer", "admin", "system", "payment"],
    },
  },
} as const

