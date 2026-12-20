import { ReactNode } from 'react';
export default function EmptyState({title, description, icon = 'stars', children}: {title:string; description:string; icon?:string; children?:ReactNode}) {
    return <div className="empty">
        <span className="feature-icon"><i className={'bi bi-' + icon} aria-hidden="true"/></span>
        <h2>{title}</h2><p>{description}</p>{children}
    </div>;
}
