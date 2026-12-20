import { useEffect,useState } from 'react';
import { Button } from 'react-bootstrap';
import { UserType,ReceivedMessageDataType } from '../types';
import { getMessages } from '../lib/apiWrapper';
import ComposeMessage from '../components/ComposeMessage';
import EmptyState from '../components/EmptyState';
export default function Messages({currentUser}:{currentUser:UserType|null}){
    const [messages,setMessages]=useState<ReceivedMessageDataType[]>([]);const [revision,setRevision]=useState(0);const [loading,setLoading]=useState(true);const [error,setError]=useState('');const [reply,setReply]=useState<number|undefined>();
    useEffect(()=>{
        let active=true;setMessages([]);setError('');setLoading(true);
        const token=localStorage.getItem('token');
        if(token&&currentUser)getMessages(token,currentUser.id).then(r=>{
            if(!active||localStorage.getItem('token')!==token)return;
            if(Array.isArray(r.data))setMessages(r.data.filter(m=>m.sender_id===currentUser.id||m.receiver_id===currentUser.id).sort((a,b)=>b.id-a.id));
            else setError(r.error||'Unable to load messages.');setLoading(false);
        });
        return()=>{active=false;};
    },[currentUser,revision]);
    if(!currentUser)return null;
    return <>
        <header className="page-heading"><div><h1>Messages</h1><p>Connect privately with other dreamers.</p></div><Button variant="outline-primary" onClick={()=>setRevision(v=>v+1)} disabled={loading}><i className="bi bi-arrow-clockwise me-1"/>Refresh</Button></header>
        <div className="messages-layout">
            <section className="panel"><h2>Conversations</h2>{loading?<p role="status">Loading messages…</p>:error?<EmptyState title="Messages unavailable" description={error}><Button onClick={()=>setRevision(v=>v+1)}>Try again</Button></EmptyState>:messages.length?messages.map(m=>{
                const outgoing=m.sender_id===currentUser.id;return <article className="message-item" key={m.id}><div className="d-flex justify-content-between align-items-start gap-2"><div><strong>{outgoing?'To user #'+m.receiver_id:[m.sender?.first_name,m.sender?.last_name].filter(Boolean).join(' ')||'User #'+m.sender_id}</strong><div className="subtle">{outgoing?'Sent':'Received'} · {new Date(m.log_date).toLocaleDateString()}</div></div><Button variant="outline-primary" size="sm" onClick={()=>setReply(outgoing?m.receiver_id:m.sender_id)}>Reply</Button></div><p>{m.message}</p></article>;
            }):<EmptyState icon="chat-dots" title="No messages yet" description="Send your first message using a Dreamzy user ID."/>}</section>
            <ComposeMessage key={reply??'new'} currentUser={currentUser} recipient={reply} onSent={()=>setRevision(v=>v+1)}/>
        </div>
    </>;
}
