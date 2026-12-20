import { useEffect, useState } from 'react';
import { UserType } from '../types';
import { getMessages } from '../lib/apiWrapper';

import ComposeMessage from '../components/ComposeMessage';
import { ReceivedMessageDataType } from '../types/index';




type MessagesProps = {
    currentUser: UserType|null
}
export default function Messages({currentUser}: MessagesProps) {
    const [messages, setMessages] = useState<ReceivedMessageDataType[] | null>(null);
    useEffect(() => {
        let active = true;
        setMessages(null);
        const token = localStorage.getItem('token');
        if (token && currentUser) {
            const userId = currentUser.id;
            getMessages(token, userId).then(response => {
                if (active && localStorage.getItem('token') === token && response.data) {
                    setMessages(response.data);
                }
            });
        }
        return () => { active = false; };
    }, [currentUser]);
    return (
        <div>
            <h1>Messages</h1>
           {currentUser && messages? messages.filter(m => m.sender_id === currentUser.id || m.receiver_id === currentUser.id).map((m)=>{return <div key={m.id}><h3>Message From: <br/>{m.sender.first_name} {m.sender.last_name}</h3><p>{m.message}</p></div>}): <p>No messages</p>}
            <ComposeMessage currentUser={currentUser}/>
           
        </div>
    )
}