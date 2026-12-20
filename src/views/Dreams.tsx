import { useEffect, useState } from 'react';
import DreamCard from '../components/DreamCard';
import { getUserDreams } from '../lib/apiWrapper';

import { UserType, DreamType, CategoryType } from '../types/index';

type DreamsProps = {
    currentUser: UserType|null,
    flashMessage: (newMessage:string, newCategory:CategoryType) => void,
   
}
export default function Dreams({currentUser, flashMessage}: DreamsProps) { 
    
    const [dreams, setDreams] = useState<DreamType[]>([]);
    useEffect(() => {
        let active = true;
        setDreams([]);
        if (!currentUser) return;
        async function fetchData() {
            const token = localStorage.getItem('token');
            if (!token) return;
            const response = await getUserDreams(token);
            if (!active || localStorage.getItem('token') !== token) return;
            if (response.data) setDreams(response.data);
            else if (response.error) flashMessage(response.error, 'danger');
        }
        fetchData();
        return () => { active = false; };
    }, [currentUser, flashMessage]);

    return (
        <>
        <h1 className="text-center">Your Dreams</h1>
        {currentUser && dreams.filter(dream => dream.user_id === currentUser.id).map((dream) => <DreamCard key={dream.id} dream={dream} currentUser={currentUser}/>)}
        </>
    )
}