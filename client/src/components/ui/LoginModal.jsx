import { useState } from 'react'
import { Modal, Button, Form, Alert, Spinner } from 'react-bootstrap'
import { useAuth } from '../../context/AuthContext'

const LoginModal = ({ show, onClose }) => {
  const [isLogin, setIsLogin] = useState(true)
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  
  const { login, register } = useAuth()

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      let result
      if (isLogin) {
        result = await login(formData.username, formData.password)
      } else {
        result = await register(formData.username, formData.password)
      }

      if (result.success) {
        onClose()
        setFormData({ username: '', password: '' })
        setIsLogin(true) // Reset to login mode for next time
      } else {
        setError(result.error)
      }
    } catch (err) {
      setError('An unexpected error occurred')
    } finally {
      setLoading(false)
    }
  }

  const toggleMode = () => {
    setIsLogin(!isLogin)
    setError('')
    setFormData({ username: '', password: '' })
  }

  // Reset modal state when it's opened/closed
  const handleClose = () => {
    setIsLogin(true)
    setError('')
    setFormData({ username: '', password: '' })
    onClose()
  }

  if (!show) return null

  return (
    <Modal 
      show={show} 
      onHide={handleClose} 
      centered 
      className="shadow-lg"
      style={{ backdropFilter: 'blur(5px)' }}
    >
      <Modal.Header 
        closeButton 
        className="border-0 pb-2"
        style={{ 
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white'
        }}
      >
        <Modal.Title className="fw-bold">
          {isLogin ? 'Login' : 'Register'}
        </Modal.Title>
      </Modal.Header>

      <Modal.Body className="p-4">
        <Form onSubmit={handleSubmit}>
          {error && (
            <Alert variant="danger" className="mb-3 border-0 shadow-sm">
              {error}
            </Alert>
          )}
          
          <Form.Group className="mb-3">
            <Form.Label className="fw-semibold">Username</Form.Label>
            <Form.Control
              type="text"
              name="username"
              value={formData.username}
              onChange={handleChange}
              required
              placeholder="Enter username"
              className="border-2 py-2"
              style={{ borderColor: 'rgba(102, 126, 234, 0.3)' }}
            />
          </Form.Group>

          <Form.Group className="mb-4">
            <Form.Label className="fw-semibold">Password</Form.Label>
            <Form.Control
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              placeholder="Enter password"
              className="border-2 py-2"
              style={{ borderColor: 'rgba(102, 126, 234, 0.3)' }}
            />
          </Form.Group>

          <Button 
            type="submit" 
            className="w-100 py-2 fw-bold border-0 shadow-sm"
            disabled={loading}
            style={{ 
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white'
            }}
          >
            {loading ? (
              <>
                <Spinner
                  as="span"
                  animation="border"
                  size="sm"
                  role="status"
                  aria-hidden="true"
                  className="me-2"
                />
                Processing...
              </>
            ) : (
              isLogin ? 'Login' : 'Register'
            )}
          </Button>
        </Form>

        <div className="text-center mt-3">
          <span className="text-muted">
            {isLogin ? "Don't have an account? " : "Already have an account? "}
            <Button 
              variant="link"
              className="p-0 fw-semibold text-decoration-none mb-1"
              onClick={toggleMode}
              style={{ color: '#667eea' }}
            >
              {isLogin ? 'Register' : 'Login'}
            </Button>
          </span>
        </div>
      </Modal.Body>
    </Modal>
  )
}

export default LoginModal
