import {ReactNode} from 'react';
import Card from 'react-bootstrap/Card';
export default function AuthLayout({children,title,description}:{children:ReactNode;title:string;description:string}){
    return <div className="auth-layout">
        <aside className="auth-art"><img src="/dreamzy.png" alt="Dreamzy cloud logo"/><h2>Every dream tells a story.</h2><p>Make space for the things your mind creates while you sleep.</p></aside>
        <Card className="auth-card"><Card.Body><h1>{title}</h1><p>{description}</p>{children}</Card.Body></Card>
    </div>;
}
