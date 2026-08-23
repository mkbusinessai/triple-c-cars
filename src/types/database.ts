/**
 * Database types for the Triple C Car Sales Supabase project.
 *
 * Hand-written to match the schema described in CLAUDE.md so the Supabase
 * clients are typed before any migration has run. Once the migrations exist,
 * regenerate this file instead of editing it by hand:
 *
 *   npx supabase gen types typescript --project-id <ref> > src/types/database.ts
 */

export type VehicleStatus = "available" | "reserved" | "sold";

export type FuelType =
  | "petrol"
  | "diesel"
  | "hybrid"
  | "plug_in_hybrid"
  | "electric";

export type Gearbox = "manual" | "automatic";

export type BodyType =
  | "hatchback"
  | "saloon"
  | "estate"
  | "suv"
  | "coupe"
  | "convertible"
  | "mpv"
  | "van"
  | "pickup";

export type BookingStatus = "pending" | "confirmed" | "cancelled" | "completed";

/** A single turn in an AI concierge conversation, stored as jsonb. */
export type ConversationMessage = {
  role: "user" | "assistant";
  content: string;
  created_at: string;
};

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      vehicles: {
        Row: {
          id: string;
          make: string;
          model: string;
          year: number;
          /** Asking price in pence, to avoid float rounding on money. */
          price: number;
          mileage: number;
          fuel_type: FuelType;
          gearbox: Gearbox;
          body_type: BodyType;
          description: string | null;
          status: VehicleStatus;
          /** Shown in the homepage carousel — staff-curated, not "in stock". */
          featured: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          make: string;
          model: string;
          year: number;
          price: number;
          mileage: number;
          fuel_type: FuelType;
          gearbox: Gearbox;
          body_type: BodyType;
          description?: string | null;
          status?: VehicleStatus;
          featured?: boolean;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["vehicles"]["Insert"]>;
        Relationships: [];
      };

      vehicle_images: {
        Row: {
          id: string;
          vehicle_id: string;
          url: string;
          sort_order: number;
        };
        Insert: {
          id?: string;
          vehicle_id: string;
          url: string;
          sort_order?: number;
        };
        Update: Partial<
          Database["public"]["Tables"]["vehicle_images"]["Insert"]
        >;
        Relationships: [
          {
            foreignKeyName: "vehicle_images_vehicle_id_fkey";
            columns: ["vehicle_id"];
            referencedRelation: "vehicles";
            referencedColumns: ["id"];
          },
        ];
      };

      business_hours: {
        Row: {
          id: string;
          /** 0 = Sunday … 6 = Saturday, matching JS `Date#getDay()`. */
          day_of_week: number;
          /** `HH:MM:SS` local time, null when closed. */
          open_time: string | null;
          close_time: string | null;
          is_closed: boolean;
        };
        Insert: {
          id?: string;
          day_of_week: number;
          open_time?: string | null;
          close_time?: string | null;
          is_closed?: boolean;
        };
        Update: Partial<
          Database["public"]["Tables"]["business_hours"]["Insert"]
        >;
        Relationships: [];
      };

      viewing_bookings: {
        Row: {
          id: string;
          vehicle_id: string | null;
          name: string;
          email: string;
          phone: string | null;
          /** Slot start, stored as timestamptz. */
          start_time: string;
          status: BookingStatus;
          created_at: string;
        };
        Insert: {
          id?: string;
          vehicle_id?: string | null;
          name: string;
          email: string;
          phone?: string | null;
          start_time: string;
          status?: BookingStatus;
          created_at?: string;
        };
        Update: Partial<
          Database["public"]["Tables"]["viewing_bookings"]["Insert"]
        >;
        Relationships: [
          {
            foreignKeyName: "viewing_bookings_vehicle_id_fkey";
            columns: ["vehicle_id"];
            referencedRelation: "vehicles";
            referencedColumns: ["id"];
          },
        ];
      };

      enquiries: {
        Row: {
          id: string;
          vehicle_id: string | null;
          name: string;
          email: string;
          phone: string | null;
          message: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          vehicle_id?: string | null;
          name: string;
          email: string;
          phone?: string | null;
          message: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["enquiries"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "enquiries_vehicle_id_fkey";
            columns: ["vehicle_id"];
            referencedRelation: "vehicles";
            referencedColumns: ["id"];
          },
        ];
      };

      conversations: {
        Row: {
          id: string;
          session_id: string;
          messages: ConversationMessage[];
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          session_id: string;
          messages?: ConversationMessage[];
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["conversations"]["Insert"]>;
        Relationships: [];
      };

      admin_users: {
        Row: {
          /** Matches `auth.users.id`. */
          id: string;
          email: string;
          full_name: string | null;
          /** Powers the "who's in today" indicator. */
          is_on_site: boolean;
          created_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name?: string | null;
          is_on_site?: boolean;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["admin_users"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "admin_users_id_fkey";
            columns: ["id"];
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };

      site_settings: {
        Row: {
          id: boolean;
          instagram_url: string | null;
          facebook_url: string | null;
          updated_at: string;
        };
        Insert: {
          id?: boolean;
          instagram_url?: string | null;
          facebook_url?: string | null;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["site_settings"]["Insert"]>;
        Relationships: [];
      };

      reviews: {
        Row: {
          id: string;
          author_name: string;
          rating: number | null;
          body: string;
          is_published: boolean;
          sort_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          author_name: string;
          rating?: number | null;
          body: string;
          is_published?: boolean;
          sort_order?: number;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["reviews"]["Insert"]>;
        Relationships: [];
      };
    };
    Views: Record<never, never>;
    Functions: {
      is_admin: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
      is_within_business_hours: {
        Args: { check_time: string };
        Returns: boolean;
      };
    };
    Enums: {
      vehicle_status: VehicleStatus;
      vehicle_fuel_type: FuelType;
      vehicle_gearbox: Gearbox;
      vehicle_body_type: BodyType;
      booking_status: BookingStatus;
    };
    CompositeTypes: Record<never, never>;
  };
};

type PublicTables = Database["public"]["Tables"];

export type Tables<T extends keyof PublicTables> = PublicTables[T]["Row"];
export type TablesInsert<T extends keyof PublicTables> = PublicTables[T]["Insert"];
export type TablesUpdate<T extends keyof PublicTables> = PublicTables[T]["Update"];

export type Vehicle = Tables<"vehicles">;
export type VehicleImage = Tables<"vehicle_images">;
export type BusinessHours = Tables<"business_hours">;
export type ViewingBooking = Tables<"viewing_bookings">;
export type Enquiry = Tables<"enquiries">;
export type Conversation = Tables<"conversations">;
export type AdminUser = Tables<"admin_users">;
export type SiteSettings = Tables<"site_settings">;
export type Review = Tables<"reviews">;

/** A listing with its gallery, the shape most listing UI needs. */
export type VehicleWithImages = Vehicle & { vehicle_images: VehicleImage[] };
