import { useEffect,useState } from 'react';
import { Card,Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { DreamType, UserType, CategoryType } from '../types';
import thumbsup from '../assets/thumbs-up.png';
import aOk from '../assets/OK.png';
import { likeDream } from '../lib/apiWrapper';
type Props={dream:DreamType;currentUser:UserType|null;flashMessage?:(message:string,category:CategoryType)=>void;full?:boolean};
export default function DreamCard({dream,currentUser,flashMessage,full}:Props) {
    const [likes,setLikes]=useState(dream.likes||0);
    const [liked,setLiked]=useState(Boolean(currentUser&&dream.who_liked?.includes(currentUser.username)));
    const [pending,setPending]=useState(false);
    const [expanded,setExpanded]=useState(false);
    const own=dream.user_id===currentUser?.id;
    const publicDream=dream.isPublic==='PUBLIC';
    useEffect(()=>{setLikes(dream.likes||0);setLiked(Boolean(currentUser&&dream.who_liked?.includes(currentUser.username)));setExpanded(false);},[dream.id,dream.likes,dream.who_liked,currentUser]);
    const date=new Date(dream.dream_date || dream.logDate);
    const displayDate=Number.isNaN(date.getTime())?'Undated':date.toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'});
    async function like() {
        const token=localStorage.getItem('token');if(!token||!currentUser||!publicDream||pending||liked)return;
        setPending(true);try{
            const r=await likeDream(token,dream.id);
            if(localStorage.getItem('token')!==token)return;
            if(r.data){setLikes(r.data.likes||0);setLiked(true);}
            else flashMessage?.(r.error||'Unable to like this dream.','warning');
        }finally{setPending(false);}
    }
    return <Card className="dream-card"><Card.Body>
        <div className="card-meta"><span><i className="bi bi-calendar3 me-1" aria-hidden="true"/> {displayDate}</span><span className={'visibility '+(publicDream?'public':'')}><i className={'bi '+(publicDream?'bi-globe2':'bi-lock')} aria-hidden="true"/>{publicDream?'Public':dream.isPublic==='EXCLUSIVE'?'Exclusive':'Private'}</span></div>
        <div className={'dream-body '+(!expanded&&!full&&dream.dream.length>240?'preview':'')}>{dream.dream}</div>
        {!full&&dream.dream.length>240&&<button type="button" className="btn btn-link p-0 mb-2" aria-expanded={expanded} onClick={()=>setExpanded(v=>!v)}>{expanded?'Read less':'Read more'}</button>}
        {(dream.sleepStart||dream.sleepEnd)&&<p className="subtle mb-2"><i className="bi bi-moon-stars me-1" aria-hidden="true"/> Sleep: {dream.sleepStart||'—'} to {dream.sleepEnd||'—'}</p>}
        {Boolean(dream.keywords?.length)&&<div className="tags">{dream.keywords?.filter(Boolean).map((k,i)=><span className="tag" key={k+i}>#{k}</span>)}</div>}
        <p className="subtle mb-0">By {own?'you':dream.author?.username||'a dreamer'}</p>
        <div className="dream-footer">
            {publicDream&&<Button variant="outline-primary" disabled={pending||liked||!currentUser} onClick={like} aria-label={liked?'Already liked':`Like dream, ${likes} likes`}><img className="reaction-icon" src={thumbsup} alt=""/>{likes} {liked?'Liked':'Likes'}</Button>}
            {currentUser&&(own||publicDream)&&<Link className="btn btn-outline-primary" to={`/interpretations/${dream.id}`}><img className="reaction-icon" src={aOk} alt=""/>{dream.interpretations?.length??0} interpretations</Link>}
            {currentUser&&publicDream&&<Link className="btn btn-outline-primary" to={`/interpret/${dream.id}`}><i className="bi bi-stars" aria-hidden="true"/>Interpret</Link>}
            {own&&<Link className="btn btn-outline-primary" to={`/dreams/${dream.id}`}><i className="bi bi-pencil" aria-hidden="true"/>Edit</Link>}
        </div>
    </Card.Body></Card>;
}
