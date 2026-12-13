export type QuestionAnswer =
  | {
      questionId: string;
      type: 'single-choice';
      value: string | null;
      otherText?: string;
      derived?: boolean;
    }
  | {
      questionId: string;
      type: 'multiple-choice';
      /** Unlimited stable option IDs */
      value: string[];
      /** Map of optionId -> custom "Other" text */
      other?: Record<string, string>;
      derived?: boolean;
    }
  | {
      questionId: string;
      type: 'short-text';
      value: string;
      derived?: boolean;
    }
  | {
      questionId: string;
      type: 'long-text';
      value: string;
      derived?: boolean;
    }
  | {
      questionId: string;
      type: 'frequency';
      value: string | null;
      derived?: boolean;
    }
  | {
      questionId: string;
      type: 'rating';
      value: number | null;
      derived?: boolean;
    }
  | {
      questionId: string;
      type: 'income-range';
      value: string | null;
      derived?: boolean;
    }
  | {
      questionId: string;
      type: 'dynamic-choice';
      value: string | null;
      derived?: boolean;
    }
  | {
      questionId: string;
      type: 'consent';
      value: boolean;
      consentedAt?: string;
      derived?: boolean;
    };
