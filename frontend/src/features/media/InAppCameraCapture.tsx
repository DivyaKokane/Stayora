"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Camera,
  Clock,
  Compass,
  MapPin,
  RefreshCw,
  ShieldAlert,
  Trash2,
  VideoOff,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import type { PhotoCaptureMetadata } from "@/types";
import { formatCaptureTimestamp } from "@/utils/format";

interface GpsReading {
  lat: number;
  lng: number;
  accuracyMeters: number;
  localityLabel: string;
}

type GpsStatus = "idle" | "requesting" | "granted" | "denied" | "unsupported";
type CameraStatus = "idle" | "requesting" | "active" | "denied" | "unsupported";

interface InAppCameraCaptureProps {
  locality: string;
  photos: PhotoCaptureMetadata[];
  onChange: (photos: PhotoCaptureMetadata[]) => void;
}

const CAPTION_PRESETS = [
  "Room Interior & Bed",
  "Study Area & Wardrobe",
  "Washroom & Ventilation",
  "Building Entrance / Street View",
  "Common Kitchen / Dining",
];

function stampWatermarkOnCanvas(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  locality: string,
  capturedAtIso: string,
  gps: GpsReading | null
) {
  const barHeight = Math.max(66, Math.round(height * 0.14));
  ctx.fillStyle = "rgba(28, 43, 69, 0.84)";
  ctx.fillRect(0, height - barHeight, width, barHeight);

  const padX = Math.max(16, Math.round(width * 0.025));
  const titleFontSize = Math.max(13, Math.round(barHeight * 0.24));
  const subFontSize = Math.max(11, Math.round(barHeight * 0.2));

  ctx.fillStyle = "#F7F4EF";
  ctx.font = `700 ${titleFontSize}px sans-serif`;
  ctx.fillText(
    `STAYORA FIELD CAPTURE • ${locality.toUpperCase()}, NAVI MUMBAI`,
    padX,
    height - barHeight + titleFontSize + 10
  );

  ctx.fillStyle = "#E8DDD3";
  ctx.font = `500 ${subFontSize}px sans-serif`;
  const timeText = formatCaptureTimestamp(capturedAtIso);
  const gpsText = gps
    ? `GPS ${gps.lat.toFixed(4)}° N, ${gps.lng.toFixed(4)}° E (±${Math.round(gps.accuracyMeters)}m)`
    : "GPS unavailable (permission denied or offline)";

  ctx.fillText(
    `${timeText}  |  ${gpsText}`,
    padX,
    height - Math.max(12, Math.round(barHeight * 0.22))
  );
}

export function InAppCameraCapture({
  locality,
  photos,
  onChange,
}: InAppCameraCaptureProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [cameraStatus, setCameraStatus] = useState<CameraStatus>("idle");
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [gpsStatus, setGpsStatus] = useState<GpsStatus>("idle");
  const [gpsReading, setGpsReading] = useState<GpsReading | null>(null);
  const [caption, setCaption] = useState(CAPTION_PRESETS[0]);
  const [retakeTargetId, setRetakeTargetId] = useState<string | null>(null);
  const [showOriginalId, setShowOriginalId] = useState<string | null>(null);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraStatus("idle");
  }, []);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const requestGps = useCallback(() => {
    if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
      setGpsStatus("unsupported");
      return;
    }
    setGpsStatus("requesting");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsReading({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracyMeters: pos.coords.accuracy || 18,
          localityLabel: `${locality}, Navi Mumbai`,
        });
        setGpsStatus("granted");
      },
      () => {
        setGpsStatus("denied");
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 30000 }
    );
  }, [locality]);

  const startCamera = async () => {
    setCameraError(null);
    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia
    ) {
      setCameraStatus("unsupported");
      setCameraError(
        "Live camera API is unavailable in this browser context. You can test using the simulated field capture below."
      );
      return;
    }

    setCameraStatus("requesting");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }
      setCameraStatus("active");
      if (gpsStatus === "idle") {
        requestGps();
      }
    } catch (err) {
      setCameraStatus("denied");
      setCameraError(
        err instanceof Error
          ? `Camera permission/device unavailable (${err.message}).`
          : "Camera permission denied or no camera device detected."
      );
    }
  };

  const commitCapturedPhoto = (
    originalUrl: string,
    watermarkedUrl: string,
    capturedAt: string
  ) => {
    const newPhoto: PhotoCaptureMetadata = {
      id: retakeTargetId ?? `cam-${Date.now().toString(36)}`,
      url: watermarkedUrl,
      originalUrl,
      caption: caption.trim() || "Property Photo",
      capturedAt,
      captureMethod: "in_app_camera",
      watermarkLabel: `STAYORA FIELD CAPTURE • ${locality.toUpperCase()}`,
      gps: gpsReading
        ? {
            lat: gpsReading.lat,
            lng: gpsReading.lng,
            localityLabel: `${locality}, Navi Mumbai`,
            accuracyMeters: Math.round(gpsReading.accuracyMeters),
          }
        : undefined,
    };

    if (retakeTargetId) {
      onChange(
        photos.map((item) => (item.id === retakeTargetId ? newPhoto : item))
      );
      setRetakeTargetId(null);
    } else {
      onChange([...photos, newPhoto]);
    }

    const nextIdx = (photos.length + 1) % CAPTION_PRESETS.length;
    setCaption(CAPTION_PRESETS[nextIdx]);
  };

  const captureFromVideo = () => {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0) return;

    const width = video.videoWidth;
    const height = video.videoHeight;
    const capturedAt = new Date().toISOString();

    const originalCanvas = document.createElement("canvas");
    originalCanvas.width = width;
    originalCanvas.height = height;
    const origCtx = originalCanvas.getContext("2d");
    if (!origCtx) return;
    origCtx.drawImage(video, 0, 0, width, height);
    const originalUrl = originalCanvas.toDataURL("image/jpeg", 0.9);

    const watermarkedCanvas = document.createElement("canvas");
    watermarkedCanvas.width = width;
    watermarkedCanvas.height = height;
    const wmCtx = watermarkedCanvas.getContext("2d");
    if (!wmCtx) return;
    wmCtx.drawImage(originalCanvas, 0, 0);
    stampWatermarkOnCanvas(
      wmCtx,
      width,
      height,
      locality,
      capturedAt,
      gpsReading
    );
    const watermarkedUrl = watermarkedCanvas.toDataURL("image/jpeg", 0.9);

    commitCapturedPhoto(originalUrl, watermarkedUrl, capturedAt);
  };

  const captureSimulatedFallback = () => {
    const width = 960;
    const height = 640;
    const capturedAt = new Date().toISOString();

    const img = new window.Image();
    img.crossOrigin = "anonymous";
    const sampleImages = [
      "/images/pg-single-room.jpg",
      "/images/flat-living-room.jpg",
      "/images/shared-flat-room.jpg",
      "/images/residential-exterior.jpg",
    ];
    img.src = sampleImages[photos.length % sampleImages.length];

    img.onload = () => {
      const origCanvas = document.createElement("canvas");
      origCanvas.width = width;
      origCanvas.height = height;
      const origCtx = origCanvas.getContext("2d");
      if (!origCtx) return;
      origCtx.drawImage(img, 0, 0, width, height);
      const originalUrl = origCanvas.toDataURL("image/jpeg", 0.9);

      const wmCanvas = document.createElement("canvas");
      wmCanvas.width = width;
      wmCanvas.height = height;
      const wmCtx = wmCanvas.getContext("2d");
      if (!wmCtx) return;
      wmCtx.drawImage(origCanvas, 0, 0);
      stampWatermarkOnCanvas(
        wmCtx,
        width,
        height,
        locality,
        capturedAt,
        gpsReading
      );
      const watermarkedUrl = wmCanvas.toDataURL("image/jpeg", 0.9);

      commitCapturedPhoto(originalUrl, watermarkedUrl, capturedAt);
    };
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-beige bg-beige/40 p-4 flex items-start gap-3 text-xs text-espresso-muted">
        <ShieldAlert className="h-4 w-4 text-navy shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-bold text-espresso">
            In-App Camera Capture Only (Gallery Uploads Disabled)
          </p>
          <p>
            Stayora records live photo timestamps and optional GPS coordinates
            as verification evidence. GPS and timestamps do not guarantee
            absolute property authenticity on their own.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-beige bg-ivory px-4 py-3">
        <div className="flex items-center gap-2 text-xs">
          <Compass className="h-4 w-4 text-terracotta shrink-0" />
          <div>
            <p className="font-bold text-espresso">
              Location Metadata ({locality}, Navi Mumbai)
            </p>
            <p className="text-espresso-muted">
              {gpsStatus === "granted" && gpsReading
                ? `GPS Locked: ${gpsReading.lat.toFixed(4)}° N, ${gpsReading.lng.toFixed(4)}° E (±${Math.round(gpsReading.accuracyMeters)}m)`
                : gpsStatus === "requesting"
                  ? "Requesting GPS permission from browser..."
                  : gpsStatus === "denied"
                    ? "Location permission denied — photos will carry timestamp & locality label only."
                    : gpsStatus === "unsupported"
                      ? "Geolocation not supported in this browser."
                      : "Optional GPS coordinates will be requested when capturing."}
            </p>
          </div>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={requestGps}
          leftIcon={<MapPin className="h-3.5 w-3.5" />}
        >
          {gpsStatus === "granted" ? "Refresh GPS" : "Allow Location"}
        </Button>
      </div>

      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-espresso-muted">
          Photo Angle / Caption{" "}
          {retakeTargetId ? "(Retaking selected photo)" : ""}
        </p>
        <div className="flex flex-wrap gap-1.5">
          {CAPTION_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setCaption(preset)}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                caption === preset
                  ? "bg-navy text-pure-white"
                  : "bg-ivory border border-beige text-espresso hover:border-taupe"
              }`}
            >
              {preset}
            </button>
          ))}
        </div>
      </div>

      <div className="relative overflow-hidden rounded-3xl border border-taupe/40 bg-espresso text-pure-white">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className={`w-full aspect-video object-cover ${
            cameraStatus === "active" ? "block" : "hidden"
          }`}
        />

        {cameraStatus !== "active" && (
          <div className="flex flex-col items-center justify-center gap-4 px-6 py-12 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-pure-white/15">
              {cameraStatus === "denied" || cameraStatus === "unsupported" ? (
                <VideoOff className="h-7 w-7 text-beige" />
              ) : (
                <Camera className="h-7 w-7 text-beige" />
              )}
            </span>

            <div className="space-y-1 max-w-md">
              <p className="text-base font-bold">
                {cameraStatus === "requesting"
                  ? "Opening device camera..."
                  : cameraStatus === "denied" || cameraStatus === "unsupported"
                    ? "Camera Preview Unavailable"
                    : "Ready to capture live property photos"}
              </p>
              <p className="text-xs text-beige/85">
                {cameraError ||
                  "Click Open Camera to start live preview using your browser's camera API."}
              </p>
            </div>

            <div className="flex flex-wrap justify-center gap-3">
              <Button
                type="button"
                variant="secondary"
                onClick={startCamera}
                leftIcon={<Camera className="h-4 w-4" />}
              >
                {cameraStatus === "denied" ? "Retry Camera" : "Open Camera"}
              </Button>

              <Button
                type="button"
                variant="terracotta"
                onClick={captureSimulatedFallback}
                leftIcon={<Camera className="h-4 w-4" />}
              >
                Simulate Field Photo
              </Button>
            </div>
          </div>
        )}

        {cameraStatus === "active" && (
          <div className="flex flex-wrap items-center justify-between gap-3 bg-espresso/90 px-5 py-3.5">
            <div className="flex items-center gap-2 text-xs text-beige">
              <span className="h-2.5 w-2.5 rounded-full bg-[#7be0ad] animate-pulse" />
              <span>Live Camera Active • Watermark ready</span>
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={stopCamera}
              >
                Close Camera
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={captureFromVideo}
                leftIcon={<Camera className="h-4 w-4" />}
              >
                {retakeTargetId ? "Capture Retake" : "Capture Photo"}
              </Button>
            </div>
          </div>
        )}
      </div>

      {photos.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-sm font-bold text-espresso">
              Captured Property Photos ({photos.length})
            </p>
            <Badge variant="success">Original + Watermarked Saved</Badge>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {photos.map((photo) => {
              const showingOriginal = showOriginalId === photo.id;
              return (
                <div
                  key={photo.id}
                  className="overflow-hidden rounded-3xl border border-beige bg-pure-white shadow-soft"
                >
                  <div className="relative aspect-video bg-beige/30">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={
                        showingOriginal && photo.originalUrl
                          ? photo.originalUrl
                          : photo.url
                      }
                      alt={photo.caption}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="p-3.5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-bold text-espresso truncate">
                        {photo.caption}
                      </p>
                      {photo.originalUrl && (
                        <button
                          type="button"
                          onClick={() =>
                            setShowOriginalId(
                              showingOriginal ? null : photo.id
                            )
                          }
                          className="text-[11px] font-semibold text-navy hover:underline cursor-pointer shrink-0"
                        >
                          {showingOriginal
                            ? "View Watermarked"
                            : "View Original"}
                        </button>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-espresso-muted">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {formatCaptureTimestamp(photo.capturedAt)}
                      </span>
                      {photo.gps ? (
                        <span className="inline-flex items-center gap-1 text-success font-medium">
                          <MapPin className="h-3 w-3" />
                          {photo.gps.lat.toFixed(4)}, {photo.gps.lng.toFixed(4)}{" "}
                          (±{photo.gps.accuracyMeters ?? 15}m)
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-warning">
                          <AlertTriangle className="h-3 w-3" />
                          No GPS tag
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-beige">
                      <button
                        type="button"
                        onClick={() => {
                          setRetakeTargetId(photo.id);
                          setCaption(photo.caption);
                          if (cameraStatus !== "active") {
                            startCamera();
                          }
                        }}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-navy hover:underline cursor-pointer"
                      >
                        <RefreshCw className="h-3 w-3" />
                        Retake
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onChange(photos.filter((p) => p.id !== photo.id))
                        }
                        className="inline-flex items-center gap-1 text-xs font-semibold text-danger hover:underline cursor-pointer"
                      >
                        <Trash2 className="h-3 w-3" />
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
