import {useState} from 'react';
import {Link,useNavigate,useParams} from 'react-router-dom';
import {Button,Form} from 'react-bootstrap';
import {UserType,CategoryType} from '../types';
import {addInterpretation} from '../lib/apiWrapper';
import DreamCard from '../components/DreamCard';
import EmptyState from '../components/EmptyState';
import {useDreamDetail} from '../lib/useDreamDetail';
type Props={currentUser:UserType|null;flashMessage:(message:string,category:CategoryType)=>void};
export default function AddInterpretation({currentUser,flashMessage}:Props){
    const {dreamId}=useParams();const navigate=useNavigate();
    const {dream,error}=useDreamDetail(dreamId,currentUser);
    const [value,setValue]=useState('');const [pending,setPending]=useState(false);
    async function submit(e:React.FormEvent){
        e.preventDefault();const token=localStorage.getItem('token');
        if(!token||!dream||!value.trim()||pending)return;
        setPending(true);try{
            const r=await addInterpretation(token,{dreamId:dream.id,interpretation:value.trim()});
            if(localStorage.getItem('token')!==token)return;
            if(r.error||!r.data)flashMessage(r.error||'Unable to save interpretation.','danger');
            else{flashMessage('Interpretation added.','success');navigate(`/interpretations/${dream.id}`);}
        }finally{setPending(false);}
    }
    if(error)return <EmptyState title="Dream unavailable" description={error}><Link className="btn btn-outline-primary" to="/">Back to discover</Link></EmptyState>;
    if(!dream)return <div className="empty" role="status">Loading dream…</div>;
    return <div className="narrow">
        <Link className="subtle d-inline-block mb-3" to={`/interpretations/${dream.id}`}><i className="bi bi-arrow-left me-2"/>Back to interpretations</Link>
        <h1>Interpret a dream</h1><p>Offer a thoughtful personal perspective, rather than a definitive meaning.</p>
        <DreamCard dream={dream} currentUser={currentUser} flashMessage={flashMessage} full/>
        <Form className="panel mt-3" onSubmit={submit}><Form.Group controlId="interpretation"><Form.Label>Your interpretation</Form.Label><Form.Control as="textarea" rows={5} required maxLength={6000} value={value} onChange={e=>setValue(e.target.value)} placeholder="What themes or symbols stood out to you?"/></Form.Group><Button className="mt-3" type="submit" disabled={pending||!value.trim()}>{pending?'Submitting…':'Submit interpretation'}</Button></Form>
    </div>;
}
