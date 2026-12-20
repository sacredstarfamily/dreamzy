import { useState } from 'react';
import Button from 'react-bootstrap/Button';
import AuthLayout from '../components/AuthLayout';
import Form from 'react-bootstrap/Form';
import InputGroup from 'react-bootstrap/InputGroup';
import { CategoryType, UserFormDataType } from '../types';
import { login } from '../lib/apiWrapper';
import { Link, useNavigate } from 'react-router-dom';


type LoginProps = {
    flashMessage: (newMessage:string|undefined, newCategory:CategoryType|undefined) => void,
    logUserIn: () => void,
}

export default function Login({ flashMessage, logUserIn }: LoginProps) {
    const navigate = useNavigate();

    const [userFormData, setUserFormData] = useState<Partial<UserFormDataType>>(
        {
            username: '',
            password: '',
        }
    )

    const [seePassword, setSeePassword] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setUserFormData({...userFormData, [e.target.name]: e.target.value })
    }

    const handleFormSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        if (isSubmitting || !userFormData.username?.trim() || !userFormData.password) return;
        setIsSubmitting(true);
        try {
            const response = await login(userFormData.username!, userFormData.password!);
            if (!response.data?.token) {
                flashMessage(response.error || 'Could not sign in. Please try again.', 'danger');
                return;
            }
            localStorage.setItem('token', response.data.token);
            if (response.data.tokenExpiration) localStorage.setItem('tokenExp', response.data.tokenExpiration);
            localStorage.removeItem('currentUser');
            logUserIn();
            flashMessage('You have successfully logged in', 'success');
            navigate('/');
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <AuthLayout title="Welcome back" description="Log in to your Dreamzy account.">
            <Form onSubmit={handleFormSubmit}>
                <Form.Group className="form-group" controlId="username">
                    <Form.Label>Username</Form.Label>
                    <Form.Control name="username" placeholder="Your username" autoComplete="username" required value={userFormData.username} onChange={handleInputChange}/>
                </Form.Group>
                <Form.Group className="form-group" controlId="password">
                    <Form.Label>Password</Form.Label>
                    <InputGroup>
                        <Form.Control name="password" type={seePassword?'text':'password'} autoComplete="current-password" required placeholder="Your password" value={userFormData.password} onChange={handleInputChange}/>
                        <Button variant="secondary" type="button" onClick={()=>setSeePassword(v=>!v)} aria-label={seePassword?'Hide password':'Show password'} aria-pressed={seePassword}><i aria-hidden="true" className={'bi '+(seePassword?'bi-eye-slash':'bi-eye')}/></Button>
                    </InputGroup>
                </Form.Group>
                <p className="text-end mb-2"><Link to="/forgot-password">Forgot password?</Link></p>
                <Button type="submit" className="w-100 mt-2" disabled={isSubmitting}>{isSubmitting?'Signing in…':'Log in'}</Button>
                {isSubmitting && <p className="subtle mt-3" role="status">The server may need a moment to wake up.</p>}
            </Form>
            <p className="mt-4 mb-0 text-center">New to Dreamzy? <Link to="/signup">Create an account</Link></p>
        </AuthLayout>
    );
}
