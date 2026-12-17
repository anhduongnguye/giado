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
          address: string;
          created_at: string;
          email: string | null;
          id: string;
          is_active: boolean;
          name: string;
          password: string;
          phone: string | null;
          username: string;
        };
        ComputedFields: never;
        Insert: {
          address?: string;
          created_at?: string;
          email?: string | null;
          id?: string;
          is_active?: boolean;
          name?: string;
          password: string;
          phone?: string | null;
          username: string;
        };
        Update: {
          address?: string;
          created_at?: string;
          email?: string | null;
          id?: string;
          is_active?: boolean;
          name?: string;
          password?: string;
          phone?: string | null;
          username?: string;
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
      banners: {
        Row: {
          description: string;
          image: string;
          is_active: boolean;
          position: number;
          pre_title: string;
          revision: string;
          title: string;
        };
        ComputedFields: never;
        Insert: {
          description?: string;
          image: string;
          is_active?: boolean;
          position: number;
          pre_title?: string;
          revision?: string;
          title: string;
        };
        Update: {
          description?: string;
          image?: string;
          is_active?: boolean;
          position?: number;
          pre_title?: string;
          revision?: string;
          title?: string;
        };
        Relationships: [];
      };
      order_items: {
        Row: {
          cost_price: number | null;
          id: string;
          line_total: number | null;
          options: NonNullable<Json>;
          order_id: string;
          product_id: string | null;
          product_name: string;
          product_slug: string;
          quantity: number;
          sku: string | null;
          stock_deducted: boolean;
          unit_price: number;
          variant_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          cost_price?: number | null;
          id?: string;
          line_total?: never;
          options?: NonNullable<Json>;
          order_id: string;
          product_id?: string | null;
          product_name: string;
          product_slug: string;
          quantity: number;
          sku?: string | null;
          stock_deducted?: boolean;
          unit_price: number;
          variant_id?: string | null;
        };
        Update: {
          cost_price?: number | null;
          id?: string;
          line_total?: never;
          options?: NonNullable<Json>;
          order_id?: string;
          product_id?: string | null;
          product_name?: string;
          product_slug?: string;
          quantity?: number;
          sku?: string | null;
          stock_deducted?: boolean;
          unit_price?: number;
          variant_id?: string | null;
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
      orders: {
        Row: {
          address: string;
          code: string;
          created_at: string;
          full_name: string;
          id: string;
          note: string;
          phone: string;
          status: string;
          total: number;
        };
        ComputedFields: never;
        Insert: {
          address: string;
          code?: string;
          created_at?: string;
          full_name: string;
          id: string;
          note?: string;
          phone: string;
          status?: string;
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
          status?: string;
          total?: number;
        };
        Relationships: [];
      };
      posts: {
        Row: {
          category: string;
          content: NonNullable<Json>;
          created_at: string;
          id: string;
          is_active: boolean;
          slug: string;
          thumbnail: string | null;
          title: string;
        };
        ComputedFields: never;
        Insert: {
          category: string;
          content: NonNullable<Json>;
          created_at?: string;
          id?: string;
          is_active?: boolean;
          slug: string;
          thumbnail?: string | null;
          title: string;
        };
        Update: {
          category?: string;
          content?: NonNullable<Json>;
          created_at?: string;
          id?: string;
          is_active?: boolean;
          slug?: string;
          thumbnail?: string | null;
          title?: string;
        };
        Relationships: [];
      };
      product_categories: {
        Row: {
          created_at: string;
          description: string;
          is_active: boolean;
          name: string;
          priority: number;
          slug: string;
          thumbnail: string | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          description?: string;
          is_active?: boolean;
          name: string;
          priority?: number;
          slug: string;
          thumbnail?: string | null;
        };
        Update: {
          created_at?: string;
          description?: string;
          is_active?: boolean;
          name?: string;
          priority?: number;
          slug?: string;
          thumbnail?: string | null;
        };
        Relationships: [];
      };
      product_images: {
        Row: {
          alt: string;
          id: string;
          image: string;
          priority: number;
          product_id: string;
          variant_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          alt?: string;
          id?: string;
          image: string;
          priority: number;
          product_id: string;
          variant_id?: string | null;
        };
        Update: {
          alt?: string;
          id?: string;
          image?: string;
          priority?: number;
          product_id?: string;
          variant_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "product_images_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "product_images_product_id_variant_id_fkey";
            columns: ["product_id", "variant_id"];
            isOneToOne: false;
            referencedRelation: "product_variants";
            referencedColumns: ["product_id", "id"];
          },
        ];
      };
      product_options: {
        Row: {
          id: string;
          name: string;
          priority: number;
          product_id: string;
          values: NonNullable<Json>;
        };
        ComputedFields: never;
        Insert: {
          id?: string;
          name: string;
          priority: number;
          product_id: string;
          values: NonNullable<Json>;
        };
        Update: {
          id?: string;
          name?: string;
          priority?: number;
          product_id?: string;
          values?: NonNullable<Json>;
        };
        Relationships: [
          {
            foreignKeyName: "product_options_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      product_variants: {
        Row: {
          compare_at_price: number | null;
          cost_price: number | null;
          created_at: string;
          id: string;
          image: string | null;
          is_active: boolean;
          options: NonNullable<Json>;
          price: number;
          product_id: string;
          sku: string;
          stock: number | null;
          weight: number | null;
        };
        ComputedFields: never;
        Insert: {
          compare_at_price?: number | null;
          cost_price?: number | null;
          created_at?: string;
          id?: string;
          image?: string | null;
          is_active?: boolean;
          options?: NonNullable<Json>;
          price: number;
          product_id: string;
          sku: string;
          stock?: number | null;
          weight?: number | null;
        };
        Update: {
          compare_at_price?: number | null;
          cost_price?: number | null;
          created_at?: string;
          id?: string;
          image?: string | null;
          is_active?: boolean;
          options?: NonNullable<Json>;
          price?: number;
          product_id?: string;
          sku?: string;
          stock?: number | null;
          weight?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "product_variants_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      products: {
        Row: {
          brand: string;
          category: string;
          content: Json | null;
          created_at: string;
          description: string;
          features: string[];
          id: string;
          image: string | null;
          image_alt: string;
          is_active: boolean;
          is_featured: boolean;
          name: string;
          price: number | null;
          priority: number;
          slug: string;
          specifications: NonNullable<Json>;
          summary: string;
          thumbnail: string | null;
          updated_at: string;
          warranty: number;
        };
        ComputedFields: never;
        Insert: {
          brand?: string;
          category?: string;
          content?: Json | null;
          created_at?: string;
          description?: string;
          features?: string[];
          id?: string;
          image?: string | null;
          image_alt?: string;
          is_active?: boolean;
          is_featured?: boolean;
          name: string;
          price?: number | null;
          priority?: number;
          slug: string;
          specifications?: NonNullable<Json>;
          summary?: string;
          thumbnail?: never;
          updated_at?: string;
          warranty?: number;
        };
        Update: {
          brand?: string;
          category?: string;
          content?: Json | null;
          created_at?: string;
          description?: string;
          features?: string[];
          id?: string;
          image?: string | null;
          image_alt?: string;
          is_active?: boolean;
          is_featured?: boolean;
          name?: string;
          price?: number | null;
          priority?: number;
          slug?: string;
          specifications?: NonNullable<Json>;
          summary?: string;
          thumbnail?: never;
          updated_at?: string;
          warranty?: number;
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
      profiles: {
        Row: {
          address: string | null;
          created_at: string;
          email: string | null;
          facebook: string | null;
          id: number;
          instagram: string | null;
          phone: string | null;
          twitter: string | null;
          youtube: string | null;
          zalo: string | null;
        };
        ComputedFields: never;
        Insert: {
          address?: string | null;
          created_at?: string;
          email?: string | null;
          facebook?: string | null;
          id?: number;
          instagram?: string | null;
          phone?: string | null;
          twitter?: string | null;
          youtube?: string | null;
          zalo?: string | null;
        };
        Update: {
          address?: string | null;
          created_at?: string;
          email?: string | null;
          facebook?: string | null;
          id?: number;
          instagram?: string | null;
          phone?: string | null;
          twitter?: string | null;
          youtube?: string | null;
          zalo?: string | null;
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
      catalog_sales: { Args: Record<PropertyKey, never>; Returns: Json };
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
      save_product_catalog: { Args: { payload: Json }; Returns: string };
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
