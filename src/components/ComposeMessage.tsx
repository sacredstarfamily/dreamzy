import { useState } from 'react';
import { UserType } from '../types';
import { sendMessage } from '../lib/apiWrapper';
import { Button,Form } from 'react-bootstrap';
type Props={currentUser:UserType;onSent:()=>void;recipient?:number};
export default function ComposeMessage({currentUser,onSent,recipient}:Props){
    const [to,setTo]=useState(recipient?String(recipient):'');const [message,setMessage]=useState('');const [pending,setPending]=useState(false);const [error,setError]=useState('');const [sent,setSent]=useState(false);
    async function submit(e:React.FormEvent){
        e.preventDefault();const token=localStorage.getItem('token');const id=Number(to);
        if(!token||pending)return;
        if(!Number.isSafeInteger(id)||id<=0||id>=2**31||!message.trim()){setError('Enter a valid recipient ID and message.');return;}
        setPending(true);setSent(false);setError('');
        try{const r=await sendMessage(token,currentUser.id,{messageTo:id,message:message.trim(),sender_id:currentUser.id});
            if(localStorage.getItem('token')!==token)return;
            if(r.error){setError(r.error);return;}setMessage('');setSent(true);onSent();
        }finally{setPending(false);}
    }
    return <section className="panel"><h2>New message</h2><Form onSubmit={submit}>
        <Form.Group controlId="recipient" className="form-group"><Form.Label>Recipient user ID</Form.Label><Form.Control type="number" min={1} max={2147483647} step={1} required value={to} onChange={e=>setTo(e.target.value)} placeholder="Enter a user ID"/><Form.Text>Ask the recipient for their Dreamzy user ID.</Form.Text></Form.Group>
        <Form.Group controlId="message" className="form-group"><Form.Label>Message</Form.Label><Form.Control as="textarea" rows={5} required maxLength={6000} value={message} onChange={e=>setMessage(e.target.value)} placeholder="Write something kind…"/></Form.Group>
        {error&&<p role="alert" className="text-warning">{error}</p>}{sent&&<p role="status" className="text-info">Message sent.</p>}
        <Button type="submit" disabled={pending||!message.trim()}>{pending?'Sending…':'Send message'} <i className="bi bi-send ms-1" aria-hidden="true"/></Button>
    </Form></section>;
}
