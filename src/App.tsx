import React, { useState, useEffect, useCallback } from "react";

// 画面遷移の定義
type Step = "INPUT" | "TIMER" | "SUCCESS" | "RESULT";

interface HistoryItem {
    id: string;
    name: string;
    price: number;
    calories: number;
    date: string;
}

export default function App() {
    // --- 状態管理 ---
    const [step, setStep] = useState<Step>("INPUT");

    // 入力フォーム
    const [name, setName] = useState("");
    const [price, setPrice] = useState<number | "">("");
    const [calories, setCalories] = useState<number | "">("");

    // タイマー（90秒）
    const [timeLeft, setTimeLeft] = useState(90);
    const [isTimerActive, setIsTimerActive] = useState(false);

    // localStorage
    const [history, setHistory] = useState<HistoryItem[]>(() => {
        const saved = localStorage.getItem("tinyoku_history");
        return saved ? JSON.parse(saved) : [];
    });

        const handleSuccess = useCallback(() => {
        const newItem: HistoryItem = {
          id: crypto.randomUUID(),
          name,
          price: price === '' ? 0 : price,
          calories: calories === '' ? 0 : calories,
          date: new Date().toLocaleDateString(),
        };
        setHistory((prevHistory) => {
          const updatedHistory = [newItem, ...prevHistory];
          localStorage.setItem('tinyoku_history', JSON.stringify(updatedHistory));
          return updatedHistory;
        });
        
        setStep('SUCCESS');
      }, [name, price, calories]);
    
      useEffect(() => {
        let timer: ReturnType<typeof setInterval>;
    
        if (isTimerActive) {
          timer = setInterval(() => {
            setTimeLeft((prev) => {
              const nextTime = prev - 1;
    
              if (nextTime <= 0) {
                clearInterval(timer);
                setIsTimerActive(false);
                handleSuccess();
                return 90;
              }
    
              return nextTime;
            });
          }, 1000);
        }
    
        return () => {
          if (timer) clearInterval(timer);
        };
      }, [isTimerActive, handleSuccess]);

    // --- ロジック ---
    const startTimer = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name) return;
        setTimeLeft(90);
        setIsTimerActive(true);
        setStep("TIMER");
    };


    const resetForm = () => {
        setName("");
        setPrice("");
        setCalories("");
        setStep("INPUT");
    };

    // 累計の計算
    const totalSavedPrice = history.reduce((sum, item) => sum + item.price, 0);
    const totalSavedCalories = history.reduce(
        (sum, item) => sum + item.calories,
        0,
    );

    // React.CSSProperties を指定して型安全に
    const styles: Record<string, React.CSSProperties> = {
        container: {
            backgroundColor: "#121212",
            color: "#FFFFFF",
            minHeight: "100vh",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: "sans-serif",
            padding: "20px",
            boxSizing: "border-box",
        },
        card: {
            backgroundColor: "#1E1E1E",
            border: "2px solid #FFD700",
            borderRadius: "12px",
            padding: "30px",
            width: "100%",
            maxWidth: "450px",
            boxShadow: "0 8px 24px rgba(0,0,0,0.5)",
            textAlign: "center",
        },
        title: {
            fontSize: "24px",
            fontWeight: "bold",
            marginBottom: "20px",
            color: "#FFD700",
            letterSpacing: "1px",
            textAlign: "center",
        },
        subtitle: {
            fontSize: "14px",
            color: "#A0A0A0",
            marginBottom: "20px",
            lineHeight: "1.6",
        },
        formGroup: {
            marginBottom: "20px",
            textAlign: "left",
        },
        label: {
            display: "block",
            fontSize: "14px",
            fontWeight: "bold",
            marginBottom: "8px",
            color: "#E0E0E0",
        },
        input: {
            width: "100%",
            padding: "12px",
            fontSize: "16px",
            backgroundColor: "#2D2D2D",
            border: "2px solid #555555",
            borderRadius: "6px",
            color: "#FFFFFF",
            boxSizing: "border-box",
            outline: "none",
        },
        buttonPrimary: {
            width: "100%",
            padding: "14px",
            fontSize: "16px",
            fontWeight: "bold",
            backgroundColor: "#FFD700",
            color: "#000000",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer",
            marginTop: "10px",
            transition: "background-color 0.2s",
        },
        buttonSecondary: {
            width: "100%",
            padding: "12px",
            fontSize: "14px",
            backgroundColor: "transparent",
            color: "#FFD700",
            border: "2px solid #FFD700",
            borderRadius: "6px",
            cursor: "pointer",
            marginTop: "15px",
        },
        timerText: {
            fontSize: "64px",
            fontWeight: "bold",
            color: "#FF3B30",
            margin: "30px 0",
            fontFamily: "monospace",
        },
        statGrid: {
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "15px",
            margin: "20px 0",
        },
        statBox: {
            backgroundColor: "#2D2D2D",
            padding: "15px",
            borderRadius: "8px",
            border: "1px solid #444",
        },
        statNum: {
            fontSize: "22px",
            fontWeight: "bold",
            color: "#00FF66",
        },
    };

    return (
        <div style={styles.container}>
            <div style={styles.card}>
                {step === "INPUT" && (
                    <form onSubmit={startTimer}>
                        <h1 style={styles.title}>禁欲タイマー</h1>
                        <p style={styles.subtitle}>
                            人間の衝動的な欲望は<b>90秒</b>
                            で消えると言われています。
                            <br />
                            あなたはそれに打ち克つためにここに来ました。
                            <br />
                            1日の消費カロリーは男性で2,250〜3,150kcal、女性で約1,400〜2,000
                            kcalであることを頭に入れながら入力しましょう！
                        </p>

                        <div style={styles.formGroup}>
                            <label style={styles.label}>
                                食べたいもの・飲みたいもの *
                            </label>
                            <input
                                type="text"
                                placeholder="例: ポテトチップス、タピオカ"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                style={styles.input}
                                required
                            />
                        </div>

                        <div style={styles.formGroup}>
                            <label style={styles.label}>金額 (円)</label>
                            <input
                                type="number"
                                placeholder="例: 450"
                                value={price}
                                onChange={(e) =>
                                    setPrice(
                                        e.target.value === ""
                                            ? ""
                                            : Number(e.target.value),
                                    )
                                }
                                style={styles.input}
                                min="0"
                            />
                        </div>

                        <div style={styles.formGroup}>
                            <label style={styles.label}>カロリー (kcal)</label>
                            <input
                                type="number"
                                placeholder="例: 380"
                                value={calories}
                                onChange={(e) =>
                                    setCalories(
                                        e.target.value === ""
                                            ? ""
                                            : Number(e.target.value),
                                    )
                                }
                                style={styles.input}
                                min="0"
                            />
                        </div>

                        <button type="submit" style={styles.buttonPrimary}>
                            90秒の試練に挑む
                        </button>

                        {history.length > 0 && (
                            <button
                                type="button"
                                onClick={() => setStep("RESULT")}
                                style={styles.buttonSecondary}
                            >
                                これまでの戦績を見る
                            </button>
                        )}
                    </form>
                )}

                {step === "TIMER" && (
                    <div>
                        <h1 style={styles.title}>衝動を逃がし中...</h1>
                        <p style={styles.subtitle}>
                            目をつぶって深呼吸をしましょう。<br />
                            あなたの<b>「{name}」</b>への渇望はすぐに静まるはずです。
                        </p>

                        <div style={styles.timerText}>
                            {timeLeft}{" "}
                            <span style={{ fontSize: "24px" }}>秒</span>
                        </div>

                        <button
                            onClick={() => {
                                setIsTimerActive(false);
                                resetForm();
                            }}
                            style={{
                                ...styles.buttonSecondary,
                                borderColor: "#FF3B30",
                                color: "#FF3B30",
                            }}
                        >
                            誘惑に負けました（リセット）
                        </button>
                    </div>
                )}

                {step === "SUCCESS" && (
                    <div>
                        <h1 style={{ ...styles.title, color: "#00FF66" }}>
                            完全勝利！
                        </h1>
                        <p style={styles.subtitle}>
                            90秒が経過し、脳の衝動システムが落ち着きました。
                        </p>

                        <div
                            style={{
                                margin: "25px 0",
                                fontSize: "18px",
                                lineHeight: "2",
                            }}
                        >
                            <div>
                                防いだ出費:{" "}
                                <b style={{ color: "#00FF66" }}>
                                    {price || 0} 円
                                </b>
                            </div>
                            <div>
                                回避したカロリー:{" "}
                                <b style={{ color: "#00FF66" }}>
                                    {calories || 0} kcal
                                </b>
                            </div>
                        </div>

                        <button
                            onClick={() => setStep("RESULT")}
                            style={styles.buttonPrimary}
                        >
                            累計の貯蓄・節約実績を見る →
                        </button>
                    </div>
                )}

                {step === "RESULT" && (
                    <div>
                        <h1 style={styles.title}>これまでの禁欲の成果</h1>
                        <p style={styles.subtitle}>
                            あなたがこれまでの衝動を乗りこなした証です。
                        </p>

                        <div style={styles.statGrid}>
                            <div style={styles.statBox}>
                                <div
                                    style={{
                                        fontSize: "12px",
                                        color: "#AAA",
                                        marginBottom: "5px",
                                    }}
                                >
                                    累計節約金額
                                </div>
                                <div style={styles.statNum}>
                                    {totalSavedPrice}{" "}
                                    <span style={{ fontSize: "12px" }}>円</span>
                                </div>
                            </div>
                            <div style={styles.statBox}>
                                <div
                                    style={{
                                        fontSize: "12px",
                                        color: "#AAA",
                                        marginBottom: "5px",
                                    }}
                                >
                                    累計セーブカロリー
                                </div>
                                <div style={styles.statNum}>
                                    {totalSavedCalories}{" "}
                                    <span style={{ fontSize: "12px" }}>
                                        kcal
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div
                            style={{
                                textAlign: "left",
                                marginTop: "20px",
                                maxHeight: "150px",
                                overflowY: "auto",
                            }}
                        >
                            <div
                                style={{
                                    fontSize: "14px",
                                    fontWeight: "bold",
                                    marginBottom: "8px",
                                    color: "#FFD700",
                                }}
                            >
                                我慢した歴史:
                            </div>
                            {history.length === 0 ? (
                                <p style={{ fontSize: "12px", color: "#666" }}>
                                    まだ記録はありません。
                                </p>
                            ) : (
                                <ul
                                    style={{
                                        paddingLeft: "20px",
                                        margin: 0,
                                        fontSize: "13px",
                                        color: "#E0E0E0",
                                        lineHeight: "1.8",
                                    }}
                                >
                                    {history.map((item) => (
                                        <li key={item.id}>
                                            {item.date}: {item.name} (
                                            {item.price}円 / {item.calories}
                                            kcal)
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>

                        <button
                            onClick={resetForm}
                            style={styles.buttonPrimary}
                        >
                            トップに戻る
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
