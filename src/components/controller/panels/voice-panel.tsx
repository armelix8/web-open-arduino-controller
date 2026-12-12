"use client";

import { useEffect, useRef, useState } from "react";
import { Mic } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { InfoHint } from "@/components/ui/info-hint";
import { useControllerSend } from "@/components/controller/use-controller-send";
import { mapVoiceToCommand } from "@/lib/protocol";
import {
  getSpeechRecognitionCtor,
  keyboardDictationHint,
  preferKeyboardDictation,
  speechErrorMessage,
} from "@/lib/speech";

export function VoicePanel() {
  const { connected, fire } = useControllerSend();
  const [listening, setListening] = useState(false);
  const [voiceText, setVoiceText] = useState("");
  const [useKeyboardMic, setUseKeyboardMic] = useState(false);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const voiceInputRef = useRef<HTMLInputElement>(null);
  const voiceDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSentPhraseRef = useRef("");

  useEffect(() => {
    setUseKeyboardMic(preferKeyboardDictation());
  }, []);

  useEffect(() => {
    return () => {
      if (voiceDebounceRef.current) clearTimeout(voiceDebounceRef.current);
    };
  }, []);

  function runPhrase(phrase: string, opts?: { silentUnrecognized?: boolean }) {
    const trimmed = phrase.trim();
    if (!trimmed) return false;
    const cmd = mapVoiceToCommand(trimmed);
    if (cmd) {
      if (lastSentPhraseRef.current === trimmed) return true;
      lastSentPhraseRef.current = trimmed;
      fire(cmd);
      toast.success(`Voice: ${trimmed} → ${cmd}`);
      setVoiceText("");
      return true;
    }
    if (!opts?.silentUnrecognized) {
      toast.message(`Unrecognized: ${trimmed}`);
    }
    return false;
  }

  function openKeyboardMicField() {
    const el = voiceInputRef.current;
    if (!el) return;
    el.focus({ preventScroll: false });
    try {
      el.setSelectionRange(el.value.length, el.value.length);
    } catch {
      /* ignore */
    }
    toast.message(keyboardDictationHint());
  }

  function onVoiceFieldChange(value: string) {
    setVoiceText(value);
    if (voiceDebounceRef.current) clearTimeout(voiceDebounceRef.current);
    voiceDebounceRef.current = setTimeout(() => {
      runPhrase(value, { silentUnrecognized: true });
    }, 700);
  }

  function startVoice() {
    if (useKeyboardMic) {
      openKeyboardMicField();
      return;
    }

    const SR = getSpeechRecognitionCtor();
    if (!SR) {
      setUseKeyboardMic(true);
      openKeyboardMicField();
      return;
    }

    try {
      recognitionRef.current?.abort();
    } catch {
      /* ignore */
    }

    const recognition = new SR();
    recognitionRef.current = recognition;
    recognition.lang = "en-US";
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setVoiceText(transcript);
      runPhrase(transcript);
    };
    recognition.onerror = (event) => {
      setListening(false);
      if (
        event.error === "not-allowed" ||
        event.error === "service-not-allowed"
      ) {
        setUseKeyboardMic(true);
        openKeyboardMicField();
        return;
      }
      if (event.error !== "aborted") {
        toast.error(speechErrorMessage(event.error));
      }
    };
    recognition.onend = () => setListening(false);

    try {
      setListening(true);
      recognition.start();
    } catch {
      setListening(false);
      setUseKeyboardMic(true);
      openKeyboardMicField();
    }
  }

  function submitTypedCommand() {
    const phrase = voiceText.trim();
    if (!phrase) {
      openKeyboardMicField();
      return;
    }
    lastSentPhraseRef.current = "";
    runPhrase(phrase);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-1.5">
          Voice Command
          <InfoHint
            label="Voice"
            text="Speak or type a phrase like “turn on led” to send a command."
          />
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="rounded-xl border border-amber-400/20 bg-amber-400/5 px-3 py-2 text-xs text-slate-300">
          {useKeyboardMic
            ? keyboardDictationHint()
            : "Uses browser speech. On iPhone, the keyboard mic is used instead."}
        </div>
        <Input
          ref={voiceInputRef}
          value={voiceText}
          onChange={(e) => onVoiceFieldChange(e.target.value)}
          onFocus={() => {
            lastSentPhraseRef.current = "";
          }}
          placeholder='Tap here → keyboard mic → "turn on led"'
          disabled={!connected}
          lang="en-US"
          inputMode="text"
          enterKeyHint="send"
          autoCapitalize="sentences"
          autoCorrect="on"
          autoComplete="off"
          spellCheck
          className="h-12 text-base"
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              submitTypedCommand();
            }
          }}
        />
        <div className="flex gap-2">
          <Button
            className="flex-1"
            variant={listening ? "success" : "secondary"}
            disabled={!connected}
            onClick={startVoice}
          >
            <Mic size={16} />
            {useKeyboardMic
              ? "Open keyboard"
              : listening
                ? "Listening…"
                : "Speak a command"}
          </Button>
          <Button
            variant="secondary"
            disabled={!connected}
            onClick={submitTypedCommand}
          >
            Send
          </Button>
        </div>
        <p className="text-xs text-slate-500">
          Try: “Turn on LED”, “Move Forward”, “Stop Motor”
        </p>
      </CardContent>
    </Card>
  );
}
