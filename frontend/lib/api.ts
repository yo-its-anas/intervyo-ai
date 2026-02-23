import type {
  InterviewConfig,
  InterviewQuestion,
  TranscriptionResult,
  AnalysisResult,
  FinalReport,
  ApiResponse,
} from "./types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

/**
 * Transcribe audio chunk for real-time transcription
 */
export async function transcribeAudioChunk(
  audioBlob: Blob
): Promise<ApiResponse<{ text: string }>> {
  try {
    const formData = new FormData();
    formData.append("audio", audioBlob, "chunk.webm");

    const response = await fetch(`${API_URL}/api/transcribe`, {
      method: "POST",
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: data.detail || data.message || "Transcription failed",
      };
    }

    return {
      success: true,
      data: { text: data.text || "" },
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Network error",
    };
  }
}

/**
 * Transcribe audio blob using Whisper backend
 */
export async function transcribeAudio(
  audioBlob: Blob
): Promise<ApiResponse<TranscriptionResult>> {
  try {
    const formData = new FormData();
    formData.append("audio", audioBlob, "recording.webm");

    const response = await fetch(`${API_URL}/api/transcribe`, {
      method: "POST",
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: data.detail || data.message || "Transcription failed",
      };
    }

    return {
      success: true,
      data,
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Network error",
    };
  }
}

/**
 * Analyze transcript using Mistral LLM backend
 */
export async function analyzeTranscript(
  transcript: string,
  questionId?: string,
  duration?: number
): Promise<ApiResponse<AnalysisResult>> {
  try {
    const body = JSON.stringify({
      transcript: transcript,
      question_id: questionId || null,
      duration: duration || null,
    });
    console.log("[analyzeTranscript] Request body:", body);

    const response = await fetch(`${API_URL}/api/analyze`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return {
        success: false,
        error: errorData.detail || errorData.message || "Analysis failed",
      };
    }

    const data = await response.json();
    return {
      success: true,
      data,
    };
  } catch (error) {
    console.error("Analysis failed:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Network error",
    };
  }
}

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    try {
      const response = await fetch(this.baseUrl + endpoint, {
        ...options,
        headers: {
          "Content-Type": "application/json",
          ...options.headers,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          error: data.detail || data.message || "An error occurred",
        };
      }

      return {
        success: true,
        data,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Network error",
      };
    }
  }

  /**
   * Generate interview questions based on role and experience level
   */
  async generateQuestions(
    config: InterviewConfig
  ): Promise<ApiResponse<InterviewQuestion[]>> {
    return this.request<InterviewQuestion[]>("/api/generate-questions", {
      method: "POST",
      body: JSON.stringify(config),
    });
  }

  /**
   * Generate final comprehensive report
   */
  async generateReport(
    sessionId: string,
    config: InterviewConfig,
    questions: InterviewQuestion[],
    analyses: AnalysisResult[]
  ): Promise<ApiResponse<FinalReport>> {
    return this.request<FinalReport>("/api/report", {
      method: "POST",
      body: JSON.stringify({
        session_id: sessionId,
        config,
        questions,
        analyses,
      }),
    });
  }

  /**
   * Health check endpoint
   */
  async healthCheck(): Promise<ApiResponse<{ status: string }>> {
    return this.request<{ status: string }>("/api/health");
  }
}

export const api = new ApiClient(API_URL);
