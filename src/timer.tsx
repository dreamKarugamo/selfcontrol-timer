import React, { useState, useEffect, useRef } from "react";

interface CountdownTimerProps {
  initialSeconds?: number;
}

const CountdownTimer: React.FC<CountdownTimerProps> = ({ initialSeconds = 90 }) => {
  const safeInitialSeconds = 
    typeof initialSeconds !== "number" || Number.isNaN(initialSeconds) || initialSeconds < 0
      ? 60
      : initialSeconds;

  // 状態管理
  const [seconds, setSeconds] = useState<number>(safeInitialSeconds);
  const [isActive, setIsActive] = useState<boolean>(false);
  
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // カウントダウンの制御
  useEffect(() => {
    if (isActive) {
      timerRef.current = setInterval(() => {
        setSeconds((prev) => {
          const nextSeconds = prev - 1;

          if (nextSeconds <= 0) {
            if (timerRef.current) clearInterval(timerRef.current);
            setIsActive(false);
            return 0;
          }

          return nextSeconds;
        });
      }, 1000);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive]); // 依存配列から seconds を外し、毎秒Effectが再実行されるのを防ぐ

  const formatTime = (secs: number): string => {
    const currentSecs = Number.isNaN(secs) ? 0 : secs;
    const minutes = Math.floor(currentSecs / 60);
    const remainingSeconds = currentSecs % 60;
    
    return `${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
  };

  // ボタン操作のハンドラー
  const handleStartStop = () => setIsActive(!isActive);

  // リセットハンドラー
  const handleReset = () => {
    setIsActive(false);
    if (timerRef.current) clearInterval(timerRef.current);
    setSeconds(safeInitialSeconds);
  };

  return (
    <div style={{ textAlign: "center", padding: "20px", fontFamily: "sans-serif" }}>
      {/* タイマー表示部分 */}
      <div style={{ fontSize: "48px", fontWeight: "bold", marginBottom: "20px" }}>
        {formatTime(seconds)}
      </div>
      
      {/* 操作ボタン部分 */}
      <div>
        <button 
          onClick={handleStartStop} 
          style={{ marginRight: "10px", padding: "10px 20px", fontSize: "16px", cursor: "pointer" }}
        >
          {isActive ? "一時停止" : "スタート"}
        </button>
        <button 
          onClick={handleReset} 
          style={{ padding: "10px 20px", fontSize: "16px", cursor: "pointer" }}
        >
          リセット
        </button>
      </div>
    </div>
  );
};

export default CountdownTimer;