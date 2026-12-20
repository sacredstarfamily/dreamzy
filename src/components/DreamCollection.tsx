import { useMemo, useState } from 'react';
import { Form, Button } from 'react-bootstrap';
import { DreamType, UserType, CategoryType } from '../types';
import DreamCard from './DreamCard';
import EmptyState from './EmptyState';
type Props = { dreams: DreamType[]; currentUser: UserType; loading: boolean; error: string; retry: () => void; journal?: boolean; flashMessage: (message:string, category:CategoryType)=>void };
export default function DreamCollection({dreams,currentUser,loading,error,retry,journal,flashMessage}:Props) {
    const [search,setSearch] = useState('');
    const [sort,setSort] = useState('newest');
    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        const results = dreams.filter(d => [d.dream, d.author?.username, ...(d.keywords || [])].some(s => s?.toLowerCase().includes(q)));
        return results.sort((a,b) => sort === 'oldest' ? a.id - b.id : sort === 'alphabetical' ? a.dream.localeCompare(b.dream) : sort === 'popular' ? (b.likes || 0)-(a.likes || 0) : b.id-a.id);
    },[dreams,search,sort]);
    if (loading) return <div className="empty" role="status"><div className="spinner-border text-info mb-3"/><h2>Loading dreams…</h2><p>The server may take a moment to wake up.</p></div>;
    if (error) return <EmptyState icon="cloud-slash" title="Couldn't load dreams" description={error}><Button onClick={retry}>Try again</Button></EmptyState>;
    return <>
        <div className="collection-tools">
            <Form.Control aria-label="Search dreams" placeholder="Search dreams, keywords or people" value={search} onChange={e=>setSearch(e.target.value)}/>
            <Form.Select aria-label="Sort dreams" value={sort} onChange={e=>setSort(e.target.value)}>
                <option value="newest">Newest first</option><option value="oldest">Oldest first</option><option value="alphabetical">Dream A–Z</option><option value="popular">Most liked</option>
            </Form.Select>
        </div>
        <p className="subtle" aria-live="polite">{filtered.length} {filtered.length === 1 ? 'dream' : 'dreams'}{search ? ' found' : ''}</p>
        {filtered.length ? <div className="dream-grid">{filtered.map(d=><DreamCard key={d.id} dream={d} currentUser={currentUser} flashMessage={flashMessage}/>)}</div> : <EmptyState icon="journal" title={search ? 'No matching dreams' : journal ? 'Your journal starts here' : 'No shared dreams yet'} description={search ? 'Try another keyword or clear your search.' : journal ? 'Record your first dream whenever you are ready.' : 'Public dreams shared by the community will appear here.'}>{search && <Button variant="outline-primary" onClick={()=>setSearch('')}>Clear search</Button>}</EmptyState>}
    </>;
}
