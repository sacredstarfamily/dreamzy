import { useState } from 'react';

export default function AnimatedLogoCard({ compact = false }: { compact?: boolean }) {
    const [animated, setAnimated] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    return <div className={`hero-art${compact ? ' hero-art-compact' : ''}`}>
        <span className="hero-star one" aria-hidden="true">✦</span>
        <span className="hero-star two" aria-hidden="true">✧</span>
        <span className="hero-star three" aria-hidden="true">✦</span>
        <div className="dream-scene" aria-hidden="true">
            {animated ? <>
                <img className="dream-scene-sheep" src="/sheep.gif" alt="" width="800" height="600" />
                <img className="dream-scene-sleeper" src="/sleepingperson.png" alt="" width="1200" height="675" />
            </> : <img className="dream-scene-logo" src="/dreamzy.png" alt="" width="350" height="350" />}
        </div>
        <button type="button" className="animation-toggle" onClick={() => setAnimated(value => !value)} aria-label={animated ? 'Hide dream animation' : 'Show dream animation'} title={animated ? 'Hide dream animation' : 'Show dream animation'}>
            <i className={`bi ${animated ? 'bi-pause-fill' : 'bi-play-fill'}`} aria-hidden="true"/>
            <span>{animated ? 'Hide animation' : 'Show animation'}</span>
        </button>
    </div>;
}
