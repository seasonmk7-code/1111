
export interface ExtractionRecord {
  pa: string;
  classroom: string;
  level?: string;
  ta: string;
}

export interface ClassroomSummary {
  pa: string;
  classroom: string;
  count: number;
}

export interface ExtractionResult {
  records: ExtractionRecord[];
  summaries: ClassroomSummary[];
  id: string;
  timestamp: number;
  imageUrl: string;
}

export interface GeminiResponse {
  records: ExtractionRecord[];
}
