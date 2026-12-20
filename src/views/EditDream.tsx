import { useEffect,useState } from 'react';
import { Link,useNavigate,useParams } from 'react-router-dom';
import { Button,Modal } from 'react-bootstrap';
import { getDreamById,deleteDreamById,editDreamById } from '../lib/apiWrapper';
import { UserType,DreamFormDataType,CategoryType } from '../types';
import DreamForm from '../components/DreamForm';
import EmptyState from '../components/EmptyState';
type Props={flashMessage:(message:string,category:CategoryType)=>void;currentUser:UserType|null};
export default function EditDream({flashMessage,currentUser}:Props) {
    const {dreamId}=useParams();const navigate=useNavigate();
    const [dream,setDream]=useState<DreamFormDataType|null>(null);
    const [error,setError]=useState('');
    const [show,setShow]=useState(false);const [deleting,setDeleting]=useState(false);
    useEffect(()=>{
        let active=true;setDream(null);setError('');
        const token=localStorage.getItem('token');
        if(!token||!currentUser)return;
        const id=Number(dreamId);
        if(!Number.isSafeInteger(id)||id<=0){setError('Invalid dream ID.');return;}
        getDreamById(token,id).then(r=>{
            if(!active||localStorage.getItem('token')!==token)return;
            if(r.data&&r.data.user_id===currentUser.id){const d=r.data;setDream({id:d.id,dream:d.dream,isPublic:d.isPublic,sleepStart:d.sleepStart||'',sleepEnd:d.sleepEnd||'',keywords:d.keywords||[]});}
            else setError(r.error||'This dream could not be opened.');
        });return()=>{active=false;};
    },[dreamId,currentUser]);
    async function save(data:DreamFormDataType){
        const token=localStorage.getItem('token');if(!token||!dream)return false;
        const r=await editDreamById(token,dream.id,data);
        if(localStorage.getItem('token')!==token)return false;
        if(r.error||!r.data){flashMessage(r.error||'Unable to save changes.','danger');return false;}
        flashMessage('Dream updated.','success');navigate('/dreams');return true;
    }
    async function remove(){
        const token=localStorage.getItem('token');if(!token||!dream||deleting)return;
        setDeleting(true);try{
            const r=await deleteDreamById(token,dream.id);
            if(localStorage.getItem('token')!==token)return;
            if(r.error)flashMessage(r.error,'danger');else{setShow(false);flashMessage('Dream deleted.','success');navigate('/dreams');}
        }finally{setDeleting(false);}
    }
    if(error)return <EmptyState title="Dream unavailable" description={error}><Link to="/dreams" className="btn btn-outline-primary">Back to journal</Link></EmptyState>;
    if(!dream)return <div role="status" className="empty">Loading dream…</div>;
    return <div className="narrow">
        <Link to="/dreams" className="subtle d-inline-block mb-3"><i className="bi bi-arrow-left me-2"/>Back to journal</Link>
        <DreamForm key={dream.id} initial={dream} editing addNewDream={save} onCancel={()=>navigate('/dreams')}/>
        <div className="panel"><h3>Delete dream</h3><p>Permanently remove this entry from your journal.</p><Button variant="danger" onClick={()=>setShow(true)}>Delete dream</Button></div>
        <Modal show={show} onHide={()=>!deleting&&setShow(false)} data-bs-theme="dark"><Modal.Header closeButton={!deleting}><Modal.Title>Delete this dream?</Modal.Title></Modal.Header><Modal.Body>This action cannot be undone.</Modal.Body><Modal.Footer><Button variant="secondary" disabled={deleting} onClick={()=>setShow(false)}>Cancel</Button><Button variant="danger" disabled={deleting} onClick={remove}>{deleting?'Deleting…':'Delete dream'}</Button></Modal.Footer></Modal>
    </div>;
}
