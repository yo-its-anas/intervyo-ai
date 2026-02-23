"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mic, Square, Pause, Play, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { transcribeAudioChunk } from "@/lib/api";
import type { RecordingState } from "@/lib/types";

interface AudioRecorderProps {
  onRecordingComplete: (blob: Blob, duration: number) => void;
  onRecordingStart?: () => void;
  onTranscriptUpdate?: (transcript: string) => void;
  maxDuration?: number;
  className?: string;
  disabled?: boolean;
}

const CHUNK_INTERVAL = 3000; // 3 seconds

export function AudioRecorder({
  onRecordingComplete,
  onRecordingStart,
  onTranscriptUpdate,
  maxDuration = 300,
  className,
  disabled = false,
}: AudioRecorderProps) {
  const [recordingState, setRecordingState] = useState<RecordingState>("idle");
  const [duration, setDuration] = useState(0);
  const [audioLevel, setAudioLevel] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const allChunksRef = useRef<Blob[]>([]);
  const pendingChunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const chunkTimerRef = useRef<NodeJS.Timeout | null>(null);
  const animationRef = useRef<number | null>(null);
  const transcriptRef = useRef<string>("");
  const isProcessingRef = useRef<boolean>(false);
  const durationRef = useRef<number>(0);

  // Preferred mimeType with fallbacks
  const MIME_TYPE = "audio/webm;codecs=opus";

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return mins.toString().padStart(2, "0") + ":" + secs.toString().padStart(2, "0");
  };

  const updateAudioLevel = useCallback(() => {
    if (analyserRef.current && recordingState === "recording") {
      const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
      analyserRef.current.getByteFrequencyData(dataArray);
      const average = dataArray.reduce((a, b) => a + b) / dataArray.length;
      setAudioLevel(average / 255);
      animationRef.current = requestAnimationFrame(updateAudioLevel);
    }
  }, [recordingState]);

  const processChunks = useCallback(async () => {
    if (isProcessingRef.current || pendingChunksRef.current.length === 0) {
      return;
    }

    isProcessingRef.current = true;
    const chunksToProcess = [...pendingChunksRef.current];
    pendingChunksRef.current = [];

    try {
      const chunkBlob = new Blob(chunksToProcess, { type: "audio/webm" });
      const response = await transcribeAudioChunk(chunkBlob);

      if (response.success && response.data?.text) {
        transcriptRef.current += " " + response.data.text;
        transcriptRef.current = transcriptRef.current.trim();
        onTranscriptUpdate?.(transcriptRef.current);
      }
    } catch (err) {
      console.error("Chunk transcription error:", err);
    } finally {
      isProcessingRef.current = false;
    }
  }, [onTranscriptUpdate]);

  const startRecording = async () => {
    try {
      setError(null);
      transcriptRef.current = "";
      durationRef.current = 0;

      // Check mimeType support
      let mimeType = MIME_TYPE;
      if (!MediaRecorder.isTypeSupported(MIME_TYPE)) {
        console.warn(`${MIME_TYPE} not supported, falling back to default`);
        mimeType = "audio/webm";
        if (!MediaRecorder.isTypeSupported(mimeType)) {
          mimeType = ""; // Use browser default
        }
      }
      console.log("[AudioRecorder] Using mimeType:", mimeType || "browser default");

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      // Setup audio context for visualization
      audioContextRef.current = new AudioContext();
      const source = audioContextRef.current.createMediaStreamSource(stream);
      analyserRef.current = audioContextRef.current.createAnalyser();
      analyserRef.current.fftSize = 256;
      source.connect(analyserRef.current);

      // Setup media recorder with correct mimeType
      const mediaRecorderOptions: MediaRecorderOptions = {};
      if (mimeType) {
        mediaRecorderOptions.mimeType = mimeType;
      }
      const mediaRecorder = new MediaRecorder(stream, mediaRecorderOptions);
      mediaRecorderRef.current = mediaRecorder;
      allChunksRef.current = [];
      pendingChunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          console.log(`[AudioRecorder] Chunk received: ${e.data.size} bytes`);
          allChunksRef.current.push(e.data);
          pendingChunksRef.current.push(e.data);
        }
      };

      // Wait for onstop before sending - this ensures all chunks are collected
      mediaRecorder.onstop = () => {
        console.log(`[AudioRecorder] Recording stopped, ${allChunksRef.current.length} chunks collected`);

        // Combine all chunks into final blob
        const blob = new Blob(allChunksRef.current, { type: "audio/webm" });
        const finalDuration = durationRef.current;

        console.log(`[AudioRecorder] Final blob size: ${blob.size} bytes, duration: ${finalDuration}s`);

        // Only send if blob has content
        if (blob.size > 0) {
          onRecordingComplete(blob, finalDuration);
        } else {
          console.error("[AudioRecorder] Empty blob - not sending");
          setError("Recording failed - no audio captured");
        }
      };

      // Request data every 500ms for smoother chunks
      mediaRecorder.start(500);
      setRecordingState("recording");
      setDuration(0);
      onRecordingStart?.();

      // Start timer - update both state and ref
      timerRef.current = setInterval(() => {
        setDuration((d) => {
          const newDuration = d + 1;
          durationRef.current = newDuration;
          if (newDuration >= maxDuration) {
            stopRecording();
            return d;
          }
          return newDuration;
        });
      }, 1000);

      // Start chunk processing every 3 seconds
      chunkTimerRef.current = setInterval(() => {
        processChunks();
      }, CHUNK_INTERVAL);

      // Start audio level animation
      updateAudioLevel();
    } catch (err) {
      setError("Could not access microphone. Please check permissions.");
      console.error("[AudioRecorder] Recording error:", err);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && recordingState !== "idle") {
      mediaRecorderRef.current.stop();
      streamRef.current?.getTracks().forEach((track) => track.stop());
      if (timerRef.current) clearInterval(timerRef.current);
      if (chunkTimerRef.current) clearInterval(chunkTimerRef.current);
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      setRecordingState("complete");
      setAudioLevel(0);
    }
  };

  const pauseRecording = () => {
    if (mediaRecorderRef.current && recordingState === "recording") {
      mediaRecorderRef.current.pause();
      if (timerRef.current) clearInterval(timerRef.current);
      if (chunkTimerRef.current) clearInterval(chunkTimerRef.current);
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      setRecordingState("paused");
      setAudioLevel(0);
    }
  };

  const resumeRecording = () => {
    if (mediaRecorderRef.current && recordingState === "paused") {
      mediaRecorderRef.current.resume();
      timerRef.current = setInterval(() => {
        setDuration((d) => d + 1);
      }, 1000);
      chunkTimerRef.current = setInterval(() => {
        processChunks();
      }, CHUNK_INTERVAL);
      setRecordingState("recording");
      updateAudioLevel();
    }
  };

  const resetRecording = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (chunkTimerRef.current) clearInterval(chunkTimerRef.current);
    if (animationRef.current) cancelAnimationFrame(animationRef.current);
    streamRef.current?.getTracks().forEach((track) => track.stop());
    setRecordingState("idle");
    setDuration(0);
    durationRef.current = 0;
    setAudioLevel(0);
    allChunksRef.current = [];
    pendingChunksRef.current = [];
    transcriptRef.current = "";
    onTranscriptUpdate?.("");
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (chunkTimerRef.current) clearInterval(chunkTimerRef.current);
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  return (
    <div className={cn("flex flex-col items-center gap-6", className)}>
      {/* Visualizer */}
      <div className="relative w-48 h-48">
        {/* Outer ring */}
        <motion.div
          className="absolute inset-0 rounded-full border-2 border-white/10"
          animate={{
            scale: recordingState === "recording" ? [1, 1.05, 1] : 1,
            borderColor:
              recordingState === "recording"
                ? ["rgba(99, 102, 241, 0.3)", "rgba(168, 85, 247, 0.3)", "rgba(99, 102, 241, 0.3)"]
                : "rgba(255, 255, 255, 0.1)",
          }}
          transition={{ duration: 2, repeat: Infinity }}
        />

        {/* Audio level rings */}
        {recordingState === "recording" && (
          <>
            <motion.div
              className="absolute inset-4 rounded-full bg-primary-500/20"
              animate={{ scale: 1 + audioLevel * 0.3 }}
              transition={{ duration: 0.1 }}
            />
            <motion.div
              className="absolute inset-8 rounded-full bg-primary-500/30"
              animate={{ scale: 1 + audioLevel * 0.2 }}
              transition={{ duration: 0.1 }}
            />
          </>
        )}

        {/* Center button */}
        <div className="absolute inset-12 flex items-center justify-center">
          <AnimatePresence mode="wait">
            {recordingState === "idle" && (
              <motion.div
                key="idle"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
              >
                <Button
                  onClick={startRecording}
                  disabled={disabled}
                  variant="glow"
                  className="w-24 h-24 rounded-full p-0"
                >
                  <Mic className="w-10 h-10" />
                </Button>
              </motion.div>
            )}

            {recordingState === "recording" && (
              <motion.div
                key="recording"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
                className="w-24 h-24 rounded-full bg-error flex items-center justify-center cursor-pointer shadow-lg"
                onClick={stopRecording}
              >
                <Square className="w-8 h-8 text-white fill-white" />
              </motion.div>
            )}

            {recordingState === "paused" && (
              <motion.div
                key="paused"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
                className="w-24 h-24 rounded-full bg-warning flex items-center justify-center cursor-pointer shadow-lg"
                onClick={resumeRecording}
              >
                <Play className="w-8 h-8 text-white fill-white ml-1" />
              </motion.div>
            )}

            {recordingState === "complete" && (
              <motion.div
                key="complete"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
                className="w-24 h-24 rounded-full bg-success flex items-center justify-center"
              >
                <Mic className="w-10 h-10 text-white" />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Timer */}
      <div className="text-center">
        <motion.p
          key={duration}
          initial={{ scale: 1.1 }}
          animate={{ scale: 1 }}
          className="text-4xl font-mono font-bold text-white"
        >
          {formatTime(duration)}
        </motion.p>
        <p className="text-sm text-white/50 mt-1">
          {recordingState === "idle" && "Tap to start recording"}
          {recordingState === "recording" && "Recording... Tap to stop"}
          {recordingState === "paused" && "Paused - Tap to resume"}
          {recordingState === "complete" && "Recording complete"}
        </p>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-3">
        {recordingState === "recording" && (
          <Button variant="outline" size="sm" onClick={pauseRecording}>
            <Pause className="w-4 h-4 mr-2" />
            Pause
          </Button>
        )}

        {(recordingState === "paused" || recordingState === "complete") && (
          <Button variant="outline" size="sm" onClick={resetRecording}>
            <RotateCcw className="w-4 h-4 mr-2" />
            Reset
          </Button>
        )}

        {recordingState === "recording" && (
          <Button variant="destructive" size="sm" onClick={stopRecording}>
            <Square className="w-4 h-4 mr-2" />
            Stop
          </Button>
        )}
      </div>

      {/* Error message */}
      {error && (
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-sm text-error text-center"
        >
          {typeof error === "string" ? error : "An error occurred"}
        </motion.p>
      )}
    </div>
  );
}
