import { Navbar as BootstrapNavbar, Nav, Button, Dropdown } from 'react-bootstrap'
import { useAuth } from '../../context/AuthContext'
import { useNavigate, useLocation } from 'react-router-dom'

const Navbar = ({ onLoginClick }) => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const isGamePage = location.pathname === '/game'
  const isHomePage = location.pathname === '/'
  const isPreviousGamesPage = location.pathname === '/previous-games'

  const handleLogout = async () => {
    await logout()
    navigate('/')
  }

  // Hover styles for dropdown items
  const getDropdownItemStyles = (isFirstItem = false, isLastItem = false) => ({
    transition: 'all 0.2s ease-in-out',
    display: 'block !important',
    width: '100%',
    textAlign: 'left',
    border: 'none',
    borderRadius: isFirstItem ? '0.375rem 0.375rem 0 0' : 
                  isLastItem ? '0 0 0.375rem 0.375rem' : '0'
  })

  const handleMouseEnter = (e, color, isFirstItem = false, isLastItem = false) => {
    e.target.style.backgroundColor = color
    e.target.style.color = '#ffffff'
    e.target.style.borderRadius = isFirstItem ? '0.375rem 0.375rem 0 0' : 
                                   isLastItem ? '0 0 0.375rem 0.375rem' : '0'
  }

  const handleMouseLeave = (e, isFirstItem = false, isLastItem = false) => {
    e.target.style.backgroundColor = 'transparent'
    e.target.style.color = '#212529'
    e.target.style.borderRadius = isFirstItem ? '0.375rem 0.375rem 0 0' : 
                                   isLastItem ? '0 0 0.375rem 0.375rem' : '0'
  }

  const renderHomeMenuItem = () => {
    if (isHomePage) return null
    
    return (
      <>
        <Dropdown.Item 
          onClick={() => navigate('/')}
          className="text-dark fw-semibold px-3 py-2 d-block w-100 m-0"
          style={getDropdownItemStyles(true)}
          onMouseEnter={(e) => handleMouseEnter(e, '#28a745', true)}
          onMouseLeave={(e) => handleMouseLeave(e, true)}
        >
          Home
        </Dropdown.Item>
        <Dropdown.Divider className="m-0" />
      </>
    )
  }

  const renderPreviousGamesMenuItem = () => {
    if (isPreviousGamesPage) return null
    
    const isFirstVisibleItem = isHomePage
    
    return (
      <>
        <Dropdown.Item 
          onClick={() => navigate('/previous-games')}
          className="text-dark fw-semibold px-3 py-2 d-block w-100 m-0"
          style={getDropdownItemStyles(isFirstVisibleItem)}
          onMouseEnter={(e) => handleMouseEnter(e, '#007bff', isFirstVisibleItem)}
          onMouseLeave={(e) => handleMouseLeave(e, isFirstVisibleItem)}
        >
          Previous Games
        </Dropdown.Item>
        <Dropdown.Divider className="m-0" />
      </>
    )
  }

  const renderLogoutMenuItem = () => (
    <Dropdown.Item 
      onClick={handleLogout}
      className="text-dark fw-semibold px-3 py-2 d-block w-100 m-0"
      style={getDropdownItemStyles(false, true)}
      onMouseEnter={(e) => handleMouseEnter(e, '#dc3545', false, true)}
      onMouseLeave={(e) => handleMouseLeave(e, false, true)}
    >
      Logout
    </Dropdown.Item>
  )

  const renderUserDropdown = () => (
    <Dropdown>
      <Dropdown.Toggle 
        variant="outline-light" 
        id="dropdown-basic" 
        className="border border-light rounded" 
        style={{ borderColor: 'rgba(255, 255, 255, 0.0)' }}
      >
        {user.username}
      </Dropdown.Toggle>

      <Dropdown.Menu 
        align="end" 
        className="border-0 shadow p-0" 
        style={{ borderRadius: '0.375rem', overflow: 'hidden' }}
      >
        {renderHomeMenuItem()}
        {renderPreviousGamesMenuItem()}
        {renderLogoutMenuItem()}
      </Dropdown.Menu>
    </Dropdown>
  )

  const renderGuestContent = () => (
    <>
      {isGamePage ? (
        <span className="text-white fw-bold fs-5 me-3 align-self-center">
          Demo Mode
        </span>
      ) : (
        <Button 
          variant="outline-light" 
          onClick={onLoginClick} 
          className="border border-light rounded" 
          style={{ borderColor: 'rgba(255, 255, 255, 0.4)' }}
        >
          Login
        </Button>
      )}
    </>
  )

  return (
    <BootstrapNavbar expand="lg" className="px-4">
      <Nav className="ms-auto">
        {user ? renderUserDropdown() : renderGuestContent()}
      </Nav>
    </BootstrapNavbar>
  )
}

export default Navbar
