import { useCallback, useEffect, useRef, useState } from "react";
import { createBlobUrl, revokeBlobUrl } from "@utils/audio";

/**
 * 管理模型 Worker、下载进度和语音生成。
 * 模型只初始化一次；生成结果与试听共用同一个请求队列。
 */
export function useAudioGenerator(isCompatible, onSuccess, onError, onInfo) {
  const [status, setStatus] = useState("loading");
  const [progressItems, setProgressItems] = useState([]);
  const [output, setOutput] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [attempt, setAttempt] = useState(0);

  const workerRef = useRef(null);
  const outputRef = useRef(null);
  const pendingRef = useRef(null);
  const callbacksRef = useRef({ onSuccess, onError, onInfo });
  callbacksRef.current = { onSuccess, onError, onInfo };

  useEffect(() => {
    if (!isCompatible) return undefined;

    setStatus("loading");
    setProgressItems([]);
    setGenerating(false);

    let currentWorker;
    try {
      currentWorker = new Worker(new URL("../worker.js", import.meta.url), {
        type: "module",
      });
    } catch (error) {
      console.error("Worker 初始化失败:", error);
      setStatus("error");
      callbacksRef.current.onError?.("本地推理线程未能启动，请刷新页面重试");
      return undefined;
    }

    workerRef.current = currentWorker;

    const upsertProgress = (item) => {
      setProgressItems((previous) => {
        const exists = previous.some(
          (entry) => entry.file === item.file && entry.name === item.name
        );
        if (exists) {
          return previous.map((entry) =>
            entry.file === item.file && entry.name === item.name
              ? { ...entry, ...item }
              : entry
          );
        }
        return [...previous, item];
      });
    };

    currentWorker.onmessage = (event) => {
      const message = event.data;
      switch (message.status) {
        case "initiate":
          upsertProgress(message);
          break;
        case "progress":
          upsertProgress(message);
          break;
        case "done":
          setProgressItems((previous) =>
            previous.map((entry) =>
              entry.file === message.file && entry.name === message.name
                ? { ...entry, progress: 100 }
                : entry
            )
          );
          break;
        case "ready":
          setStatus("ready");
          callbacksRef.current.onSuccess?.("本地模型已就绪");
          break;
        case "complete": {
          setGenerating(false);
          const pending = pendingRef.current;
          pendingRef.current = null;
          try {
            if (pending?.mode === "preview") {
              const previewUrl = createBlobUrl(message.output);
              pending.onComplete?.(previewUrl);
            } else {
              const blobUrl = createBlobUrl(message.output);
              if (outputRef.current) revokeBlobUrl(outputRef.current);
              outputRef.current = blobUrl;
              setOutput(blobUrl);
              if (pending?.onComplete) pending.onComplete(blobUrl);
              callbacksRef.current.onSuccess?.("语音合成完成");
            }
          } catch (error) {
            console.error("创建音频失败:", error);
            callbacksRef.current.onError?.("音频已生成，但无法播放或下载");
          }
          break;
        }
        case "error": {
          const pending = pendingRef.current;
          pendingRef.current = null;
          setGenerating(false);
          if (message.stage === "model") setStatus("error");
          if (pending?.mode === "preview") pending.onError?.();
          const detail = message.error || "语音合成失败，请重试";
          callbacksRef.current.onError?.(detail);
          break;
        }
        default:
          break;
      }
    };

    currentWorker.onerror = (event) => {
      console.error("Worker 错误:", event);
      pendingRef.current = null;
      setGenerating(false);
      setStatus("error");
      callbacksRef.current.onError?.("本地推理线程已中断，请重新加载模型");
    };

    return () => {
      currentWorker.terminate();
      if (workerRef.current === currentWorker) workerRef.current = null;
    };
  }, [isCompatible, attempt]);

  useEffect(
    () => () => {
      if (outputRef.current) revokeBlobUrl(outputRef.current);
    },
    []
  );

  const generateSpeech = useCallback(
    (text, speakerId, options = {}) => {
      const worker = workerRef.current;
      if (!worker) {
        callbacksRef.current.onError?.("推理线程尚未就绪");
        return false;
      }
      if (status === "loading") {
        callbacksRef.current.onInfo?.("模型仍在载入，稍候即可生成");
        return false;
      }
      if (status === "error") {
        callbacksRef.current.onError?.("模型尚未就绪，请重新加载模型");
        return false;
      }
      if (pendingRef.current) {
        callbacksRef.current.onInfo?.("正在生成上一段语音，请稍候");
        return false;
      }

      pendingRef.current = options;
      setGenerating(true);
      worker.postMessage({ text: text.trim(), speaker_id: speakerId });
      return true;
    },
    [status]
  );

  const retry = useCallback(() => setAttempt((value) => value + 1), []);

  return {
    ready: status === "ready",
    status,
    disabled: generating,
    generating,
    progressItems,
    output,
    generateSpeech,
    retry,
  };
}
