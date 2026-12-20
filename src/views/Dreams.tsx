import { useState } from 'react';
import { Button } from 'react-bootstrap';
import { UserType,DreamFormDataType,CategoryType } from '../types';
import { createDream } from '../lib/apiWrapper';
import { useDreams } from '../lib/useDreams';
import DreamCollection from '../components/DreamCollection';
import DreamForm from '../components/DreamForm';
import { averageSleepWindow } from '../lib/sleep';
type DreamsProps={currentUser:UserType|null;flashMessage:(message:string,category:CategoryType)=>void};
export default function Dreams({currentUser,flashMessage}:DreamsProps) {
    const journal=useDreams(currentUser,true);
    const [showForm,setShowForm]=useState(false);
    async function save(data:DreamFormDataType) {
        const token=localStorage.getItem('token');
        if (!token || !currentUser) return false;
        const r=await createDream(token,data);
        if (localStorage.getItem('token')!==token) return false;
        if (r.error || !r.data) {flashMessage(r.error||'Unable to save your dream.','danger');return false;}
        flashMessage('Dream saved.','success');setShowForm(false);journal.retry();return true;
    }
    if (!currentUser) return null;
    return <>
        <header className="page-heading"><div><span className="eyebrow"><i className="bi bi-moon-stars" aria-hidden="true"/> Personal space</span><h1>My dream journal</h1><p>Welcome, {currentUser.first_name || currentUser.username}. Capture the details before they fade.</p></div><Button onClick={()=>setShowForm(v=>!v)}>{showForm?'Close editor':'+ New dream'}</Button></header>
        {!journal.loading && !journal.error && <div className="stats-grid"><div className="stat"><span>Dreams logged</span><strong>{journal.dreams.length}</strong></div><div className="stat"><span>Public dreams</span><strong>{journal.dreams.filter(d=>d.isPublic==='PUBLIC').length}</strong></div><div className="stat"><span>Unique keywords</span><strong>{new Set(journal.dreams.flatMap(d=>(d.keywords||[]).map(k=>k.trim().toLowerCase()).filter(Boolean))).size}</strong></div><div className="stat"><span title="Average recorded interval between sleep and wake times; excludes missing or ambiguous times.">Avg. sleep window</span><strong>{averageSleepWindow(journal.dreams)}</strong></div></div>}
        {showForm && <DreamForm addNewDream={save} onCancel={()=>setShowForm(false)}/>}
        <DreamCollection {...journal} currentUser={currentUser} flashMessage={flashMessage} journal/>
    </>;
}
