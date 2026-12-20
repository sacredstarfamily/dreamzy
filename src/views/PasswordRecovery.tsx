import {useEffect, useState} from 'react';
import {Link, useNavigate} from 'react-router-dom';
import Button from 'react-bootstrap/Button';
import Form from 'react-bootstrap/Form';
import Alert from 'react-bootstrap/Alert';
import AuthLayout from '../components/AuthLayout';
import {requestPasswordReset, resetPassword} from '../lib/apiWrapper';

export function ForgotPassword(){
    const [email,setEmail]=useState('');
    const [busy,setBusy]=useState(false);
    const [error,setError]=useState('');
    const [sent,setSent]=useState(false);
    async function submit(e:React.FormEvent){
        e.preventDefault();
        if(busy)return;
        setBusy(true);setError('');
        try{
            const r=await requestPasswordReset(email);
            if(r.data)setSent(true);
            else setError(r.error||'Unable to request a reset. Try again.');
        }finally{setBusy(false);}
    }
    return <AuthLayout title="Forgot your password?" description="Recover access to your dream journal.">
        {error&&<Alert variant="danger" role="alert">{error}</Alert>}
        {sent?<Alert variant="success" role="status">If an account matches that email, a reset link will be sent. Check spam or junk if needed.</Alert>:
            <Form onSubmit={submit}>
                <Form.Group className="form-group" controlId="recovery-email">
                    <Form.Label>Email address</Form.Label>
                    <Form.Control type="email" autoComplete="email" value={email} maxLength={254} required onChange={e=>setEmail(e.target.value)}/>
                </Form.Group>
                <Button className="w-100 mt-2" type="submit" disabled={busy}>{busy?'Requesting…':'Send reset link'}</Button>
            </Form>}
        <p className="mt-4 mb-0 text-center"><Link to="/login">Back to login</Link></p>
    </AuthLayout>;
}

export function ResetPassword({onReset}:{onReset:()=>void}){
    const [token]=useState(()=>new URLSearchParams(window.location.hash.slice(1)).get('token')||'');
    const [password,setPassword]=useState('');
    const [confirm,setConfirm]=useState('');
    const [busy,setBusy]=useState(false);
    const [error,setError]=useState('');
    const navigate=useNavigate();
    useEffect(()=>{
        if(window.location.hash) window.history.replaceState(window.history.state,'',window.location.pathname+window.location.search);
    },[]);
    async function submit(e:React.FormEvent){
        e.preventDefault();
        if(busy)return;
        if(password!==confirm){setError('Passwords do not match.');return;}
        setBusy(true);setError('');
        try{
            const r=await resetPassword(token,password);
            if(r.data){onReset();navigate('/login',{replace:true});}
            else setError(r.error||'Unable to reset password. Try again.');
        }finally{setBusy(false);}
    }
    return <AuthLayout title="Choose a new password" description="A fresh start for your Dreamzy account.">
        {error&&<Alert variant="danger" role="alert">{error}</Alert>}
        {!/^[A-Za-z0-9_-]{43}$/.test(token)?<Alert variant="warning">This reset link is missing or invalid.</Alert>:
            <Form onSubmit={submit}>
                <Form.Group className="form-group" controlId="new-password">
                    <Form.Label>New password</Form.Label>
                    <Form.Control type="password" autoComplete="new-password" minLength={12} maxLength={1024} required value={password} onChange={e=>setPassword(e.target.value)} aria-describedby="password-help"/>
                    <Form.Text id="password-help">Use at least 12 characters.</Form.Text>
                </Form.Group>
                <Form.Group className="form-group" controlId="confirm-password">
                    <Form.Label>Confirm password</Form.Label>
                    <Form.Control type="password" autoComplete="new-password" required value={confirm} onChange={e=>setConfirm(e.target.value)}/>
                </Form.Group>
                <Button className="w-100 mt-2" type="submit" disabled={busy}>{busy?'Saving…':'Reset password'}</Button>
            </Form>}
        <p className="mt-4 mb-0 text-center"><Link to="/forgot-password">Request a new link</Link> · <Link to="/login">Back to login</Link></p>
    </AuthLayout>;
}
