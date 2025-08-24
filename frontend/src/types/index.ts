// Base types
export interface BaseEntity {
  id: string;
  created_at: string;
  updated_at: string;
}

// League types
export interface League extends BaseEntity {
  name: string;
  country: string;
  level: number;
  logo_url?: string;
  is_active: boolean;
  clubs?: Club[];
}

// Club types
export interface Club extends BaseEntity {
  name: string;
  short_name: string;
  league_id: string;
  city: string;
  country: string;
  founded_year?: number;
  stadium_name?: string;
  stadium_capacity?: number;
  logo_url?: string;
  website_url?: string;
  is_active: boolean;
  league?: League;
  players?: Player[];
}

// Player types
export interface Player extends BaseEntity {
  first_name: string;
  last_name: string;
  full_name: string;
  date_of_birth: string;
  nationality: string;
  position: 'GK' | 'CB' | 'LB' | 'RB' | 'CDM' | 'CM' | 'CAM' | 'LM' | 'RM' | 'LW' | 'RW' | 'CF' | 'ST';
  club_id?: string;
  jersey_number?: number;
  height?: number;
  weight?: number;
  preferred_foot?: 'Left' | 'Right' | 'Both';
  market_value?: number;
  photo_url?: string;
  is_active: boolean;
  club?: Club;
  age?: number;
}

// Match types
export interface Match extends BaseEntity {
  home_club_id: string;
  away_club_id: string;
  league_id: string;
  match_date: string;
  season: string;
  matchday?: number;
  home_score?: number;
  away_score?: number;
  status: 'scheduled' | 'live' | 'finished' | 'postponed' | 'cancelled';
  venue?: string;
  attendance?: number;
  referee?: string;
  home_club?: Club;
  away_club?: Club;
  league?: League;
  events?: MatchEvent[];
}

// Match Event types
export interface MatchEvent extends BaseEntity {
  match_id: string;
  player_id: string;
  event_type: 'goal' | 'yellow_card' | 'red_card' | 'substitution' | 'penalty' | 'own_goal';
  minute: number;
  extra_time?: number;
  description?: string;
  assist_player_id?: string;
  substituted_player_id?: string;
  player?: Player;
  assist_player?: Player;
  substituted_player?: Player;
}

// Transfer types
export interface Transfer extends BaseEntity {
  player_id: string;
  from_club_id?: string;
  to_club_id: string;
  transfer_date: string;
  season: string;
  transfer_window: 'summer' | 'winter';
  transfer_type: 'permanent' | 'loan' | 'free' | 'end_of_contract';
  fee?: number;
  currency?: string;
  loan_end_date?: string;
  status: 'rumor' | 'negotiating' | 'completed' | 'cancelled';
  source?: string;
  player?: Player;
  from_club?: Club;
  to_club?: Club;
}

// User types
export interface User extends BaseEntity {
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  role: 'user' | 'moderator' | 'admin';
  favorite_club_id?: string;
  avatar_url?: string;
  bio?: string;
  country?: string;
  is_active: boolean;
  is_verified: boolean;
  last_login?: string;
  contribution_score: number;
  favorite_club?: Club;
}

// Contribution types
export interface Contribution extends BaseEntity {
  user_id: string;
  type: 'player_update' | 'transfer_report' | 'match_result' | 'club_info' | 'other';
  entity_type: 'player' | 'club' | 'match' | 'transfer';
  entity_id: string;
  field_name?: string;
  old_value?: string;
  new_value?: string;
  description: string;
  source?: string;
  status: 'pending' | 'approved' | 'rejected';
  reviewed_by?: string;
  reviewed_at?: string;
  review_notes?: string;
  priority: 'low' | 'medium' | 'high';
  points_awarded?: number;
  user?: User;
  reviewer?: User;
}

// API Response types
export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Statistics types
export interface PlayerStats {
  appearances: number;
  goals: number;
  assists: number;
  yellow_cards: number;
  red_cards: number;
  minutes_played: number;
}

export interface LeagueStanding {
  position: number;
  club: Club;
  matches_played: number;
  wins: number;
  draws: number;
  losses: number;
  goals_for: number;
  goals_against: number;
  goal_difference: number;
  points: number;
}

export interface TransferStats {
  total_transfers: number;
  permanent_transfers: number;
  loan_transfers: number;
  free_transfers: number;
  total_fees: number;
  average_fee: number;
}

// Form types
export interface LoginForm {
  username: string;
  password: string;
}

export interface RegisterForm {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
  first_name: string;
  last_name: string;
}

// Filter types
export interface PlayerFilters {
  search?: string;
  club_id?: string;
  league_id?: string;
  position?: string;
  nationality?: string;
  age_min?: number;
  age_max?: number;
  page?: number;
  limit?: number;
}

export interface ClubFilters {
  search?: string;
  league_id?: string;
  country?: string;
  page?: number;
  limit?: number;
}

export interface MatchFilters {
  league_id?: string;
  club_id?: string;
  season?: string;
  status?: string;
  date_from?: string;
  date_to?: string;
  page?: number;
  limit?: number;
}

export interface TransferFilters {
  player_id?: string;
  club_id?: string;
  season?: string;
  transfer_type?: string;
  transfer_window?: string;
  status?: string;
  page?: number;
  limit?: number;
}