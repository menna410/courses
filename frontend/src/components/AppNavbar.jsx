import { Container, Nav, Navbar, NavDropdown } from "react-bootstrap";
import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function AppNavbar() {
  const { user, logout, isInstructor, isStudent } = useAuth();

  return (
    <Navbar bg="white" expand="lg" className="border-bottom shadow-sm mb-4">
      <Container>
        <Navbar.Brand as={Link} to="/" className="fw-semibold text-primary">
          CourseHub
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="main-nav" />
        <Navbar.Collapse id="main-nav">
          <Nav className="me-auto">
            <Nav.Link as={NavLink} to="/">
              Home
            </Nav.Link>
            {isInstructor && (
              <Nav.Link as={NavLink} to="/instructor">
                Instructor Dashboard
              </Nav.Link>
            )}
            {isStudent && (
              <Nav.Link as={NavLink} to="/student">
                My Learning
              </Nav.Link>
            )}
          </Nav>
          <Nav>
            {user ? (
              <NavDropdown title={user.name} align="end">
                <NavDropdown.Item disabled className="small text-muted">
                  {user.email}
                </NavDropdown.Item>
                <NavDropdown.Divider />
                <NavDropdown.Item onClick={logout}>Log out</NavDropdown.Item>
              </NavDropdown>
            ) : (
              <>
                <Nav.Link as={NavLink} to="/login">
                  Log in
                </Nav.Link>
                <Nav.Link as={NavLink} to="/register">
                  Sign up
                </Nav.Link>
              </>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}
