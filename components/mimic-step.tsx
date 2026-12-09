"use client";

import { useEffect, useState } from "react";
// Recording restore: also import useRef
import { PracticeStepSkeleton } from "@/components/page-skeleton";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { getApi, practiceMessage } from "@/lib/api";
import { loadMimic } from "@/lib/exercises";
import { labelCategory } from "@/lib/format";
import type { Exercise } from "@/lib/types";

/* Recording (restore later)
type SpeechResultEvent = {
  resultIndex: number;
  results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }>;
};

type SpeechRecognizer = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechResultEvent) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

function createRecognizer() {
  const host = window as Window & {
    SpeechRecognition?: new () => SpeechRecognizer;
    webkitSpeechRecognition?: new () => SpeechRecognizer;
  };
  const Recognizer = host.SpeechRecognition ?? host.webkitSpeechRecognition;
  if (!Recognizer) return null;
  const recognizer = new Recognizer();
  recognizer.lang = "fr-FR";
  recognizer.continuous = true;
  recognizer.interimResults = true;
  return recognizer;
}
*/

function pickFrenchVoice() {
  const voices = window.speechSynthesis.getVoices();
  return (
    voices.find((voice) => voice.lang === "fr-FR") ??
    voices.find((voice) => voice.lang.toLowerCase().startsWith("fr"))
  );
}

export function MimicStep({
  day,
  onBack,
  onContinue,
  onSaved,
}: {
  day: string;
  onBack: () => void;
  onContinue: () => void;
  onSaved: () => void;
}) {
  const [exercise, setExercise] = useState<Exercise | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [speaking, setSpeaking] = useState(false);
  const [listened, setListened] = useState(false);
  /* Recording (restore later)
  const [recording, setRecording] = useState(false);
  const [recordingUrl, setRecordingUrl] = useState<string | null>(null);
  const [playingMine, setPlayingMine] = useState(false);
  const [micMessage, setMicMessage] = useState<string | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const urlRef = useRef<string | null>(null);
  const recognizerRef = useRef<SpeechRecognizer | null>(null);
  const finalsRef = useRef("");
  const liveRef = useRef("");
  */
  const [transcript, setTranscript] = useState("");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    let cancelled = false;
    loadMimic(day)
      .then((loaded) => {
        if (cancelled) return;
        setExercise(loaded);
        setTranscript(loaded.response ?? "");
      })
      .catch((reason: unknown) => {
        if (!cancelled) setError(practiceMessage(reason));
      });
    return () => {
      cancelled = true;
    };
  }, [day]);

  useEffect(() => {
    window.speechSynthesis.getVoices();
    const loadVoices = () => {
      window.speechSynthesis.getVoices();
    };
    window.speechSynthesis.addEventListener("voiceschanged", loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", loadVoices);
      window.speechSynthesis.cancel();
      /* Recording (restore later)
      recognizerRef.current?.stop();
      streamRef.current?.getTracks().forEach((track) => track.stop());
      audioRef.current?.pause();
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
      */
    };
  }, []);

  /* Recording (restore later)
  function pauseMine() {
    audioRef.current?.pause();
    setPlayingMine(false);
  }
  */

  function toggleListen() {
    if (!exercise || !("speechSynthesis" in window)) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    // pauseMine();
    const utterance = new SpeechSynthesisUtterance(exercise.prompt.replace(/\s+/g, " "));
    utterance.lang = "fr-FR";
    utterance.rate = 0.95;
    const voice = pickFrenchVoice();
    if (voice) utterance.voice = voice;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    setListened(true);
    window.speechSynthesis.speak(utterance);
  }

  /* Recording (restore later)
  function stopRecognition() {
    recognizerRef.current?.stop();
    recognizerRef.current = null;
  }

  async function toggleRecord() {
    if (recording) {
      recorderRef.current?.stop();
      stopRecognition();
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setMicMessage("This browser can't record yet. Listening still works.");
      return;
    }
    setMicMessage(null);
    window.speechSynthesis.cancel();
    setSpeaking(false);
    pauseMine();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const recorder = new MediaRecorder(stream);
      recorderRef.current = recorder;
      const chunks: Blob[] = [];
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunks.push(event.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: recorder.mimeType || "audio/webm" });
        const url = URL.createObjectURL(blob);
        if (urlRef.current) URL.revokeObjectURL(urlRef.current);
        urlRef.current = url;
        if (audioRef.current) {
          audioRef.current.pause();
          audioRef.current = null;
        }
        setPlayingMine(false);
        setRecordingUrl(url);
        stream.getTracks().forEach((track) => track.stop());
        setRecording(false);
        const heard = (liveRef.current || finalsRef.current).replace(/\s+/g, " ").trim();
        if (heard) setTranscript(heard);
      };

      finalsRef.current = "";
      const recognizer = createRecognizer();
      if (recognizer) {
        recognizer.onresult = (event) => {
          let interim = "";
          for (let index = event.resultIndex; index < event.results.length; index += 1) {
            const piece = event.results[index];
            const said = piece?.[0]?.transcript ?? "";
            if (piece?.isFinal) finalsRef.current = `${finalsRef.current} ${said}`.trim();
            else interim = `${interim} ${said}`.trim();
          }
          const live = `${finalsRef.current} ${interim}`.replace(/\s+/g, " ").trim();
          liveRef.current = live;
          if (live) setTranscript(live);
        };
        recognizer.onerror = () => {
          setMicMessage("I couldn't catch the words. You can type what you read.");
        };
        recognizer.onend = () => undefined;
        recognizerRef.current = recognizer;
        recognizer.start();
      } else {
        setMicMessage("This browser won't write down what you say. Type the reading below.");
      }

      recorder.start();
      setRecording(true);
    } catch {
      setMicMessage("The microphone stayed closed. Allow it in the browser, then try again.");
      setRecording(false);
    }
  }

  function toggleMine() {
    if (!recordingUrl) return;
    window.speechSynthesis.cancel();
    setSpeaking(false);
    if (!audioRef.current) {
      const audio = new Audio(recordingUrl);
      audio.onended = () => setPlayingMine(false);
      audioRef.current = audio;
    }
    if (playingMine) {
      audioRef.current.pause();
      setPlayingMine(false);
      return;
    }
    void audioRef.current.play();
    setPlayingMine(true);
  }
  */

  async function saveReading() {
    if (!exercise || !transcript.trim() || pending) return;
    setPending(true);
    setError(null);
    try {
      const saved = await getApi().recordMimic(exercise.id, transcript.trim());
      setExercise(saved);
      onSaved();
    } catch (reason) {
      setError(practiceMessage(reason));
    } finally {
      setPending(false);
    }
  }

  const paragraphs = exercise?.prompt.split(/\n\n/) ?? [];
  const corrections = exercise?.reply?.corrections ?? [];

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2 className="font-heading text-xl leading-snug font-medium sm:text-2xl">
            Mimic
          </h2>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        {!exercise && !error ? <PracticeStepSkeleton /> : null}
        {error ? <p className="text-sm text-muted-foreground">{error}</p> : null}
        {exercise ? (
          <div lang="fr" className="flex flex-col gap-4">
            {paragraphs.map((paragraph) => (
              <p
                key={paragraph.slice(0, 24)}
                className="font-heading text-lg leading-relaxed sm:text-xl sm:leading-relaxed"
              >
                {paragraph}
              </p>
            ))}
          </div>
        ) : null}

        {exercise ? (
          <div>
            <Button type="button" className="h-14 rounded-xl text-base sm:min-w-56" onClick={toggleListen}>
              {speaking ? "Stop" : "Listen"}
            </Button>
            {/* Recording (restore later)
            <div className="grid gap-3 sm:grid-cols-2">
              <Button type="button" className="h-14 rounded-xl text-base" onClick={toggleListen}>
                {speaking ? "Stop" : "Listen"}
              </Button>
              <Button
                type="button"
                variant={recording ? "default" : "outline"}
                className="h-14 rounded-xl text-base"
                onClick={() => void toggleRecord()}
              >
                {recording ? "Stop" : recordingUrl ? "Record again" : "Record"}
              </Button>
            </div>
            */}
          </div>
        ) : null}
        {/* Recording (restore later)
        {recording ? <p className="text-sm text-muted-foreground">Go ahead, I’m listening.</p> : null}
        {micMessage ? <p className="text-sm text-muted-foreground">{micMessage}</p> : null}

        {recordingUrl ? (
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-3 rounded-xl bg-secondary/80 px-4 py-4">
              <p className="text-sm text-muted-foreground">Original</p>
              <Button
                type="button"
                variant="outline"
                className="h-12 rounded-xl text-base"
                onClick={toggleListen}
              >
                {speaking ? "Stop" : "Play original"}
              </Button>
            </div>
            <div className="flex flex-col gap-3 rounded-xl bg-accent px-4 py-4">
              <p className="text-sm text-muted-foreground">Your recording</p>
              <Button
                type="button"
                variant="outline"
                className="h-12 rounded-xl text-base"
                onClick={toggleMine}
              >
                {playingMine ? "Stop" : "Play mine"}
              </Button>
            </div>
          </div>
        ) : null}
        */}

        {exercise ? (
          <div className="flex flex-col gap-3">
            <Textarea
              lang="fr"
              rows={4}
              value={transcript}
              aria-label="What you read"
              placeholder="What you read will land here."
              className="min-h-28 resize-none px-3 py-3 text-base leading-relaxed md:text-base"
              onChange={(event) => setTranscript(event.target.value)}
            />
            <Button
              type="button"
              className="h-12 rounded-xl text-base sm:w-fit sm:px-8"
              disabled={!transcript.trim()}
              loading={pending}
              onClick={() => void saveReading()}
            >
              {pending ? "Saving…" : "Save this reading"}
            </Button>
          </div>
        ) : null}

        {exercise?.response && !exercise.reply ? (
          <p className="text-sm text-muted-foreground">Saved.</p>
        ) : null}

        {exercise?.reply ? (
          <div className="flex flex-col gap-4">
            {corrections.length > 0 ? (
              <ol className="grid gap-3 xl:grid-cols-2">
                {corrections.map((item, index) => (
                  <li
                    key={`${item.phrase}-${index}`}
                    className="rounded-xl bg-secondary/80 px-3 py-3"
                  >
                    <p className="text-xs text-muted-foreground">Heard</p>
                    <p lang="fr" className="mt-1 leading-relaxed text-muted-foreground">
                      {item.original}
                    </p>
                    <p className="mt-3 text-xs text-muted-foreground">The passage</p>
                    <p lang="fr" className="mt-1 font-heading text-base leading-relaxed">
                      {item.corrected}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {item.explanation}
                    </p>
                    <p className="mt-2 text-xs capitalize text-muted-foreground">
                      {labelCategory(item.category)}
                    </p>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-sm text-muted-foreground">That reading matches.</p>
            )}
            {exercise.reply.correctedText ? (
              <div className="rounded-xl bg-accent px-3 py-3">
                <p className="text-xs text-muted-foreground">The passage, in full</p>
                <p lang="fr" className="mt-2 font-heading text-lg leading-relaxed">
                  {exercise.reply.correctedText}
                </p>
              </div>
            ) : null}
          </div>
        ) : null}

        <div className="grid gap-3 sm:grid-cols-2">
          <Button
            type="button"
            variant="outline"
            className="h-12 rounded-xl text-base"
            onClick={onBack}
          >
            Back to writing
          </Button>
          <Button
            type="button"
            className="h-12 rounded-xl text-base"
            disabled={!listened && !exercise?.response}
            onClick={onContinue}
          >
            Continue
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
