/**
 * Hand-written types mirroring supabase/migrations/0001_init.sql.
 * (Once the Supabase CLI is wired up you can regenerate these with
 *  `supabase gen types typescript`.)
 *
 * NOTE: these MUST be `type` aliases, not `interface`s. postgrest-js constrains
 * each table's Row/Insert/Update to `Record<string, unknown>`, and TypeScript
 * only grants an implicit string index signature to object *type literals* —
 * interfaces don't get one, which makes the whole schema collapse to `never`.
 */

export type Platform = "steam" | "epic" | "xbox" | "psn" | "gog";

export type ProfileRow = {
  id: string;
  username: string | null;
  display_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  created_at: string;
  updated_at: string;
};

export type PlatformAccountRow = {
  id: string;
  user_id: string;
  platform: Platform;
  platform_user_id: string;
  platform_username: string | null;
  avatar_url: string | null;
  linked_at: string;
  last_synced_at: string | null;
  sync_status: string;
};

export type GameRow = {
  app_id: number;
  name: string;
  header_image: string | null;
  capsule_image: string | null;
  genres: string[] | null;
  developer: string | null;
  publisher: string | null;
  metadata: Record<string, unknown>;
  updated_at: string;
};

export type UserGameRow = {
  user_id: string;
  game_app_id: number;
  playtime_minutes: number;
  playtime_2weeks: number;
  last_played_at: string | null;
  acquired_at: string | null;
  has_stats: boolean;
  achievements_synced_at: string | null;
  achievements_total: number;
  achievements_unlocked: number;
  updated_at: string;
};

export type AchievementRow = {
  game_app_id: number;
  api_name: string;
  display_name: string | null;
  description: string | null;
  icon: string | null;
  icon_gray: string | null;
  hidden: boolean;
  global_percent: number | null;
};

export type UserAchievementRow = {
  user_id: string;
  game_app_id: number;
  achievement_api_name: string;
  unlocked: boolean;
  unlocked_at: string | null;
};

type Table<Row, Insert = Partial<Row>, Update = Partial<Row>> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: [];
};

export type Database = {
  public: {
    Tables: {
      profiles: Table<ProfileRow>;
      platform_accounts: Table<PlatformAccountRow>;
      games: Table<GameRow>;
      user_games: Table<UserGameRow>;
      achievements: Table<AchievementRow>;
      user_achievements: Table<UserAchievementRow>;
    };
    Views: { [_ in never]: never };
    Functions: { [_ in never]: never };
    Enums: { platform: Platform };
    CompositeTypes: { [_ in never]: never };
  };
};
