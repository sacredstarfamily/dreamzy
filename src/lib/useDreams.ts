import { useEffect, useState } from 'react';
import { DreamType, UserType } from '../types';
import { getAllDreams,getUserDreams } from './apiWrapper';

export function useDreams(user:UserType|null, journal:boolean) {
    const [dreams,setDreams] = useState<DreamType[]>([]);
    const [loading,setLoading] = useState(true);
    const [error,setError] = useState('');
    const [revision,setRevision] = useState(0);
    useEffect(()=>{
        let active = true;
        const token = localStorage.getItem('token');
        setDreams([]);setError('');setLoading(Boolean(user && token));
        if (!user || !token) return;
        (journal ? getUserDreams(token) : getAllDreams(token)).then(r=>{
            if (!active || localStorage.getItem('token') !== token) return;
            if (Array.isArray(r.data)) setDreams(r.data);
            else setError(r.error || 'An unexpected response was received.');
            setLoading(false);
        });
        return ()=>{active=false;};
    },[user,journal,revision]);
    return {dreams,loading,error,retry:()=>setRevision(v=>v+1)};
}
