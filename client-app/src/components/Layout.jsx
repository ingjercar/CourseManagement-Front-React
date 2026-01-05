import React from 'react';
import { Navbar, Nav, Container, Button } from 'react-bootstrap';
import { Link, useNavigate, Outlet } from 'react-router-dom';
import { logout, isAuthenticated, getCurrentUser } from '../services/auth';

const Layout = () => {
    const navigate = useNavigate();
    const user = getCurrentUser();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <>
            <Navbar bg="dark" variant="dark" expand="lg" className="mb-4">
                <Container>
                    <Navbar.Brand as={Link} to="/">Course Management</Navbar.Brand>
                    <Navbar.Toggle aria-controls="basic-navbar-nav" />
                    <Navbar.Collapse id="basic-navbar-nav">
                        <Nav className="me-auto">
                            <Nav.Link as={Link} to="/">Courses</Nav.Link>
                        </Nav>
                        <Nav>
                            {isAuthenticated() ? (
                                <>
                                    <Navbar.Text className="me-3">
                                        Signed in as: <a href="#login">{user?.username}</a>
                                    </Navbar.Text>
                                    <Button variant="outline-light" size="sm" onClick={handleLogout}>Logout</Button>
                                </>
                            ) : (
                                <>
                                    <Nav.Link as={Link} to="/login">Login</Nav.Link>
                                    <Nav.Link as={Link} to="/register">Register</Nav.Link>
                                </>
                            )}
                        </Nav>
                    </Navbar.Collapse>
                </Container>
            </Navbar>
            <Container>
                <Outlet />
            </Container>
        </>
    );
};

export default Layout;
