import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import PropTypes from "prop-types";
import {
  Download,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  Volume2,
} from "lucide-react";

const BAR_COUNT = 72;
const SPEEDS = [1, 1.25, 1.5, 0.75];

function previewPeaks(seed) {
  let hash = 2166136261;
  for (let index = 0; index < seed.length; index += 1) {
    hash = Math.imul(hash ^ seed.charCodeAt(index), 16777619);
  }

  return Array.from({ length: BAR_COUNT }, (_, index) => {
    const position = index / (BAR_COUNT - 1);
    const envelope =
      Math.sin(Math.PI * Math.min(1, position * 1.12)) ** 0.62 *
      (0.72 + 0.28 * Math.sin(position * 17 + hash));
    const syllables =
      0.54 +
      0.24 * Math.sin(index * 0.82 + hash) +
      0.14 * Math.sin(index * 1.71 + 0.6) +
      0.08 * Math.sin(index * 3.13 + hash * 0.01);
    const pause =
      (index > 20 && index < 24) || (index > 47 && index < 50) ? 0.16 : 1;
    return Math.max(0.08, Math.min(1, envelope * syllables * pause));
  });
}

function formatTime(seconds, precise = false) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const minutes = Math.floor(seconds / 60);
  if (precise) {
    const remaining = (seconds % 60).toFixed(1).padStart(4, "0");
    return `${minutes}:${remaining}`;
  }
  const remaining = Math.floor(seconds % 60);
  return `${minutes}:${String(remaining).padStart(2, "0")}`;
}

/**
 * 单音轨播放器。播放头、原生滑杆、时间显示与下载始终指向同一份音频。
 */
const AudioPlayer = ({
  audioUrl,
  duration: durationHint,
  playToken,
  sourceLabel,
  sourceDetail,
  previewSeed,
  playDisabled,
}) => {
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(durationHint || 0);
  const [speedIndex, setSpeedIndex] = useState(0);
  const [audioPeaks, setAudioPeaks] = useState(null);
  const [playbackError, setPlaybackError] = useState("");

  const illustrativePeaks = useMemo(
    () => previewPeaks(previewSeed || "voiceforge"),
    [previewSeed]
  );
  const peaks = audioPeaks || illustrativePeaks;
  const progress = duration > 0 ? Math.min(1, currentTime / duration) : 0;
  const progressPercent = progress * 100;
  const preciseTime = duration > 0 && duration < 10;

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return undefined;

    const onTimeUpdate = () => setCurrentTime(audio.currentTime || 0);
    const onLoaded = () => {
      if (Number.isFinite(audio.duration)) setDuration(audio.duration);
    };
    const onPlay = () => {
      setIsPlaying(true);
      setPlaybackError("");
    };
    const onPause = () => setIsPlaying(false);
    const onEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
    };
    const onError = () => {
      setIsPlaying(false);
      setPlaybackError("音频无法播放，请重新生成或重新试听");
    };

    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("loadedmetadata", onLoaded);
    audio.addEventListener("durationchange", onLoaded);
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("ended", onEnded);
    audio.addEventListener("error", onError);
    return () => {
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("loadedmetadata", onLoaded);
      audio.removeEventListener("durationchange", onLoaded);
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("ended", onEnded);
      audio.removeEventListener("error", onError);
    };
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    setIsPlaying(false);
    setCurrentTime(0);
    setAudioPeaks(null);
    setPlaybackError("");
    setDuration(durationHint || 0);

    if (!audioUrl) {
      audio.removeAttribute("src");
      audio.load();
      return;
    }

    audio.src = audioUrl;
    audio.load();
    audio
      .play()
      .then(() => setIsPlaying(true))
      .catch(() => setIsPlaying(false));
  }, [audioUrl, playToken, durationHint]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.playbackRate = SPEEDS[speedIndex];
  }, [speedIndex]);

  useEffect(() => {
    if (!audioUrl) return undefined;
    let cancelled = false;
    let context;
    const readPeaks = async () => {
      try {
        const response = await fetch(audioUrl);
        if (!response.ok) return;
        const buffer = await response.arrayBuffer();
        const AudioContextClass =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        context = new AudioContextClass();
        const decoded = await context.decodeAudioData(buffer.slice(0));
        const channel = decoded.getChannelData(0);
        const binSize = Math.max(1, Math.floor(channel.length / BAR_COUNT));
        const values = Array.from({ length: BAR_COUNT }, (_, index) => {
          let peak = 0;
          const start = index * binSize;
          const end = Math.min(channel.length, start + binSize);
          for (let cursor = start; cursor < end; cursor += 1) {
            peak = Math.max(peak, Math.abs(channel[cursor]));
          }
          return peak;
        });
        const max = Math.max(...values, 0.001);
        if (!cancelled) {
          setAudioPeaks(
            values.map((value) => Math.max(0.07, Math.min(1, value / max)))
          );
        }
      } catch {
        if (!cancelled) setAudioPeaks(null);
      } finally {
        if (context) context.close().catch(() => {});
      }
    };
    readPeaks();
    return () => {
      cancelled = true;
    };
  }, [audioUrl]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audioUrl || !playToken || !audio) return;
    audio.currentTime = 0;
    audio
      .play()
      .then(() => setIsPlaying(true))
      .catch(() => setIsPlaying(false));
  }, [audioUrl, playToken]);

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !audioUrl) return;
    if (audio.paused) {
      if (audio.ended || audio.currentTime >= duration - 0.03) {
        audio.currentTime = 0;
      }
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setPlaybackError("浏览器阻止了播放，请再点一次"));
    } else {
      audio.pause();
    }
  }, [audioUrl, duration]);

  const seek = (event) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(duration) || duration <= 0) return;
    const nextTime = (Number(event.target.value) / 100) * duration;
    audio.currentTime = Math.min(nextTime, Math.max(0, duration - 0.01));
    setCurrentTime(nextTime);
  };

  const restart = () => {
    const audio = audioRef.current;
    if (!audio || !audioUrl) return;
    audio.currentTime = 0;
    setCurrentTime(0);
  };

  const download = () => {
    if (!audioUrl) return;
    const link = document.createElement("a");
    link.href = audioUrl;
    link.download = `voiceforge-${Date.now()}.wav`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <section className="track-panel" aria-labelledby="track-title">
      <div className="panel-heading">
        <div className="panel-title-group">
          <span className="panel-index" aria-hidden="true">
            A1
          </span>
          <div>
            <h2 id="track-title">音轨</h2>
            <p>{sourceDetail || "选择音色，写下脚本，然后开始合成"}</p>
          </div>
        </div>
        <span
          className={`source-badge ${audioUrl ? "source-ready" : "source-draft"}`}
        >
          <span className="status-dot" aria-hidden="true" />
          {sourceLabel}
        </span>
      </div>

      <div className="track-body">
        {!audioUrl && (
          <div className="track-watermark" aria-hidden="true">
            <Volume2 size={22} strokeWidth={1.5} />
            <p>波形预览</p>
            <span>生成后替换为音频的真实振幅</span>
          </div>
        )}

        <div
          className={`waveform ${audioUrl ? "has-audio" : "is-preview"}`}
          role="img"
          aria-label={
            audioUrl
              ? `音频波形，已播放 ${Math.round(progressPercent)}%`
              : "脚本波形预览，生成后显示真实音频振幅"
          }
        >
          <div className="wave-bars" aria-hidden="true">
            {peaks.map((level, index) => (
              <span
                className={`wave-bar ${index / BAR_COUNT <= progress ? "is-played" : ""} ${
                  index / BAR_COUNT > 0.82 ? "is-coral" : ""
                }`}
                key={index}
                style={{
                  height: `${Math.round(6 + level * 94)}%`,
                  "--delay": `${Math.min(index, 48) * 5}ms`,
                }}
              />
            ))}
          </div>
          {audioUrl && (
            <div
              className="playhead"
              style={{ "--position": `${progressPercent}%` }}
              aria-hidden="true"
            >
              <span />
            </div>
          )}
        </div>

        <div className="wave-ruler" aria-hidden="true">
          {[0, 25, 50, 75, 100].map((mark) => (
            <span key={mark}>
              {duration > 0
                ? formatTime((duration * mark) / 100, preciseTime)
                : `${mark}%`}
            </span>
          ))}
        </div>

        <label className="seek-control">
          <span className="visually-hidden">播放位置</span>
          <input
            type="range"
            min="0"
            max="100"
            step="0.1"
            value={progressPercent}
            onChange={seek}
            disabled={!audioUrl || !duration}
            style={{ "--seek": `${progressPercent}%` }}
            aria-valuetext={`${formatTime(currentTime, preciseTime)}，共 ${formatTime(duration, preciseTime)}`}
          />
        </label>

        <div className="transport">
          <div className="transport-primary">
            <button
              type="button"
              className="play-button"
              onClick={togglePlay}
              disabled={!audioUrl || playDisabled}
              aria-label={isPlaying ? "暂停播放" : "播放音频"}
            >
              {playDisabled ? (
                <Loader2 size={20} className="spin" aria-hidden="true" />
              ) : isPlaying ? (
                <Pause size={20} fill="currentColor" aria-hidden="true" />
              ) : (
                <Play
                  size={20}
                  fill="currentColor"
                  className="play-glyph"
                  aria-hidden="true"
                />
              )}
            </button>
            <button
              type="button"
              className="icon-button"
              onClick={restart}
              disabled={!audioUrl}
              aria-label="回到开头"
            >
              <RotateCcw size={17} aria-hidden="true" />
            </button>
            <div className="time-readout" aria-live="off">
              <span>{formatTime(currentTime, preciseTime)}</span>
              <span className="time-divider">/</span>
              <span>{formatTime(duration, preciseTime)}</span>
            </div>
          </div>
          <div className="transport-secondary">
            <button
              type="button"
              className="text-button"
              onClick={() =>
                setSpeedIndex((index) => (index + 1) % SPEEDS.length)
              }
              aria-label={`播放速度 ${SPEEDS[speedIndex]} 倍，点击切换`}
            >
              {SPEEDS[speedIndex]}×
            </button>
            <button
              type="button"
              className="download-button"
              onClick={download}
              disabled={!audioUrl}
            >
              <Download size={16} aria-hidden="true" />
              下载 WAV
            </button>
          </div>
        </div>

        {playbackError && (
          <p className="track-message" role="status">
            {playbackError}
          </p>
        )}
      </div>
      <audio ref={audioRef} preload="metadata" />
    </section>
  );
};

AudioPlayer.propTypes = {
  audioUrl: PropTypes.string,
  duration: PropTypes.number,
  playToken: PropTypes.number,
  sourceLabel: PropTypes.string,
  sourceDetail: PropTypes.string,
  previewSeed: PropTypes.string,
  playDisabled: PropTypes.bool,
};

AudioPlayer.defaultProps = {
  audioUrl: null,
  duration: 0,
  playToken: 0,
  sourceLabel: "脚本预览",
  sourceDetail: "选择音色，写下脚本，然后开始合成",
  previewSeed: "",
  playDisabled: false,
};

export default AudioPlayer;
