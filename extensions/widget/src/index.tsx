import { h, render } from 'preact';
import { useState, useEffect } from 'preact/hooks';

// Shopify-injected globals
const shop = (window as any).Shopify?.shop || "ente-stores.myshopify.com";
const BLOCK_SETTINGS = (window as any).TIMER_BLOCK_SETTINGS || {};
const rootDiv = document.querySelector('[id^="countdown-timer-root"]') as HTMLElement;

let sectionId = null;
if (rootDiv) {
  const match = rootDiv.id.match(/^countdown-timer-root-?(.*)$/);
  sectionId = match && match[1] ? match[1] : 'default';
}

const blockSettingTimerId = (sectionId && BLOCK_SETTINGS[sectionId]?.timer_id) || "";
const API_URL = `https://89b49023087b.ngrok-free.app/api/timers?storeId=${shop}`;

function TimerWidget({ timerId }: { timerId: string }) {
  const [timers, setTimers] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    fetch(API_URL, { headers: { 'ngrok-skip-browser-warning': 'true' } })
      .then(r => r.json())
      .then(data => setTimers(data?.data || []))
      .catch(() => setError("Could not fetch timers"));

    const i = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(i);
  }, []);

  if (error) return <div style={{ color: 'red', padding: 8 }}>{error}</div>;
  if (!timers.length) return null;

  const activeTimers = timers.filter(timer => {
    try {
      return new Date(timer.end).getTime() > now.getTime();
    } catch {
      return false;
    }
  });

  let timer: any = null;
  if (timerId && timerId.trim()) {
    timer = activeTimers.find(t => t._id === timerId.trim());
    if (!timer) {
      return (
        <div style={{ color: 'red', background: '#fee', padding: 8, borderRadius: 4 }}>
          Timer with ID <code>{timerId}</code> not found or inactive.
        </div>
      );
    }
  } else {
    if (activeTimers.length) {
      activeTimers.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      timer = activeTimers[0];
    }
    if (!timer) return null;
  }

  const end = new Date(timer.end);
  const diff = end.getTime() - now.getTime();
  if (diff <= 0) return null;

  const hours = Math.floor(diff / 1000 / 3600);
  const minutes = Math.floor((diff / 1000 % 3600) / 60);
  const seconds = Math.floor((diff / 1000) % 60);
  const isUrgent = diff <= 5 * 60 * 1000;
  const urgencyType = (timer.urgencyType || "").toLowerCase();

  return (
    <div
      style={{
        ...(isUrgent && urgencyType === "notification banner"
          ? {
              background: "#ff3333",
              color: "#fff",
              boxShadow: "0 0 24px 2px #e63946",
              border: "2px solid #fff"
            }
          : isUrgent && urgencyType === "color pulse"
            ? {
                background: timer.color || "#111",
                animation: "pulse-bg 1s infinite alternate",
                border: "2px solid #ff9800"
              }
            : {
                background: timer.color || "#111"
              }
        ),
        padding: "1em",
        borderRadius: 8,
        fontSize:
          timer.size === "Large" ? "2em"
          : timer.size === "Small" ? "1em"
          : "1.4em",
        textAlign: "center",
        margin: "0 auto",
        maxWidth: 480,
        position: timer.position === "Top" ? "relative" : "fixed",
        top: timer.position === "Top" ? 0 : undefined,
        bottom: timer.position === "Bottom" ? 0 : undefined,
        left: 0,
        right: 0,
        zIndex: 9999
      }}
    >
      <strong>{timer.name}</strong><br />
      <span>{timer.description}</span><br />
      <span>{hours}h {minutes}m {seconds}s left</span>

      {isUrgent && urgencyType === "color pulse" && (
        <span style={{
          display: "inline-block", marginLeft: "1em",
          color: "#fff", fontWeight: 700,
          animation: "pulse-text 1s infinite alternate"
        }}>⏰ Hurry! Offer ends soon!</span>
      )}

      {isUrgent && urgencyType === "notification banner" && (
        <div
          style={{
            background: "#fff", color: "#d7263d",
            padding: "0.6em 1.2em",
            borderRadius: 18,
            fontSize: "1.1em",
            boxShadow: "0 2px 16px 0 #ffb6b9",
            marginTop: 12,
            display: "inline-block",
            fontWeight: 700,
            letterSpacing: 1.2
          }}
          role="alert"
        >
          <span style={{ marginRight: 7 }}>🚨</span>
          Last chance! This promo is about to expire!
        </div>
      )}

      <style>
        {`
          @keyframes pulse-bg {
            from { box-shadow: 0 0 0 #ff9800, 0 0 0 #ff9800; }
            to { box-shadow: 0 0 28px 4px #ff9800, 0 0 18px 2px #ffd600; }
          }
          @keyframes pulse-text {
            from { opacity: 1; }
            to { opacity: 0.6; transform: scale(1.07);}
          }
        `}
      </style>
    </div>
  );
}

if (rootDiv && sectionId) {
  render(<TimerWidget timerId={blockSettingTimerId} />, rootDiv);
}
