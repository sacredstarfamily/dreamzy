import { useState } from 'react';
import Button from 'react-bootstrap/Button';
import AuthLayout from '../components/AuthLayout';
import Form from 'react-bootstrap/Form';
import InputGroup from 'react-bootstrap/InputGroup';
import { UserFormDataType, CategoryType } from '../types';
import { register } from '../lib/apiWrapper';
import { Link, useNavigate } from 'react-router-dom';


type SignUpProps = {
    flashMessage: (newMessage:string|undefined, newCategory:CategoryType|undefined) => void,
    logUserIn: () => void,
}

export default function SignUp({flashMessage}: SignUpProps) {
    const navigate = useNavigate();
    const [userFormData, setUserFormData] = useState<UserFormDataType>(
        {
            first_name: '',
            last_name: '',
            email: '',
            username: '',
            password: '',
            confirmPassword: ''
        }
    )

    const [seePassword, setSeePassword] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setUserFormData({...userFormData, [e.target.name]: e.target.value })
    }

    const handleFormSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (isSubmitting || disableSubmit) return;
        setIsSubmitting(true);
        try {
            const response = await register(userFormData);
            if (!response.data) {
                flashMessage(response.error || 'Unable to create your account. Please try again.', 'danger');
                return;
            }
            const newUser = response.data;
            flashMessage(`Account created for ${newUser.username}. Please log in.`, 'success');
            navigate('/login');
        } finally {
            setIsSubmitting(false);
        }
    }

    // const disableSubmit = userFormData.password.length < 5 || userFormData.password !== userFormData.confirmPassword
    // eslint-disable-next-line no-useless-escape
    const disableSubmit = !userFormData.first_name.trim() || !userFormData.last_name.trim() || !userFormData.username.trim() || !userFormData.email.trim() || !/^(?=.*\d)(?=.*[a-zA-Z])(?=.*[A-Z])(?=.*[-\#\$\.\%\&\*\!\?])(?=.*[a-zA-Z]).{8,16}$/.test(userFormData!.password!) || userFormData.password !== userFormData.confirmPassword

    return (
        <AuthLayout title="Start your dream journal" description="Create an account to save dreams and connect with other dreamers.">
            <Form onSubmit={handleFormSubmit}>
                <div className="form-grid mb-3">
                    <Form.Group controlId="first_name"><Form.Label>First name</Form.Label><Form.Control name="first_name" autoComplete="given-name" required maxLength={254} value={userFormData.first_name} onChange={handleInputChange}/></Form.Group>
                    <Form.Group controlId="last_name"><Form.Label>Last name</Form.Label><Form.Control name="last_name" autoComplete="family-name" required maxLength={254} value={userFormData.last_name} onChange={handleInputChange}/></Form.Group>
                </div>
                <Form.Group className="form-group" controlId="email"><Form.Label>Email</Form.Label><Form.Control name="email" type="email" autoComplete="email" required maxLength={254} value={userFormData.email} onChange={handleInputChange}/></Form.Group>
                <Form.Group className="form-group" controlId="username"><Form.Label>Username</Form.Label><Form.Control name="username" autoComplete="username" required maxLength={254} value={userFormData.username} onChange={handleInputChange}/></Form.Group>
                <Form.Group className="form-group" controlId="password">
                    <Form.Label>Password</Form.Label>
                    <InputGroup><Form.Control name="password" type={seePassword?'text':'password'} autoComplete="new-password" required maxLength={16} value={userFormData.password} onChange={handleInputChange}/>
                    <Button type="button" variant="secondary" onClick={()=>setSeePassword(v=>!v)} aria-label={seePassword?'Hide passwords':'Show passwords'} aria-pressed={seePassword}><i aria-hidden="true" className={'bi '+(seePassword?'bi-eye-slash':'bi-eye')}/></Button></InputGroup>
                    <Form.Text>8–16 characters, with an uppercase letter, a number, and a special character (- # $ . % &amp; * ! ?).</Form.Text>
                </Form.Group>
                <Form.Group className="form-group" controlId="confirmPassword"><Form.Label>Confirm password</Form.Label><Form.Control name="confirmPassword" type={seePassword?'text':'password'} autoComplete="new-password" required value={userFormData.confirmPassword} onChange={handleInputChange}/>{userFormData.confirmPassword&&userFormData.confirmPassword!==userFormData.password&&<Form.Text className="text-warning">Passwords do not match.</Form.Text>}</Form.Group>
                <Button type="submit" className="w-100 mt-2" disabled={disableSubmit||isSubmitting}>{isSubmitting?'Creating account…':'Create account'}</Button>
                {isSubmitting&&<p className="subtle mt-3" role="status">The server may need a moment to wake up.</p>}
            </Form>
            <p className="mt-4 mb-0 text-center">Already have an account? <Link to="/login">Log in</Link></p>
        </AuthLayout>
    );
}
