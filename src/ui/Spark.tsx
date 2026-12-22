import { useState } from 'react';
import styles from './Spark.module.css';

const ANGLES = [-62, -38, -14, 12, 36, 60];

/** The logo. Like the real Eoka, it throws sparks when you pull the trigger. */
export function Spark() {
  const [shots, setShots] = useState(0);
  return (
    <span
      className={styles.gun}
      onPointerDown={() => {
        setShots(shots + 1);
      }}
    >
      <svg viewBox="0 0 40 26" width="40" height="26" aria-hidden="true">
        <path d="M5 8h12l-3.5 17H3z" fill="#a56c3c" />
        <rect x="16" y="6" width="22" height="7" rx="1" fill="#9aa5aa" />
        <rect x="8" y="3" width="11" height="11" rx="1.5" fill="#c3ccd0" />
        <rect x="24" y="5" width="4" height="9" fill="var(--accent)" />
      </svg>
      {shots > 0 && (
        <span key={shots} className={styles.sparks} aria-hidden="true">
          {ANGLES.map((angle) => (
            <i key={angle} style={{ rotate: `${String(angle)}deg` }} />
          ))}
        </span>
      )}
    </span>
  );
}
