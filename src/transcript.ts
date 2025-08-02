export interface TranscriptApiSuccessResponse {
  transcript: string;
}

export interface TranscriptApiSettings {
  defaultDuration: number;
}

export const TRANSCRIPT_API_ENDPOINT =
  "https://podsearch-eosin.vercel.app/api/transcript";

export const DEFAULT_TRANSCRIPT_SETTINGS: TranscriptApiSettings = {
  defaultDuration: 30,
};

export async function getTranscript(
  videoId: string,
  timestamp: number = 0,
  settings: TranscriptApiSettings = DEFAULT_TRANSCRIPT_SETTINGS
): Promise<string> {
  try {
    console.log(
      `🎤 Fetching transcript from API for video: ${videoId} at timestamp: ${timestamp}s`
    );

    const response: Response = await fetch(
      `${TRANSCRIPT_API_ENDPOINT}?youtubeId=${videoId}&timestamp=${timestamp}&duration=${settings.defaultDuration}`
    );

    if (!response.ok) {
      console.error(`❌ API request failed with status: ${response.status}`);
      return "";
    }

    const data: TranscriptApiSuccessResponse = await response.json();

    if (!data || !data.transcript) {
      console.log("📝 No transcript data returned from API");
      return "";
    }

    console.log("✅ Successfully fetched transcript from API");
    return data.transcript;
  } catch (error) {
    console.error("💥 Error fetching transcript from API:", error);
    return "";
  }
}

export function extractVideoIdFromUrl(url: string): string | null {
  try {
    const urlObj = new URL(url);
    if (
      urlObj.hostname.includes("youtube.com") ||
      urlObj.hostname.includes("youtu.be")
    ) {
      if (urlObj.hostname.includes("youtu.be")) {
        return urlObj.pathname.slice(1); // Remove leading slash
      } else {
        const searchParams = urlObj.searchParams;
        return searchParams.get("v");
      }
    }
    return null;
  } catch (error) {
    console.error("Error extracting video ID:", error);
    return null;
  }
}
