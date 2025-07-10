// Google Analytics設定
export const GA_TRACKING_ID = process.env.NEXT_PUBLIC_GA_ID || "";

// GAが有効かどうかを確認
export const isProduction = process.env.NODE_ENV === "production";

// gtag関数の型定義
declare global {
    interface Window {
        gtag: (
            command: "config" | "event" | "js",
            targetId: string | Date,
            config?: Record<string, unknown>
        ) => void;
    }
}

// ページビューを送信
export const pageview = (url: string) => {
    if (isProduction && GA_TRACKING_ID) {
        window.gtag("config", GA_TRACKING_ID, {
            page_location: url,
        });
    }
};

// イベントを送信
export const event = (
    action: string,
    parameters: {
        event_category?: string;
        event_label?: string;
        value?: number;
    } & Record<string, unknown> = {}
) => {
    if (isProduction && GA_TRACKING_ID) {
        window.gtag("event", action, parameters);
    }
};
