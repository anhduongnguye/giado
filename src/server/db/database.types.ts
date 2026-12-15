import type { ProductCategorySlug } from "@/features/products/product-categories";

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1";
  };
  public: {
    Tables: {
      consultation_requests: {
        Row: { phone: string; requested_at: string };
        ComputedFields: never;
        Insert: { phone: string; requested_at?: string };
        Update: { phone?: string; requested_at?: string };
        Relationships: [];
      };
      accounts: {
        Row: {
          address: string;
          created_at: string;
          name: string;
          email: string | null;
          id: string;
          is_active: boolean;
          password: string;
          phone: string | null;
          username: string;
        };
        ComputedFields: never;
        Insert: {
          address?: string;
          created_at?: string;
          name?: string;
          email?: string | null;
          id?: string;
          is_active?: boolean;
          password: string;
          phone?: string | null;
          username: string;
        };
        Update: {
          address?: string;
          created_at?: string;
          name?: string;
          email?: string | null;
          id?: string;
          is_active?: boolean;
          password?: string;
          phone?: string | null;
          username?: string;
        };
        Relationships: [];
      };
      posts: {
        Row: {
          category: string;
          content: Json;
          cover_image: string;
          cover_image_alt: string;
          created_at: string;
          excerpt: string;
          id: string;
          is_published: boolean;
          published_at: string;
          slug: string;
          title: string;
        };
        Insert: {
          category: string;
          content: Json;
          cover_image: string;
          cover_image_alt: string;
          created_at?: string;
          excerpt: string;
          id?: string;
          is_published?: boolean;
          published_at?: string;
          slug: string;
          title: string;
        };
        Update: {
          category?: string;
          content?: Json;
          cover_image?: string;
          cover_image_alt?: string;
          created_at?: string;
          excerpt?: string;
          id?: string;
          is_published?: boolean;
          published_at?: string;
          slug?: string;
          title?: string;
        };
        Relationships: [];
      };
      admin_sessions: {
        Row: {
          account_id: string;
          created_at: string;
          expires_at: string;
          token_hash: string;
        };
        ComputedFields: never;
        Insert: {
          account_id: string;
          created_at?: string;
          expires_at: string;
          token_hash: string;
        };
        Update: {
          account_id?: string;
          created_at?: string;
          expires_at?: string;
          token_hash?: string;
        };
        Relationships: [
          {
            foreignKeyName: "admin_sessions_account_id_fkey";
            columns: ["account_id"];
            isOneToOne: false;
            referencedRelation: "accounts";
            referencedColumns: ["id"];
          },
        ];
      };
      orders: {
        Row: {
          address: string;
          code: string;
          created_at: string;
          full_name: string;
          id: string;
          note: string;
          phone: string;
          status: "pending" | "confirmed" | "shipping" | "completed" | "cancelled";
          total: number;
        };
        ComputedFields: never;
        Insert: {
          address: string;
          code?: string;
          created_at?: string;
          full_name: string;
          id?: string;
          note?: string;
          phone: string;
          status?: "pending" | "confirmed" | "shipping" | "completed" | "cancelled";
          total: number;
        };
        Update: {
          address?: string;
          code?: string;
          created_at?: string;
          full_name?: string;
          id?: string;
          note?: string;
          phone?: string;
          status?: "pending" | "confirmed" | "shipping" | "completed" | "cancelled";
          total?: number;
        };
        Relationships: [];
      };
      order_items: {
        Row: {
          id: string;
          line_total: number;
          order_id: string;
          product_id: string | null;
          product_name: string;
          product_slug: string;
          quantity: number;
          unit_price: number;
        };
        ComputedFields: never;
        Insert: {
          id?: string;
          line_total?: never;
          order_id: string;
          product_id?: string | null;
          product_name: string;
          product_slug: string;
          quantity: number;
          unit_price: number;
        };
        Update: {
          id?: string;
          line_total?: never;
          order_id?: string;
          product_id?: string | null;
          product_name?: string;
          product_slug?: string;
          quantity?: number;
          unit_price?: number;
        };
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "order_items_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      products: {
        Row: {
          category: ProductCategorySlug;
          created_at: string;
          description: string;
          features: string[];
          id: string;
          image: string | null;
          image_alt: string;
          is_active: boolean;
          name: string;
          price: number | null;
          slug: string;
          summary: string;
        };
        ComputedFields: never;
        Insert: {
          category?: ProductCategorySlug;
          created_at?: string;
          description?: string;
          features?: string[];
          id?: string;
          image?: string | null;
          image_alt?: string;
          is_active?: boolean;
          name: string;
          price?: number | null;
          slug: string;
          summary?: string;
        };
        Update: {
          category?: ProductCategorySlug;
          created_at?: string;
          description?: string;
          features?: string[];
          id?: string;
          image?: string | null;
          image_alt?: string;
          is_active?: boolean;
          name?: string;
          price?: number | null;
          slug?: string;
          summary?: string;
        };
        Relationships: [
          {
            foreignKeyName: "products_category_fkey";
            columns: ["category"];
            isOneToOne: false;
            referencedRelation: "product_categories";
            referencedColumns: ["slug"];
          },
        ];
      };
      product_categories: {
        Row: {
          created_at: string;
          description: string;
          is_active: boolean;
          name: string;
          priority: number;
          slug: string;
        };
        Insert: {
          created_at?: string;
          description?: string;
          is_active?: boolean;
          name: string;
          priority?: number;
          slug: string;
        };
        Update: {
          created_at?: string;
          description?: string;
          is_active?: boolean;
          name?: string;
          priority?: number;
          slug?: string;
        };
        Relationships: [];
      };
      store_profiles: {
        Row: {
          description: string;
          name: string;
          slug: string;
        };
        ComputedFields: never;
        Insert: {
          description: string;
          name: string;
          slug: string;
        };
        Update: {
          description?: string;
          name?: string;
          slug?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      place_order: {
        Args: {
          customer_note: string;
          delivery_address: string;
          recipient_name: string;
          recipient_phone: string;
          request_id: string;
          requested_items: Json;
        };
        Returns: {
          code: string;
          items: Json;
          status: string;
          total: number;
        }[];
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<
  keyof Database,
  "public"
>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {},
  },
} as const;
