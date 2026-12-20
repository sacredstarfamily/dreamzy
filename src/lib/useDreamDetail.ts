import {useEffect,useState} from 'react';
import {DreamType,UserType} from '../types';
import {getDreamById,getPublicDreamById} from './apiWrapper';
export function useDreamDetail(dreamId:string|undefined,user:UserType|null){
    const [dream,setDream]=useState<DreamType|null>(null);
    const [error,setError]=useState('');
    const [revision,setRevision]=useState(0);
    useEffect(()=>{
        let active=true;setDream(null);setError('');
        const token=localStorage.getItem('token');
        const id=Number(dreamId);
        if(!user||!token)return;
        if(!Number.isSafeInteger(id)||id<=0){setError('Invalid dream ID.');return;}
        async function load(){
            const publicResult=await getPublicDreamById(token!,id);
            // Only try the authenticated owner route after a not-found response.
            const result=publicResult.status===404?await getDreamById(token!,id):publicResult;
            if(!active||localStorage.getItem('token')!==token)return;
            if(result.data&&(result.data.isPublic==='PUBLIC'||result.data.user_id===user!.id))setDream(result.data);
            else setError(result.error||'This dream is not available.');
        }
        void load();return()=>{active=false;};
    },[dreamId,user,revision]);
    return {dream,error,retry:()=>setRevision(v=>v+1)};
}
