"use client";

import {
  CheckIcon,
  CircleIcon,
  DownloadIcon,
  MicIcon,
  RotateCcwIcon,
  SquareIcon,
  VideoIcon,
  XIcon,
} from "lucide-react";
import Link from "@/components/site/link";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

import { PageHeader, PageShell } from "@/components/site/page-header";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { analyseAnswer, mixedSet, QUESTION_TYPES, QUESTIONS, type InterviewQuestion, type QuestionType } from "@/lib/interview";
import { cn } from "@/lib/utils";

// Minimal types for the Web Speech API, which TypeScript's DOM library doesn't include.
type RecognitionResult = { isFinal: boolean; 0: { transcript: string } };
type RecognitionEvent = { resultIndex: number; results: ArrayLike<RecognitionResult> };
type Recognition = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: RecognitionEvent) => void) | null;
  onend: (() => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  start: () => void;
  stop: () => void;
};
type RecognitionConstructor = new () => Recognition;

function getRecognition(): RecognitionConstructor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: RecognitionConstructor; webkitSpeechRecognition?: RecognitionConstructor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

const noSubscribe = () => () => {};

type Settings = { set: QuestionType | "mixed"; camera: boolean; prepSeconds: number; answerSeconds: number };

type Answer = { question: InterviewQuestion; transcript: string; seconds: number; videoUrl: string | null; ext: string };

type Phase = "setup" | "prep" | "answer" | "review" | "summary";

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.max(0, s) % 60).padStart(2, "0")}`;

function pickRecorderType(camera: boolean) {
  const candidates = camera
    ? ["video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm", "video/mp4"]
    : ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"];
  return candidates.find((t) => typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(t));
}

export function InterviewPractice() {
  const [settings, setSettings] = useState<Settings>({ set: "mixed", camera: true, prepSeconds: 30, answerSeconds: 120 });
  const [phase, setPhase] = useState<Phase>("setup");
  const [questions, setQuestions] = useState<InterviewQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [remaining, setRemaining] = useState(0);
  const [live, setLive] = useState("");
  const [error, setError] = useState<string | null>(null);
  const speechAvailable = useSyncExternalStore(noSubscribe, () => getRecognition() !== null, () => true);
  const [speechBlocked, setSpeechBlocked] = useState(false);
  const speechSupported = speechAvailable && !speechBlocked;

  const streamRef = useRef<MediaStream | null>(null);
  const previewRef = useRef<HTMLVideoElement | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const recognitionRef = useRef<Recognition | null>(null);
  const finalTextRef = useRef("");
  const recordingRef = useRef(false);
  const startedAtRef = useRef(0);

  const deadlineRef = useRef(0);
  const onTimeUpRef = useRef<() => void>(() => {});

  const stopStream = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }, []);

  // Release the camera and any recordings when leaving the page.
  useEffect(
    () => () => {
      recordingRef.current = false;
      recognitionRef.current?.stop();
      stopStream();
    },
    [stopStream],
  );
  const answersRef = useRef<Answer[]>([]);
  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);
  useEffect(() => () => answersRef.current.forEach((a) => a.videoUrl && URL.revokeObjectURL(a.videoUrl)), []);

  // Attach the live camera to the preview whenever it is on screen.
  useEffect(() => {
    if (previewRef.current && streamRef.current && (phase === "prep" || phase === "answer")) {
      previewRef.current.srcObject = streamRef.current;
    }
  }, [phase, index]);

  async function begin() {
    setError(null);
    const set = settings.set === "mixed" ? mixedSet(5) : QUESTIONS.filter((q) => q.type === settings.set);
    try {
      streamRef.current = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: settings.camera ? { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } } : false,
      });
    } catch {
      setError(
        settings.camera
          ? "We couldn't use your camera and microphone. Check your browser's permissions, or try audio only."
          : "We couldn't use your microphone. Check your browser's permissions and try again.",
      );
      return;
    }
    setQuestions(set);
    setAnswers([]);
    setIndex(0);
    startPrep();
  }

  function startPrep() {
    setLive("");
    deadlineRef.current = Date.now() + settings.prepSeconds * 1000;
    setRemaining(settings.prepSeconds);
    setPhase("prep");
  }

  const stopAnswer = useCallback(() => {
    if (!recordingRef.current) return;
    recordingRef.current = false;
    recognitionRef.current?.stop();
    recorderRef.current?.stop();
  }, []);

  function startAnswer() {
    const stream = streamRef.current;
    if (!stream) return;
    chunksRef.current = [];
    finalTextRef.current = "";
    setLive("");
    const type = pickRecorderType(settings.camera);
    const recorder = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
    recorder.ondataavailable = (e) => e.data.size && chunksRef.current.push(e.data);
    recorder.onstop = () => {
      const seconds = (Date.now() - startedAtRef.current) / 1000;
      const blob = new Blob(chunksRef.current, { type: recorder.mimeType });
      const question = questions[index];
      // Give the last speech results a moment to arrive.
      setTimeout(() => {
        setAnswers((prev) => {
          // A retried question replaces its earlier answer.
          prev.filter((a) => a.question.id === question.id).forEach((a) => a.videoUrl && URL.revokeObjectURL(a.videoUrl));
          return [
            ...prev.filter((a) => a.question.id !== question.id),
            {
              question,
              transcript: finalTextRef.current.trim(),
              seconds,
              videoUrl: blob.size ? URL.createObjectURL(blob) : null,
              ext: recorder.mimeType.includes("mp4") ? "mp4" : "webm",
            },
          ];
        });
        setPhase("review");
      }, 400);
    };
    recorderRef.current = recorder;

    const SR = getRecognition();
    if (SR) {
      const rec = new SR();
      rec.lang = "en-GB";
      rec.continuous = true;
      rec.interimResults = true;
      rec.onresult = (e) => {
        let interim = "";
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const r = e.results[i];
          if (r.isFinal) finalTextRef.current += `${r[0].transcript.trim()} `;
          else interim += r[0].transcript;
        }
        setLive(`${finalTextRef.current}${interim}`);
      };
      // Recognition stops by itself after a silence: restart it while still recording.
      rec.onend = () => {
        if (recordingRef.current) {
          try {
            rec.start();
          } catch {
            // Already restarting.
          }
        }
      };
      rec.onerror = (e) => {
        if (e.error === "not-allowed" || e.error === "service-not-allowed") setSpeechBlocked(true);
      };
      recognitionRef.current = rec;
      try {
        rec.start();
      } catch {
        setSpeechBlocked(true);
      }
    }

    recordingRef.current = true;
    startedAtRef.current = Date.now();
    recorder.start(1000);
    deadlineRef.current = Date.now() + settings.answerSeconds * 1000;
    setRemaining(settings.answerSeconds);
    setPhase("answer");
  }

  // What happens when the countdown reaches zero: thinking time leads to recording, recording to review.
  useEffect(() => {
    onTimeUpRef.current = phase === "prep" ? startAnswer : stopAnswer;
  });

  // One countdown drives both the thinking time and the answer time.
  useEffect(() => {
    if (phase !== "prep" && phase !== "answer") return;
    const id = setInterval(() => {
      const left = Math.max(0, Math.ceil((deadlineRef.current - Date.now()) / 1000));
      setRemaining(left);
      if (left === 0) onTimeUpRef.current();
    }, 250);
    return () => clearInterval(id);
  }, [phase, index]);

  const current = questions[index];
  const currentAnswer = answers.find((a) => a.question.id === current?.id);

  function next() {
    if (index === questions.length - 1) {
      stopStream();
      setPhase("summary");
      window.scrollTo({ top: 0 });
    } else {
      setIndex(index + 1);
      startPrep();
    }
  }

  function quit() {
    stopAnswer();
    stopStream();
    setPhase(answers.length ? "summary" : "setup");
  }

  const editTranscript = (transcript: string) =>
    setAnswers((prev) => prev.map((a) => (a.question.id === current.id ? { ...a, transcript } : a)));

  if (phase === "setup") {
    return <Setup settings={settings} onChange={setSettings} onStart={begin} error={error} speechSupported={speechSupported} />;
  }

  if (phase === "summary") {
    return <Summary answers={answers} onRestart={() => setPhase("setup")} />;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 text-sm">
        <span className="font-medium">
          Question {index + 1} <span className="text-muted-foreground">of {questions.length}</span>
        </span>
        <Button variant="ghost" size="sm" className="text-muted-foreground" onClick={quit}>
          <XIcon /> End practice
        </Button>
      </div>

      <Card size="sm"><CardContent className="space-y-2">
        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          {QUESTION_TYPES.find((t) => t.id === current.type)!.label}
        </p>
        <h1 className="text-xl font-semibold tracking-tight text-balance md:text-2xl">{current.text}</h1>
      </CardContent></Card>

      {(phase === "prep" || phase === "answer") && (
        <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="relative overflow-hidden rounded-xl border bg-black">
            {settings.camera ? (
              <video ref={previewRef} autoPlay muted playsInline className="aspect-video w-full -scale-x-100 object-cover" />
            ) : (
              <div className="flex aspect-video items-center justify-center text-white/70">
                <MicIcon className="size-10" aria-hidden />
              </div>
            )}
            <div
              className={cn(
                "absolute top-3 left-3 flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
                phase === "answer" ? "bg-red-600 text-white" : "bg-black/60 text-white",
              )}
            >
              {phase === "answer" && <CircleIcon className="size-2.5 animate-pulse fill-current" aria-hidden />}
              {phase === "answer" ? "Recording" : "Thinking time"}
            </div>
            <div className="absolute top-3 right-3 rounded-full bg-black/60 px-2.5 py-1 text-sm font-medium text-white tabular-nums" aria-live="off">
              {clock(remaining)}
            </div>
          </div>

          <div className="flex flex-col gap-4">
            {phase === "prep" ? (
              <>
                <div className="space-y-1 rounded-xl border bg-muted/40 p-4 text-sm">
                  <p className="font-medium">Tip</p>
                  <p className="text-muted-foreground">{current.tip}</p>
                </div>
                <Button size="lg" onClick={startAnswer}>
                  <CircleIcon className="fill-current" /> Start answering now
                </Button>
                <p className="text-xs text-muted-foreground">Recording starts automatically when the thinking time runs out.</p>
              </>
            ) : (
              <>
                <div className="min-h-32 flex-1 rounded-xl border bg-card p-4 text-sm" aria-live="polite">
                  <p className="mb-1 text-xs font-medium text-muted-foreground">Live transcript</p>
                  {speechSupported ? (
                    live || <span className="text-muted-foreground">Start speaking…</span>
                  ) : (
                    <span className="text-muted-foreground">
                      Your browser doesn&apos;t offer speech recognition, so you can type or paste a transcript afterwards. Chrome, Edge and Safari support it.
                    </span>
                  )}
                </div>
                <Button size="lg" variant="destructive" onClick={stopAnswer}>
                  <SquareIcon className="fill-current" /> Stop and review
                </Button>
              </>
            )}
          </div>
        </div>
      )}

      {phase === "review" && currentAnswer && (
        <Review
          answer={currentAnswer}
          onTranscriptChange={editTranscript}
          onRetry={startPrep}
          onNext={next}
          isLast={index === questions.length - 1}
        />
      )}
    </div>
  );
}

function Setup({
  settings,
  onChange,
  onStart,
  error,
  speechSupported,
}: {
  settings: Settings;
  onChange: (s: Settings) => void;
  onStart: () => void;
  error: string | null;
  speechSupported: boolean;
}) {
  const set = (patch: Partial<Settings>) => onChange({ ...settings, ...patch });
  const option = (active: boolean) =>
    cn("rounded-lg border bg-card p-3 text-left text-sm transition-colors hover:border-brand/50", active && "border-brand bg-brand/10");

  return (
    <PageShell>
      <PageHeader
        title="Video interview practice"
        description="Answer real-style interview questions on camera with thinking time and a countdown, like a one-way video interview. Then watch yourself back, read a transcript of what you said and get instant feedback. Nothing is uploaded: recordings stay on this device and disappear when you leave."
      />

      <div className="space-y-6">
        <fieldset className="space-y-2">
          <legend className="mb-2 font-medium">Questions</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            <button type="button" className={option(settings.set === "mixed")} onClick={() => set({ set: "mixed" })}>
              <span className="font-medium">Mixed interview</span>
              <span className="block text-muted-foreground">Five questions, one of each kind. Most like the real thing.</span>
            </button>
            {QUESTION_TYPES.map((t) => (
              <button key={t.id} type="button" className={option(settings.set === t.id)} onClick={() => set({ set: t.id })}>
                <span className="font-medium">{t.label}</span>
                <span className="block text-muted-foreground">
                  {t.description} {QUESTIONS.filter((q) => q.type === t.id).length} questions.
                </span>
              </button>
            ))}
          </div>
        </fieldset>

        <div className="grid gap-6 sm:grid-cols-3">
          <fieldset className="space-y-2">
            <legend className="mb-2 font-medium">Record</legend>
            <div className="grid gap-2">
              <button type="button" className={option(settings.camera)} onClick={() => set({ camera: true })}>
                <VideoIcon className="mr-1.5 inline size-4" aria-hidden /> Camera and mic
              </button>
              <button type="button" className={option(!settings.camera)} onClick={() => set({ camera: false })}>
                <MicIcon className="mr-1.5 inline size-4" aria-hidden /> Audio only
              </button>
            </div>
          </fieldset>
          <fieldset className="space-y-2">
            <legend className="mb-2 font-medium">Thinking time</legend>
            <div className="grid gap-2">
              {[30, 60].map((s) => (
                <button key={s} type="button" className={option(settings.prepSeconds === s)} onClick={() => set({ prepSeconds: s })}>
                  {s} seconds
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset className="space-y-2">
            <legend className="mb-2 font-medium">Answer time</legend>
            <div className="grid gap-2">
              {[90, 120, 180].map((s) => (
                <button key={s} type="button" className={option(settings.answerSeconds === s)} onClick={() => set({ answerSeconds: s })}>
                  {clock(s)} minutes
                </button>
              ))}
            </div>
          </fieldset>
        </div>

        {error && (
          <p role="alert" className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm">
            {error}
          </p>
        )}
        {!speechSupported && (
          <p className="rounded-lg border bg-muted/40 px-3 py-2 text-sm text-muted-foreground">
            Your browser doesn&apos;t offer speech recognition, so you won&apos;t get a live transcript. You can still record, and type
            your answer afterwards for feedback. Chrome, Edge and Safari support it.
          </p>
        )}

        <div className="flex flex-col items-center gap-3">
          <Button size="lg" onClick={onStart}>
            Start practice
          </Button>
          <p className="max-w-2xl text-center text-xs text-muted-foreground">
            Your browser will ask to use your {settings.camera ? "camera and microphone" : "microphone"}. In Chrome, speech
            recognition is handled by your browser (Chrome sends audio to Google to transcribe it); nothing is sent to us. Read{" "}
            <Link href="/course/video-interviews" className="text-brand">
              how to prepare for video interviews
            </Link>
            .
          </p>
        </div>
      </div>
    </PageShell>
  );
}

function Review({
  answer,
  onTranscriptChange,
  onRetry,
  onNext,
  isLast,
}: {
  answer: Answer;
  onTranscriptChange: (t: string) => void;
  onRetry: () => void;
  onNext: () => void;
  isLast: boolean;
}) {
  const feedback = analyseAnswer(answer.question, answer.transcript, answer.seconds);
  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-3">
          {answer.videoUrl && (
            <video src={answer.videoUrl} controls playsInline className="aspect-video w-full rounded-xl border bg-black" />
          )}
          <label className="grid gap-1.5">
            <span className="text-sm font-medium">Transcript</span>
            <Textarea
              rows={8}
              value={answer.transcript}
              onChange={(e) => onTranscriptChange(e.target.value)}
              placeholder="No speech was picked up. Type or paste what you said to get feedback."
            />
            <span className="text-xs text-muted-foreground">Speech recognition makes mistakes: correct anything it misheard, and the feedback updates.</span>
          </label>
        </div>

        <Card size="sm"><CardContent className="space-y-4">
          <div className="flex items-baseline justify-between">
            <h2 className="font-semibold">Feedback</h2>
            <p className="text-3xl font-semibold tabular-nums">
              {feedback.score}
              <span className="text-base font-normal text-muted-foreground">/100</span>
            </p>
          </div>
          <ul className="space-y-3 text-sm">
            {feedback.checks.map((c) => (
              <li key={c.label} className="flex gap-2.5">
                {c.ok ? (
                  <CheckIcon className="mt-0.5 size-4 shrink-0 text-success" aria-label="Good" />
                ) : (
                  <XIcon className="mt-0.5 size-4 shrink-0 text-warning" aria-label="To improve" />
                )}
                <span>
                  <span className="font-medium">{c.label}.</span> <span className="text-muted-foreground">{c.detail}</span>
                </span>
              </li>
            ))}
          </ul>
          <p className="border-t pt-3 text-xs text-muted-foreground">
            Automatic feedback checks structure and delivery, not whether your ideas are good. Watch the recording too: eye
            contact with the camera, posture and a tidy background all count.
          </p>
        </CardContent></Card>
      </div>

      <div className="flex flex-wrap justify-end gap-2">
        <Button variant="outline" onClick={onRetry}>
          <RotateCcwIcon /> Try this question again
        </Button>
        <Button onClick={onNext}>{isLast ? "Finish and see summary" : "Next question"}</Button>
      </div>
    </div>
  );
}

function Summary({ answers, onRestart }: { answers: Answer[]; onRestart: () => void }) {
  const scored = answers.map((a) => ({ ...a, feedback: analyseAnswer(a.question, a.transcript, a.seconds) }));
  const average = scored.length ? Math.round(scored.reduce((n, a) => n + a.feedback.score, 0) / scored.length) : 0;

  function downloadTranscript() {
    const text = scored
      .map((a, i) => `Question ${i + 1}: ${a.question.text}\nScore: ${a.feedback.score}/100 · ${Math.round(a.seconds)} seconds\n\n${a.transcript || "(no transcript)"}\n`)
      .join("\n---\n\n");
    const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
    Object.assign(document.createElement("a"), { href: url, download: "interview-practice-transcript.txt" }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <PageShell>
      <PageHeader
        title={`Average score: ${average}/100`}
        description="Your answers from this practice. Recordings disappear when you leave this page, so download anything you want to keep."
        actions={
          <>
            <Button onClick={onRestart}>
              <RotateCcwIcon /> Practise again
            </Button>
            <Button variant="outline" onClick={downloadTranscript} disabled={!scored.length}>
              <DownloadIcon /> Download transcript
            </Button>
          </>
        }
      />
      <div className="grid gap-4 lg:grid-cols-2">
        {scored.map((a, i) => (
          <Card size="sm" key={a.question.id}><CardContent><section className="space-y-3">
            <div className="flex items-start justify-between gap-4">
              <h2 className="font-semibold">
                {i + 1}. {a.question.text}
              </h2>
              <span className="shrink-0 text-lg font-semibold tabular-nums">{a.feedback.score}</span>
            </div>
            {a.videoUrl && <video src={a.videoUrl} controls playsInline className="aspect-video w-full max-w-md rounded-lg border bg-black" />}
            <p className="text-sm whitespace-pre-line text-muted-foreground">{a.transcript || "No transcript."}</p>
            {a.videoUrl && (
              <a href={a.videoUrl} download={`answer-${i + 1}.${a.ext}`} className="inline-flex items-center gap-1.5 text-sm text-brand">
                <DownloadIcon className="size-4" /> Download recording
              </a>
            )}
          </section></CardContent></Card>
        ))}
      </div>
    </PageShell>
  );
}
