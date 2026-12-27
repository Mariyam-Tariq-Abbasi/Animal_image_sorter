import type { ApiErrorDetails, ApiSuccessResponse } from '../types';

export const API_URL = 'https://mtaa.app.n8n.cloud/webhook/animal-chat';
export const REQUEST_TIMEOUT_MS = 60_000;

export class AnimalApiError extends Error {
  public readonly details: ApiErrorDetails;

  constructor(details: ApiErrorDetails) {
    super(details.message);
    this.name = 'AnimalApiError';
    this.details = details;
  }
}

export async function analyzeAnimalImage(
  file: File,
  question?: string,
  externalSignal?: AbortSignal
): Promise<{ data: ApiSuccessResponse; durationMs: number }> {
  const formData = new FormData();
  formData.append('data', file);

  const trimmedQuestion = question?.trim();
  if (trimmedQuestion) {
    formData.append('question', trimmedQuestion);
  }

  const controller = new AbortController();
  let timedOut = false;

  const timeoutId = window.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, REQUEST_TIMEOUT_MS);

  const onExternalAbort = () => {
    controller.abort();
  };

  if (externalSignal) {
    if (externalSignal.aborted) {
      window.clearTimeout(timeoutId);
      throw new DOMException('Request aborted', 'AbortError');
    }
    externalSignal.addEventListener('abort', onExternalAbort, { once: true });
  }

  const startedAt = performance.now();

  try {
    let response: Response;

    try {
      // Do NOT set Content-Type header manually so the browser sets the multipart boundary.
      response = await fetch(API_URL, {
        method: 'POST',
        body: formData,
        signal: controller.signal,
      });
    } catch (err) {
      if (timedOut) {
        throw new AnimalApiError({
          kind: 'timeout',
          title: 'Request timed out',
          message:
            'The server took longer than 60 seconds to respond. Your image is still selected — please try again.',
        });
      }

      if (err instanceof DOMException && err.name === 'AbortError') {
        throw err;
      }

      throw new AnimalApiError({
        kind: 'network',
        title: 'Network or CORS error',
        message:
          'Could not reach the classification service. Check your internet connection or verify that the server allows requests from this origin (CORS).',
      });
    }

    if (response.status !== 200) {
      const statusLabel = response.statusText
        ? `${response.status} ${response.statusText}`
        : `${response.status}`;

      throw new AnimalApiError({
        kind: 'http',
        statusCode: response.status,
        title: `Unexpected server status (${statusLabel})`,
        message: `The server responded with HTTP ${statusLabel} instead of HTTP 200. Please try again in a moment.`,
      });
    }

    let rawText: string;
    try {
      rawText = await response.text();
    } catch {
      if (timedOut) {
        throw new AnimalApiError({
          kind: 'timeout',
          title: 'Request timed out',
          message:
            'The server took longer than 60 seconds to send the response. Please try again.',
        });
      }

      throw new AnimalApiError({
        kind: 'network',
        title: 'Connection interrupted',
        message:
          'The connection dropped while reading the response from the server. Please try again.',
      });
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      throw new AnimalApiError({
        kind: 'invalid_json',
        title: 'Invalid JSON response',
        message:
          'The server returned HTTP 200, but the response body was not valid JSON.',
      });
    }

    if (
      typeof parsed !== 'object' ||
      parsed === null ||
      Array.isArray(parsed) ||
      !('answer' in parsed)
    ) {
      throw new AnimalApiError({
        kind: 'missing_answer',
        title: 'Missing "answer" field',
        message:
          'The server returned valid JSON, but it did not include the expected "answer" field.',
      });
    }

    const answerValue = (parsed as Record<string, unknown>).answer;
    if (typeof answerValue !== 'string' || answerValue.trim().length === 0) {
      throw new AnimalApiError({
        kind: 'missing_answer',
        title: 'Empty or invalid "answer" field',
        message:
          'The server responded with an "answer" field that was empty or not a text string.',
      });
    }

    const durationMs = Math.max(0, Math.round(performance.now() - startedAt));

    return {
      data: { answer: answerValue },
      durationMs,
    };
  } finally {
    window.clearTimeout(timeoutId);
    if (externalSignal) {
      externalSignal.removeEventListener('abort', onExternalAbort);
    }
  }
}
