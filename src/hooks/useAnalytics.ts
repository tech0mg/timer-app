import { event } from "../lib/gtag";

// GA4イベント送信の使用例
export const trackButtonClick = (buttonName: string) => {
    event("click", {
        event_category: "engagement",
        event_label: buttonName,
    });
};

export const trackTimerStart = () => {
    event("timer_start", {
        event_category: "timer",
        event_label: "start_button",
    });
};

export const trackTimerStop = (duration: number) => {
    event("timer_stop", {
        event_category: "timer",
        event_label: "stop_button",
        value: duration,
    });
};

// 使用例：
// import { trackButtonClick, trackTimerStart } from '../hooks/useAnalytics'
//
// const handleClick = () => {
//   trackButtonClick('main_cta')
//   // その他の処理
// }
//
// const handleTimerStart = () => {
//   trackTimerStart()
//   // タイマー開始処理
// }
