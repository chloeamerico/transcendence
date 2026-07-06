
export interface UserData {
  firstname: string;
  lastname: string;
  email: string;
  password: string;
  type: string;
  sub: string;
  cursusId: number;
  gamesXP: number;
}

export interface FrontHeader {
  Content_Type: string;
  X_id: string;
}

export interface chatgpt_msgs {
  role:string;
  content:string;
}

export interface VaultData {
  apikey_openai: string;
  google_userid: string;
  google_clientsecret: string;
  github_clientid: string;
  github_clientsecret: string;
  fourty2_clientid: string;
  fourty2_clientsecret: string;
  jwt_secret: string;
  smtp_host: string;
  smtp_port: string;
  smtp_user: string;
  smtp_pass: string;
  smtp_from: string;
}

export interface openaiRule {
  message: string;
  sessionId: string;
}

export interface ChatResponse {
  choices: {
    message: {
      content: string;
    };
  }[];
}
export interface AITool {
  id: string;
  name: string;
  slug: string;
  provider: string;

  shortDescription: string;
  longDescription: string;

  categories: string[];
  tags: string[];

  strengths: string[];
  weaknesses: string[];

  modalities: string[];
  useCases: string[];

  pricing: {
    free: boolean;
    paid: boolean;
    startingPriceUsdMonthly: number | null;
  };

  difficulty?: "beginner" | "intermediate" | "advanced";

  scores: {
    quality: number;
    speed: number;
    easeOfUse: number;
    priceValue: number;
    versatility: number;
  };

  lastUpdated?: string;
};