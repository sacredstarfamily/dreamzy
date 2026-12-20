import {useParams,Link} from 'react-router-dom';
import {UserType,CategoryType} from '../types';
import DreamCard from '../components/DreamCard';
import EmptyState from '../components/EmptyState';
import {useDreamDetail} from '../lib/useDreamDetail';
type Props={currentUser:UserType|null;flashMessage:(message:string,category:CategoryType)=>void};
export default function ViewInterpretation({currentUser,flashMessage}:Props){
    const {dreamId}=useParams();
    const {dream,error}=useDreamDetail(dreamId,currentUser);
    if(error)return <EmptyState title="Dream unavailable" description={error}><Link className="btn btn-outline-primary" to="/">Back to discover</Link></EmptyState>;
    if(!dream)return <div className="empty" role="status">Loading dream…</div>;
    return <section className="narrow">
        <Link to={dream.user_id===currentUser?.id?'/dreams':'/'} className="subtle d-inline-block mb-3"><i className="bi bi-arrow-left me-2"/>Back to dreams</Link>
        <header className="page-heading"><div><h1>Interpretations</h1><p>Explore different perspectives on this dream.</p></div><Link className="btn btn-primary" to={`/interpret/${dream.id}`}>+ Add interpretation</Link></header>
        <DreamCard dream={dream} currentUser={currentUser} flashMessage={flashMessage} full/>
        <div className="mt-4">{dream.interpretations?.length?dream.interpretations.map(i=><article className="panel mb-3" key={i.id}><p className="subtle mb-2">{i.interpreter_id===currentUser?.id?'Your interpretation':'Community interpretation'}{i.log_date&&' · '+new Date(i.log_date).toLocaleDateString()}</p><div className="dream-body mb-0">{i.interpretation}</div></article>):<EmptyState icon="chat-quote" title="No interpretations yet" description="Be the first to share a reflection about this dream."/>}</div>
    </section>;
}
