import { useState,useEffect,useMemo,useCallback,ReactNode } from 'react';
import { Routes,Route,Navigate,Link } from 'react-router-dom';
import Container from 'react-bootstrap/Container';
import { UserType,CategoryType } from './types';
import {getMe} from './lib/apiWrapper';
import AlertMessage from './components/AlertMessage';
import Navigation from './components/Navigation';
import EmptyState from './components/EmptyState';
import Home from './views/Home';
import SignUp from './views/SignUp';
import Login from './views/Login';
import {ForgotPassword, ResetPassword} from './views/PasswordRecovery';
import Dreams from './views/Dreams';
import EditDream from './views/EditDream';
import Profile from './views/Profile';
import ShopPage from './views/Shop';
import AddInterpretation from './views/AddInterpretation';
import ViewInterpretation from './views/ViewInterpretaion';
import Messages from './views/Messages';
import {ConnectionProvider,WalletProvider} from '@solana/wallet-adapter-react';
import {WalletAdapterNetwork} from '@solana/wallet-adapter-base';
import {PhantomWalletAdapter} from '@solana/wallet-adapter-wallets';
import {WalletModalProvider} from '@solana/wallet-adapter-react-ui';
import {clusterApiUrl} from '@solana/web3.js';
import {Buffer as BufferPolyfill} from 'buffer';
import '@solana/wallet-adapter-react-ui/styles.css';
globalThis.Buffer=BufferPolyfill;

function App(){
    const [sessionToken,setSessionToken]=useState<string|null>(()=>localStorage.getItem('token'));
    const [currentUser,setCurrentUser]=useState<UserType|null>(null);
    const [checking,setChecking]=useState(Boolean(sessionToken));
    const [sessionError,setSessionError]=useState('');
    const [revision,setRevision]=useState(0);
    const [message,setMessage]=useState<string|undefined>();
    const [category,setCategory]=useState<CategoryType|undefined>();
    const flashMessage=useCallback((msg:string|undefined,type:CategoryType|undefined)=>{setMessage(msg);setCategory(type);},[]);
    const clearSession=useCallback(()=>{
        localStorage.removeItem('token');localStorage.removeItem('tokenExp');localStorage.removeItem('currentUser');
        setSessionToken(null);setCurrentUser(null);setChecking(false);setSessionError('');
    },[]);
    useEffect(()=>{
        if(!sessionToken){setCurrentUser(null);setChecking(false);return;}
        let active=true;setChecking(true);setSessionError('');
        getMe(sessionToken).then(r=>{
            if(!active||localStorage.getItem('token')!==sessionToken)return;
            setChecking(false);
            if(r.data){setCurrentUser(r.data);localStorage.setItem('currentUser',JSON.stringify(r.data));}
            else if(r.status===401||r.status===403){clearSession();flashMessage('Your session has expired. Please log in again.','warning');}
            else setSessionError(r.error||'Unable to verify your session.');
        });
        return()=>{active=false;};
    },[sessionToken,revision,clearSession,flashMessage]);
    function logUserIn(){setCurrentUser(null);setChecking(true);setSessionToken(localStorage.getItem('token'));}
    function logUserOut(){clearSession();flashMessage('You have successfully logged out.','success');}
    function updateUser(user:UserType){setCurrentUser(user);localStorage.setItem('currentUser',JSON.stringify(user));}
    function protectedPage(children:ReactNode){
        if(!sessionToken)return <Navigate to="/login" replace/>;
        if(checking)return <div role="status" className="empty"><div className="spinner-border text-info mb-3"/><h2>Connecting to Dreamzy…</h2><p>Your session is being verified.</p></div>;
        if(!currentUser)return <EmptyState title="Unable to verify your session" description={sessionError||'Please try again.'}><div className="actions justify-content-center"><button className="btn btn-primary" onClick={()=>setRevision(v=>v+1)}>Retry</button><button className="btn btn-outline-primary" onClick={logUserOut}>Log out</button></div></EmptyState>;
        return children;
    }
    const endpoint=useMemo(()=>clusterApiUrl(WalletAdapterNetwork.Devnet),[]);
    const wallets=useMemo(()=>[new PhantomWalletAdapter()],[]);
    const loggedIn=Boolean(sessionToken);
    return <ConnectionProvider endpoint={endpoint}><WalletProvider wallets={wallets} autoConnect><WalletModalProvider>
        <Navigation isLoggedIn={loggedIn} logUserOut={logUserOut}/>
        <Container as="main" className="app-shell">
            {message&&<AlertMessage message={message} category={category} flashMessage={flashMessage}/>}
            <Routes>
                <Route path="/" element={loggedIn?protectedPage(<Home isLoggedIn currentUser={currentUser} flashMessage={flashMessage}/>):<Home isLoggedIn={false} currentUser={null} flashMessage={flashMessage}/>}/>
                <Route path="/signup" element={loggedIn?<Navigate to="/" replace/>:<SignUp flashMessage={flashMessage} logUserIn={logUserIn}/>}/>
                <Route path="/login" element={loggedIn?<Navigate to="/" replace/>:<Login flashMessage={flashMessage} logUserIn={logUserIn}/>}/>
                <Route path="/forgot-password" element={<ForgotPassword/>}/>
                <Route path="/reset-password" element={<ResetPassword onReset={()=>{clearSession();flashMessage('Password reset successfully. Log in with your new password.','success');}}/>}/>
                <Route path="/profile" element={protectedPage(<Profile currentUser={currentUser} flashMessage={flashMessage} onUpdated={updateUser} onDeleted={clearSession}/>)}/>
                <Route path="/dreams" element={protectedPage(<Dreams currentUser={currentUser} flashMessage={flashMessage}/>)}/>
                <Route path="/dreams/:dreamId" element={protectedPage(<EditDream currentUser={currentUser} flashMessage={flashMessage}/>)}/>
                <Route path="/interpret/:dreamId" element={protectedPage(<AddInterpretation currentUser={currentUser} flashMessage={flashMessage}/>)}/>
                <Route path="/interpretations/:dreamId" element={protectedPage(<ViewInterpretation currentUser={currentUser} flashMessage={flashMessage}/>)}/>
                <Route path="/messages" element={protectedPage(<Messages currentUser={currentUser}/>)}/>
                <Route path="/shop" element={<ShopPage/>}/>
                <Route path="*" element={<EmptyState title="Page not found" description="This page may have moved."><Link className="btn btn-primary" to="/">Back to Dreamzy</Link></EmptyState>}/>
            </Routes>
        </Container>
        <footer className="site-footer"><span>Dreamzy · A space for your dreams.</span><span>© {new Date().getFullYear()} Dreamzy</span></footer>
    </WalletModalProvider></WalletProvider></ConnectionProvider>;
}
export default App;
