
import { h, render, useState, useEffect } from 'https://unpkg.com/preact@latest?module';
import { hooks } from 'https://unpkg.com/preact@latest/hooks/dist/hooks.module.js?module';

const { useState: useStateHook, useEffect: useEffectHook } = hooks;

const CountdownTimer = ({ shop, productId }) => {
    const [timerData, setTimerData] = useStateHook(null);
    const [timeLeft, setTimeLeft] = useStateHook(null);
    const [loading, setLoading] = useStateHook(true);

    useEffectHook(() => {
        async function fetchTimer() {
            try {
                // Ensure we hit the app proxy or public URL. 
                // Since we don't have App Proxy set up in toml yet, we might need to hit the app URL directly.
                // For this test, we will assume the app is running and accessible (CORS might be an issue if not proxied).
                // Ideally use App Proxy: /apps/countdown/api/active-timer...
                
                // FALLBACK: using the `window.shopify.app_url` if we injected it, or just direct fetch to the backend 
                // if we allow CORS. 
                // Let's assume we use an App Proxy path `/apps/helixo-timer`. 
                // We need to configure it in toml. 
                
                // For MVP without proxy config step yet: allow CORS in backend and fetch from absolute URL if known?
                // Harder to know absolute URL dynamically here without injecting it.
                // BETTER: We'll add the App Proxy config to `shopify.app.toml` in next step.
                
                const response = await fetch(`/apps/helixo-timer/active-timer?shop=${shop}&productId=${productId}`);
                if (response.ok) {
                    const data = await response.json();
                    setTimerData(data);
                }
            } catch (err) {
                console.error("Error fetching timer:", err);
            } finally {
                setLoading(false);
            }
        }
        fetchTimer();
    }, [shop, productId]);

    useEffectHook(() => {
        if (!timerData) return;
        
        const interval = setInterval(() => {
            const now = new Date().getTime();
            const end = new Date(timerData.endDate).getTime();
            const distance = end - now;

            if (distance < 0) {
                clearInterval(interval);
                setTimeLeft(null);
                return;
            }

            setTimeLeft({
                days: Math.floor(distance / (1000 * 60 * 60 * 24)),
                hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
                minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
                seconds: Math.floor((distance % (1000 * 60)) / 1000),
                totalSeconds: distance / 1000
            });
        }, 1000);

        return () => clearInterval(interval);
    }, [timerData]);

    if (loading) return null;
    if (!timerData || !timeLeft) return null;

    const { settings } = timerData;
    const isUrgent = timeLeft.totalSeconds < (settings.urgencyThreshold * 60);

    const style = {
        color: settings.textColor,
        backgroundColor: settings.backgroundColor,
    };
    
    // Apply urgency styles if needed (override BG or add border?)
    const containerClass = `helixo-countdown-app ${isUrgent ? 'urgent' : ''}`;

    return h('div', { className: containerClass, style: style }, [
        h('div', { className: 'countdown-title' }, settings.description),
        h('div', { className: 'countdown-container' }, [
            h(TimeBlock, { value: timeLeft.days, label: 'Days', color: settings.textColor }),
            h(TimeBlock, { value: timeLeft.hours, label: 'Hours', color: settings.textColor }),
            h(TimeBlock, { value: timeLeft.minutes, label: 'Mins', color: settings.textColor }),
            h(TimeBlock, { value: timeLeft.seconds, label: 'Secs', color: settings.textColor })
        ])
    ]);
};

const TimeBlock = ({ value, label, color }) => {
    return h('div', { className: 'time-block' }, [
        h('div', { className: 'time-value', style: { borderColor: color, border: `2px solid ${color}20` } }, 
            String(value).padStart(2, '0')
        ),
        h('div', { className: 'time-label' }, label)
    ]);
};

// Mount
const root = document.getElementById('helixo-countdown-root');
if (root) {
    const parent = root.closest('.helixo-countdown-app');
    const shop = parent.dataset.shop;
    const productId = parent.dataset.productId;
    
    render(h(CountdownTimer, { shop, productId }), root);
}
