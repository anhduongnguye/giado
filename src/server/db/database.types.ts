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
      accounts: {
        Row: {
          created_at: string;
          display_name: string;
          email: string | null;
          id: string;
          is_active: boolean;
          password: string;
          phone: string | null;
          username: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          display_name?: string;
          email?: string | null;
          id?: string;
          is_active?: boolean;
          password: string;
          phone?: string | null;
          username: string;
        };
        Update: {
          created_at?: string;
          display_name?: string;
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
          phone: string;
          product_id: string;
          product_name: string;
          product_slug: string;
          quantity: number;
          total: number | null;
          unit_price: number;
        };
        ComputedFields: never;
        Insert: {
          address: string;
          code?: string;
          created_at?: string;
          full_name: string;
          id: string;
          phone: string;
          product_id: string;
          product_name: string;
          product_slug: string;
          quantity: number;
          total?: never;
          unit_price: number;
        };
        Update: {
          address?: string;
          code?: string;
          created_at?: string;
          full_name?: string;
          id?: string;
          phone?: string;
          product_id?: string;
          product_name?: string;
          product_slug?: string;
          quantity?: number;
          total?: never;
          unit_price?: number;
        };
        Relationships: [
          {
            foreignKeyName: "orders_product_id_fkey";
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
          label: string;
          name: string;
          slug: string;
          sort_order: number;
        };
        Insert: {
          created_at?: string;
          description?: string;
          is_active?: boolean;
          label?: string;
          name: string;
          slug: string;
          sort_order?: number;
        };
        Update: {
          created_at?: string;
          description?: string;
          is_active?: boolean;
          label?: string;
          name?: string;
          slug?: string;
          sort_order?: number;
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
          delivery_address: string;
          recipient_name: string;
          recipient_phone: string;
          request_id: string;
          requested_quantity: number;
          requested_slug: string;
        };
        Returns: {
          code: string;
          product_name: string;
          quantity: number;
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
