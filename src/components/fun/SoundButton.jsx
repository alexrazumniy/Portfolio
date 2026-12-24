import { useEffect, useState } from "react";

// Круглий перемикач звуку для ігор ігрової кімнати. Стан запам'ятовується в каналі.
const SoundButton = ({ channel, label, onChange, className = "", note = false, chip = false, onText = "ON", offText = "OFF" }) => {
  const [on, setOn] = useState(channel.isOn());
  useEffect(() => channel.onChange(setOn), [channel]);
  const toggle = () => {
    const v = !channel.isOn();
    channel.unlock();
    channel.setOn(v);
    setOn(v);
    if (onChange) onChange(v);
    if (v) channel.tone({ f0: 880, dur: 0.08, type: "triangle", vol: 0.1 });
  };
  return (
    <button type="button" className={`${chip ? "gchip" : "gsound"}${on ? "" : " is-off"} ${className}`} onClick={toggle} aria-pressed={on} aria-label={label} title={label}>
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
        {note ? (
          <>
            <path d="M9 17V5l10-2v12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
            <circle cx="6.5" cy="17.5" r="3" fill="currentColor" /><circle cx="16.5" cy="15.5" r="3" fill="currentColor" />
            {!on && <path d="M3 21L21 3" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />}
          </>
        ) : (
          <>
        <path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor" />
        {on ? (
          <path d="M16 8.5a5 5 0 0 1 0 7M18.6 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        ) : (
          <path d="M16 9l5 6M21 9l-5 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        )}
          </>
        )}
      </svg>
      {chip && <span className="gchip__txt">{label}<em>{on ? onText : offText}</em></span>}
    </button>
  );
};

export default SoundButton;
