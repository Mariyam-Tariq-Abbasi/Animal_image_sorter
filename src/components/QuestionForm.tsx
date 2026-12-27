import { useEffect, useRef, useState } from 'react';
import { Loader2, Mic, MicOff, Send } from 'lucide-react';
import type { Translations } from '../lib/i18n';
import {
  getSpeechRecognitionConstructor,
  isSpeechRecognitionSupported,
  type BrowserSpeechRecognition,
} from '../lib/speech';
import type { Language } from '../types';

interface QuestionFormProps {
  question: string;
  onQuestionChange: (value: string) => void;
  onSubmit?: () => void;
  showSubmitButton?: boolean;
  hasFile?: boolean;
  isLoading: boolean;
  language: Language;
  t: Translations['question'];
}

export function QuestionForm({
  question,
  onQuestionChange,
  onSubmit,
  showSubmitButton = true,
  hasFile = false,
  isLoading,
  language,
  t,
}: QuestionFormProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);

  const [speechSupported] = useState(() => isSpeechRecognitionSupported());
  const [isListening, setIsListening] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      recognitionRef.current?.abort();
      recognitionRef.current = null;
    };
  }, []);

  // Stop listening if a submission starts
  useEffect(() => {
    if (isLoading && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
  }, [isLoading]);

  const handleToggleMic = () => {
    if (isLoading) return;
    setMicError(null);

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    const RecognitionCtor = getSpeechRecognitionConstructor();
    if (!RecognitionCtor) return;

    const recognition = new RecognitionCtor();
    recognition.lang = language === 'ur' ? 'ur-PK' : 'en-US';
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    recognition.continuous = false;

    recognition.onresult = (event) => {
      let transcript = '';
      for (let i = 0; i < event.results.length; i++) {
        transcript += event.results[i][0]?.transcript ?? '';
      }
      if (transcript.trim()) {
        onQuestionChange(transcript.trim());
      }
    };

    recognition.onerror = (event) => {
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        setMicError(t.micErrorPermission);
      } else if (event.error !== 'aborted') {
        setMicError(t.micErrorGeneric);
      }
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
      recognitionRef.current = null;
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
      setIsListening(true);
    } catch {
      setMicError(t.micErrorGeneric);
      setIsListening(false);
      recognitionRef.current = null;
    }
  };

  const handleFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!showSubmitButton || !onSubmit || !hasFile || isLoading) return;
    onSubmit();
  };

  const handleSuggestionClick = (suggestion: string) => {
    if (isLoading) return;
    setMicError(null);
    onQuestionChange(suggestion);
    inputRef.current?.focus();
  };

  const canSubmit = hasFile && !isLoading;

  return (
    <form onSubmit={handleFormSubmit} className="mt-5 flex flex-col gap-3.5">
      <div>
        <label
          htmlFor="animal-question-input"
          className="block text-sm font-medium text-[#1b3a2c] dark:text-[#d7eae0] mb-1.5"
        >
          {t.label}{' '}
          <span className="font-normal text-[#5b7568] dark:text-[#8aa698]">
            {t.optional}
          </span>
        </label>

        <div className="relative flex items-center gap-2">
          <input
            ref={inputRef}
            id="animal-question-input"
            type="text"
            value={question}
            onChange={(e) => onQuestionChange(e.target.value)}
            disabled={isLoading}
            placeholder={isListening ? t.micListening : t.placeholder}
            autoComplete="off"
            className="w-full h-11 rounded-xl border border-[#c9dcd0] dark:border-[#2a4538] bg-[#f8fbf9] dark:bg-[#0e1b15] px-4 text-sm text-[#12261e] dark:text-[#edf6f1] placeholder:text-[#6e877a] dark:placeholder:text-[#6a8778] transition-colors focus:border-[#2d6a4f] dark:focus:border-[#6ec098] focus:bg-white dark:focus:bg-[#12221b] focus:outline-none focus:ring-2 focus:ring-[#2d6a4f]/20 dark:focus:ring-[#6ec098]/25 disabled:cursor-not-allowed disabled:opacity-60"
          />

          {speechSupported && (
            <button
              type="button"
              onClick={handleToggleMic}
              disabled={isLoading}
              aria-label={isListening ? t.micStop : t.micStart}
              aria-pressed={isListening}
              title={isListening ? t.micStop : t.micStart}
              className={[
                'inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-50',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2d6a4f] dark:focus-visible:ring-[#6ec098]',
                isListening
                  ? 'border-[#b86a17] bg-[#fbefd9] text-[#9c560d] dark:border-[#e6a452] dark:bg-[#3a2a16] dark:text-[#f2be76]'
                  : 'border-[#c9dcd0] dark:border-[#2a4538] bg-white dark:bg-[#15251e] text-[#1f4d38] dark:text-[#a8d8be] hover:bg-[#e8f3ec] dark:hover:bg-[#1d342a]',
              ].join(' ')}
            >
              {isListening ? (
                <MicOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Mic className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          )}
        </div>

        {micError && (
          <p
            role="alert"
            className="mt-1.5 text-xs text-[#9b2f24] dark:text-[#f2a69e]"
          >
            {micError}
          </p>
        )}

        <div
          className="mt-2.5 flex flex-wrap items-center gap-2"
          role="group"
          aria-label={t.suggestionsAria}
        >
          {t.suggestions.map((suggestion) => {
            const isSelected = question.trim() === suggestion;
            return (
              <button
                key={suggestion}
                type="button"
                disabled={isLoading}
                onClick={() => handleSuggestionClick(suggestion)}
                aria-pressed={isSelected}
                className={[
                  'rounded-full px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2d6a4f] dark:focus-visible:ring-[#6ec098]',
                  isSelected
                    ? 'bg-[#1b4332] text-[#edf7f1] dark:bg-[#2d6a4f] dark:text-white'
                    : 'bg-[#e9f4ee] text-[#1f4d38] hover:bg-[#d8ece1] dark:bg-[#193026] dark:text-[#b2dbc4] dark:hover:bg-[#213e31]',
                ].join(' ')}
              >
                {suggestion}
              </button>
            );
          })}
        </div>
      </div>

      {showSubmitButton && (
        <button
          type="submit"
          disabled={!canSubmit}
          className="mt-1 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#163d2c] px-5 text-sm font-semibold text-[#f1faf5] shadow-sm transition-all duration-150 hover:bg-[#1f513b] active:scale-[0.99] dark:bg-[#2d6a4f] dark:text-white dark:hover:bg-[#388060] disabled:cursor-not-allowed disabled:bg-[#a6bdb0] dark:disabled:bg-[#233a30] disabled:text-[#eef5f1] dark:disabled:text-[#7f9c8d] disabled:shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2d6a4f] dark:focus-visible:ring-[#6ec098] focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#12201a] cursor-pointer"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>{t.analyzing}</span>
            </>
          ) : (
            <>
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>{t.analyze}</span>
            </>
          )}
        </button>
      )}
    </form>
  );
}
