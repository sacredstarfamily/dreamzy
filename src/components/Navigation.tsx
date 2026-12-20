import { Link, NavLink } from 'react-router-dom';
import { Container, Nav, Navbar } from 'react-bootstrap';

type NavigationProps = { isLoggedIn: boolean; logUserOut: () => void };

export default function Navigation({ isLoggedIn, logUserOut }: NavigationProps) {
    return (
        <Navbar expand="lg" data-bs-theme="dark" className="site-nav" collapseOnSelect>
            <Container>
                <Navbar.Brand as={Link} to="/"><img src="/dreamzy.png" alt="" />Dreamzy</Navbar.Brand>
                <Navbar.Toggle aria-controls="nav-collapse" />
                <Navbar.Collapse id="nav-collapse">
                    {isLoggedIn ? <>
                        <Nav className="me-auto ms-lg-4">
                            <Nav.Link as={NavLink} end to="/" eventKey="discover"><i className="bi bi-stars me-2" aria-hidden="true"/>Discover</Nav.Link>
                            <Nav.Link as={NavLink} to="/dreams" eventKey="dreams"><i className="bi bi-journal-bookmark me-2" aria-hidden="true"/>My journal</Nav.Link>
                            <Nav.Link as={NavLink} to="/messages" eventKey="messages"><i className="bi bi-chat-dots me-2" aria-hidden="true"/>Messages</Nav.Link>
                        </Nav>
                        <Nav>
                            <Nav.Link as={NavLink} to="/profile" eventKey="profile"><i className="bi bi-person-circle me-2" aria-hidden="true"/>Profile</Nav.Link>
                            <Nav.Link as={Link} to="/" eventKey="logout" onClick={logUserOut}>Log out</Nav.Link>
                        </Nav>
                    </> : <Nav className="ms-auto">
                        <Nav.Link as={NavLink} to="/login" eventKey="login">Log in</Nav.Link>
                        <Nav.Link as={Link} to="/signup" eventKey="signup" className="btn btn-primary" style={{color:'#082730',background:'#56edee'}}>Get started</Nav.Link>
                    </Nav>}
                </Navbar.Collapse>
            </Container>
        </Navbar>
    );
}
