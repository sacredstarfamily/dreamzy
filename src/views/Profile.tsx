import {useEffect,useState} from 'react';
import { UserType,CategoryType } from '../types';
import {Button,Form,Modal} from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import {updateUserData,deleteUserData} from '../lib/apiWrapper';
import {WalletMultiButton,WalletDisconnectButton} from '@solana/wallet-adapter-react-ui';
type Props={currentUser:UserType|null;flashMessage:(message:string,category:CategoryType)=>void;onUpdated:(user:UserType)=>void;onDeleted:()=>void};
export default function Profile({currentUser,flashMessage,onUpdated,onDeleted}:Props){
    const [user,setUser]=useState(currentUser);
    const [show,setShow]=useState(false);const [pending,setPending]=useState(false);const [deleting,setDeleting]=useState(false);
    const navigate=useNavigate();
    useEffect(()=>setUser(currentUser),[currentUser]);
    function update(field:string,value:string){setUser(u=>u?{...u,[field]:value}:u);}
    async function save(e:React.FormEvent){
        e.preventDefault();const token=localStorage.getItem('token');if(!token||!user||pending)return;
        setPending(true);try{
            const {username,email,first_name,last_name}=user;
            const r=await updateUserData(token,{username,email,first_name,last_name});
            if(localStorage.getItem('token')!==token)return;
            if(r.error||!r.data)flashMessage(r.error||'Profile could not be updated.','danger');
            else{onUpdated(r.data);flashMessage('Profile updated.','success');}
        }finally{setPending(false);}
    }
    async function remove(){
        const token=localStorage.getItem('token');if(!token||deleting)return;
        setDeleting(true);try{
            const r=await deleteUserData(token);
            if(localStorage.getItem('token')!==token)return;
            if(r.error)flashMessage(r.error,'danger');else{onDeleted();navigate('/');flashMessage('Your account has been deleted.','success');}
        }finally{setDeleting(false);}
    }
    if(!user||!currentUser)return null;
    return <>
        <header className="page-heading"><div><h1>My profile</h1><p>Manage your Dreamzy account and connected wallet.</p></div></header>
        <div className="profile-layout">
            <section className="panel">
                <div className="d-flex gap-3 align-items-center mb-4"><span className="avatar">{(currentUser.first_name[0]||'D').toUpperCase()}{(currentUser.last_name[0]||'').toUpperCase()}</span><div><h2 className="mb-1">{currentUser.first_name} {currentUser.last_name}</h2><p className="subtle mb-0">@{currentUser.username} · User ID #{currentUser.id}</p></div></div>
                <Form onSubmit={save}>
                    <div className="form-grid mb-3">
                        <Form.Group controlId="profile-first"><Form.Label>First name</Form.Label><Form.Control required maxLength={254} value={user.first_name} onChange={e=>update('first_name',e.target.value)}/></Form.Group>
                        <Form.Group controlId="profile-last"><Form.Label>Last name</Form.Label><Form.Control required maxLength={254} value={user.last_name} onChange={e=>update('last_name',e.target.value)}/></Form.Group>
                    </div>
                    <Form.Group controlId="profile-username" className="form-group"><Form.Label>Username</Form.Label><Form.Control required maxLength={254} value={user.username} onChange={e=>update('username',e.target.value)}/></Form.Group>
                    <Form.Group controlId="profile-email" className="form-group"><Form.Label>Email</Form.Label><Form.Control required maxLength={254} type="email" value={user.email} onChange={e=>update('email',e.target.value)}/></Form.Group>
                    <Button type="submit" disabled={pending}>{pending?'Saving…':'Save profile'}</Button>
                </Form>
            </section>
            <div className="d-grid gap-3">
                <section className="panel"><h2>Solana wallet</h2><p>Connect your existing wallet on Solana Devnet.</p><div className="d-flex flex-wrap gap-2"><WalletMultiButton/><WalletDisconnectButton/></div></section>
                <section className="panel"><h2>Delete account</h2><p>Permanently delete your account and its associated data. This cannot be undone.</p><Button variant="danger" onClick={()=>setShow(true)}>Delete account</Button></section>
            </div>
        </div>
        <Modal show={show} onHide={()=>!deleting&&setShow(false)} data-bs-theme="dark"><Modal.Header closeButton={!deleting}><Modal.Title>Delete your account?</Modal.Title></Modal.Header><Modal.Body>This will permanently remove your Dreamzy account. You cannot undo this action.</Modal.Body><Modal.Footer><Button variant="secondary" disabled={deleting} onClick={()=>setShow(false)}>Cancel</Button><Button variant="danger" disabled={deleting} onClick={remove}>{deleting?'Deleting…':'Delete account'}</Button></Modal.Footer></Modal>
    </>;
}
