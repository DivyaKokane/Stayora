"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  CircleDot,
  RefreshCw,
  ShieldAlert,
  Square,
  Trash2,
  Video,
  VideoOff,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import type { VideoCaptureMetadata } from "@/types";
import { formatCaptureTimestamp } from "@/utils/format";

interface InAppVideoRecorderProps {
  locality: string;
  video?: VideoCaptureMetadata;
  onChange: (video?: VideoCaptureMetadata) => void;
}

export function InAppVideoRecorder({
  locality,
  video,
  onChange,
}: InAppVideoRecorderProps) {
  const previewRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);

  const [status, setStatus] = useState<
    "idle" | "ready" | "recording" | "unsupported" | "denied"
  >("idle");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const stopTracks = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => stopTracks();
  }, [stopTracks]);

  useEffect(() => {
    if (status !== "recording") return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [status]);

  const openRecorderCamera = async () => {
    setErrorMsg(null);
    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      setStatus("unsupported");
      setErrorMsg(
        "In-browser video recording is not supported on this device/browser. You can still proceed to Preview & Submit."
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false,
      });
      streamRef.current = stream;
      if (previewRef.current) {
        previewRef.current.srcObject = stream;
        await previewRef.current.play().catch(() => {});
      }
      setStatus("ready");
    } catch (err) {
      setStatus("denied");
      setErrorMsg(
        err instanceof Error
          ? `Camera unavailable for video (${err.message}).`
          : "Camera permission denied for video recording."
      );
    }
  };

  const startRecording = () => {
    if (!streamRef.current) return;
    chunksRef.current = [];
    setElapsedSeconds(0);

    const recorder = new MediaRecorder(streamRef.current);
    recorderRef.current = recorder;

    recorder.ondataavailable = (event) => {
      if (event.data && event.data.size > 0) {
        chunksRef.current.push(event.data);
      }
    };

    recorder.onstop = () => {
      const blob = new Blob(chunksRef.current, {
        type: recorder.mimeType || "video/webm",
      });
      const url = URL.createObjectURL(blob);
      onChange({
        id: `vid-${Date.now().toString(36)}`,
        url,
        durationSeconds: Math.max(1, elapsedSeconds),
        capturedAt: new Date().toISOString(),
        captureMethod: "in_app_camera",
        gps: {
          lat: 19.033,
          lng: 73.0699,
          localityLabel: `${locality}, Navi Mumbai`,
        },
      });
      stopTracks();
      setStatus("idle");
    };

    recorder.start();
    setStatus("recording");
  };

  const stopRecording = () => {
    if (recorderRef.current && recorderRef.current.state === "recording") {
      recorderRef.current.stop();
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-beige bg-beige/40 p-4 flex items-start gap-3 text-xs text-espresso-muted">
        <ShieldAlert className="h-4 w-4 text-navy shrink-0 mt-0.5" />
        <p>
          <strong className="text-espresso">
            Optional Walkthrough Video (In-App Recording Only):
          </strong>{" "}
          Record a 10–30 second room &amp; corridor walkthrough using your live
          camera. Gallery video uploads are disabled.
        </p>
      </div>

      {video ? (
        <div className="space-y-3 rounded-3xl border border-beige bg-pure-white p-4 shadow-soft">
          <div className="flex items-center justify-between gap-2">
            <Badge variant="success">
              Walkthrough Recorded ({video.durationSeconds}s)
            </Badge>
            <span className="text-xs text-espresso-muted">
              {formatCaptureTimestamp(video.capturedAt)}
            </span>
          </div>

          <video
            src={video.url}
            controls
            className="w-full max-h-80 rounded-2xl border border-beige bg-espresso"
          />

          <div className="flex flex-wrap justify-between gap-2 pt-1">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                onChange(undefined);
                openRecorderCamera();
              }}
              leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
            >
              Retake Video
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="text-danger"
              onClick={() => onChange(undefined)}
              leftIcon={<Trash2 className="h-3.5 w-3.5" />}
            >
              Remove Video
            </Button>
          </div>
        </div>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-taupe/40 bg-espresso text-pure-white">
          <video
            ref={previewRef}
            autoPlay
            playsInline
            muted
            className={`w-full aspect-video object-cover ${
              status === "ready" || status === "recording" ? "block" : "hidden"
            }`}
          />

          {status !== "ready" && status !== "recording" ? (
            <div className="flex flex-col items-center justify-center gap-4 px-6 py-12 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-pure-white/15">
                {status === "denied" || status === "unsupported" ? (
                  <VideoOff className="h-7 w-7 text-beige" />
                ) : (
                  <Video className="h-7 w-7 text-beige" />
                )}
              </span>
              <div className="space-y-1 max-w-md">
                <p className="text-base font-bold">
                  {status === "denied" || status === "unsupported"
                    ? "Video Recording Unavailable"
                    : "Record Short Walkthrough Video"}
                </p>
                <p className="text-xs text-beige/85">
                  {errorMsg ||
                    "Open your camera to record a quick pan of the room, washroom, and approach lane."}
                </p>
              </div>
              <Button
                type="button"
                variant="secondary"
                onClick={openRecorderCamera}
                leftIcon={<Video className="h-4 w-4" />}
              >
                Open Camera for Video
              </Button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3 bg-espresso/90 px-5 py-3.5">
              <div className="flex items-center gap-2 text-xs text-beige tabular-nums">
                {status === "recording" ? (
                  <>
                    <span className="h-2.5 w-2.5 rounded-full bg-danger animate-pulse" />
                    <span>
                      Recording: 00:{String(elapsedSeconds).padStart(2, "0")}
                    </span>
                  </>
                ) : (
                  <span>Camera ready — tap Start Recording</span>
                )}
              </div>

              <div className="flex items-center gap-2">
                {status === "ready" ? (
                  <>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        stopTracks();
                        setStatus("idle");
                      }}
                    >
                      Cancel
                    </Button>
                    <Button
                      type="button"
                      variant="danger"
                      size="sm"
                      onClick={startRecording}
                      leftIcon={<CircleDot className="h-4 w-4" />}
                    >
                      Start Recording
                    </Button>
                  </>
                ) : (
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={stopRecording}
                    leftIcon={<Square className="h-3.5 w-3.5 fill-current" />}
                  >
                    Stop Recording
                  </Button>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
