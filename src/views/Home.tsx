import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from 'react-bootstrap';
import { UserType, DreamFormDataType, CategoryType } from '../types';
import DreamCollection from '../components/DreamCollection';
import DreamForm from '../components/DreamForm';
import AnimatedLogoCard from '../components/AnimatedLogoCard';
import { createDream } from '../lib/apiWrapper';
import { useDreams } from '../lib/useDreams';

type HomeProps = { isLoggedIn:boolean; currentUser:UserType|null; flashMessage:(newMessage:string,newCategory:CategoryType)=>void };
function Landing() {
    return <>
        <section className="hero">
            <div className="hero-copy">
                <span className="eyebrow"><i className="bi bi-moon-stars" aria-hidden="true"/> Your dream journal</span>
                <h1>Where your dreams <span>find a home.</span></h1>
                <p>Remember the night. Discover patterns in your sleep, explore the meaning of your dreams, and share your experiences on your own terms.</p>
                <div className="hero-actions"><Link className="btn btn-primary" to="/signup">Start your journal <i className="bi bi-arrow-right ms-2"/></Link><Link className="btn btn-outline-primary" to="/login">Log in</Link></div>
            </div>
            <AnimatedLogoCard/>
        </section>
        <section className="feature-section" aria-label="Dreamzy features">
            <h2>A little more wonder in every night.</h2>
            <div className="feature-grid">
                <div className="feature"><span className="feature-icon"><i className="bi bi-journal-richtext" aria-hidden="true"/></span><h3>Capture the moment</h3><p>Record your dreams, sleep times, and the details you want to remember.</p></div>
                <div className="feature"><span className="feature-icon"><i className="bi bi-moon-stars" aria-hidden="true"/></span><h3>Explore your dreams</h3><p>Find recurring themes with keywords and reflect on your experiences.</p></div>
                <div className="feature"><span className="feature-icon"><i className="bi bi-people" aria-hidden="true"/></span><h3>Connect with others</h3><p>Share public dreams, read interpretations, and connect with the community.</p></div>
            </div>
        </section>
    </>;
}
export default function Home({currentUser,isLoggedIn,flashMessage}:HomeProps) {
    const [showForm,setShowForm] = useState(false);
    const feed = useDreams(currentUser,false);
    async function addNewDream(data:DreamFormDataType) {
        const token = localStorage.getItem('token');
        if (!token || !currentUser) return false;
        const response = await createDream(token,data);
        if (localStorage.getItem('token') !== token) return false;
        if (response.error || !response.data) {flashMessage(response.error || 'Unable to save your dream.', 'danger');return false;}
        flashMessage('Your dream has been saved to your journal.','success');setShowForm(false);feed.retry();return true;
    }
    if (!isLoggedIn) return <Landing/>;
    if (!currentUser) return <div className="empty" role="status"><h2>Connecting to your account…</h2><p>Your journal will be available when your session is verified.</p></div>;
    return <>
        <header className="page-heading discovery-heading">
            <div className="discovery-copy"><span className="eyebrow"><i className="bi bi-stars" aria-hidden="true"/> Dream community</span><h1>Discover dreams</h1><p>Explore experiences shared by other dreamers, or record a dream of your own.</p>
                <div className="actions mt-3"><Link to="/dreams" className="btn btn-outline-primary">My journal</Link><Button onClick={()=>setShowForm(v=>!v)}>{showForm ? 'Close editor' : '+ New dream'}</Button></div>
            </div>
            <AnimatedLogoCard compact/>
        </header>
        {showForm && <DreamForm addNewDream={addNewDream} onCancel={()=>setShowForm(false)}/>}
        <DreamCollection {...feed} currentUser={currentUser} flashMessage={flashMessage}/>
    </>;
}
