import { useState } from 'react';
import { Button,Card,Form } from 'react-bootstrap';
import { DreamFormDataType } from '../types';
const blank:DreamFormDataType={id:0,dream:'',sleepStart:'',sleepEnd:'',isPublic:'PRIVATE',keywords:[]};
type Props={addNewDream:(data:DreamFormDataType)=>Promise<boolean>;onCancel:()=>void;initial?:DreamFormDataType;editing?:boolean};
export default function DreamForm({addNewDream,onCancel,initial,editing}:Props) {
    const [dream,setDream]=useState(initial||blank);
    const [keywords,setKeywords]=useState((initial?.keywords||[]).join(', '));
    const [pending,setPending]=useState(false);
    const [error,setError]=useState('');
    const update=(name:string,value:string)=>setDream(d=>({...d,[name]:value}));
    async function submit(e:React.FormEvent) {
        e.preventDefault();if(pending)return;
        const tags=[...new Set(keywords.split(',').map(k=>k.trim()).filter(Boolean))];
        if(!dream.dream.trim()){setError('Write a little about your dream before saving.');return;}
        if(tags.length>100 || tags.some(t=>t.length>128)){setError('Use up to 100 keywords, with no more than 128 characters each.');return;}
        setError('');setPending(true);
        try{await addNewDream({...dream,dream:dream.dream.trim(),keywords:tags});}finally{setPending(false);}
    }
    return <Card className="mb-4"><Card.Body>
        <h2>{editing?'Edit dream':'Record a dream'}</h2><p>Keep it private or choose to share it with the community.</p>
        <Form onSubmit={submit}>
            <Form.Group className="form-group" controlId="dream-text"><Form.Label>What did you dream?</Form.Label><Form.Control as="textarea" rows={5} value={dream.dream} onChange={e=>update('dream',e.target.value)} placeholder="I remember…" maxLength={6000} required/><Form.Text>{dream.dream.length.toLocaleString()} / 6,000 characters</Form.Text></Form.Group>
            <div className="form-grid mb-3">
                <Form.Group controlId="dream-start"><Form.Label>Fell asleep (optional)</Form.Label><Form.Control value={dream.sleepStart} onChange={e=>update('sleepStart',e.target.value)} placeholder="e.g. 11:30 PM" maxLength={128}/></Form.Group>
                <Form.Group controlId="dream-end"><Form.Label>Woke up (optional)</Form.Label><Form.Control value={dream.sleepEnd} onChange={e=>update('sleepEnd',e.target.value)} placeholder="e.g. 7:15 AM" maxLength={128}/></Form.Group>
            </div>
            <Form.Group className="form-group" controlId="dream-keywords"><Form.Label>Keywords (optional)</Form.Label><Form.Control value={keywords} onChange={e=>setKeywords(e.target.value)} placeholder="Flying, ocean, childhood"/><Form.Text>Separate keywords with commas.</Form.Text></Form.Group>
            <Form.Group className="form-group" controlId="dream-visibility"><Form.Label>Visibility</Form.Label><Form.Select value={dream.isPublic} onChange={e=>update('isPublic',e.target.value)}><option value="PRIVATE">Private — only you</option><option value="EXCLUSIVE">Exclusive — not in the public feed</option><option value="PUBLIC">Public — shared with signed-in dreamers</option></Form.Select></Form.Group>
            {error && <p role="alert" className="text-warning">{error}</p>}
            <div className="actions"><Button type="submit" disabled={pending}>{pending?'Saving…':editing?'Save changes':'Save dream'}</Button><Button type="button" variant="outline-primary" onClick={onCancel} disabled={pending}>Cancel</Button></div>
        </Form>
    </Card.Body></Card>;
}
