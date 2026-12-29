
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './Login.css';

const Login = () => {
    const { login } = useAuth();
    const navigate = useNavigate();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (event) => {
        event.preventDefault();

        setError('');
        setLoading(true);

        try {
            const loggedInUser = await login(email, password);

            if (
                loggedInUser.role === 'CLIENT'
            ) {
                navigate('/client');
            } else if (
                loggedInUser.role === 'PARTNER'
            ) {
                navigate('/partner');
            } else {
                navigate('/dashboard');
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Login failed. Please check your credentials.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">
            <div className="login-decoration">
                <div className="decoration-content">
                    <div className="brand-mark">U</div>

                    <h1>UrbanCRM</h1>

                    <p>
                        Manage relationships.
                        <br />
                        Grow your business.
                    </p>

                    <div className="decoration-footer">
                        Smart business management
                    </div>
                </div>
            </div>

            <div className="login-content">
                <div className="login-form-container">
                    <div className="mobile-brand">
                        <div className="brand-mark">U</div>
                        <span>UrbanCRM</span>
                    </div>

                    <div className="login-heading">
                        <span className="login-eyebrow">
                            WELCOME BACK
                        </span>

                        <h2>Sign in to your account</h2>

                        <p>
                            Enter your credentials to access your workspace.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label htmlFor="email">
                                Email address
                            </label>

                            <input
                                id="email"
                                type="email"
                                placeholder="name@company.com"
                                value={email}
                                onChange={(event) =>
                                    setEmail(event.target.value)
                                }
                                required
                                autoComplete="email"
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="password">
                                Password
                            </label>

                            <input
                                id="password"
                                type="password"
                                placeholder="Enter your password"
                                value={password}
                                onChange={(event) =>
                                    setPassword(event.target.value)
                                }
                                required
                                autoComplete="current-password"
                            />
                        </div>

                        {error && (
                            <div className="login-error">
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            className="login-button"
                            disabled={loading}
                        >
                            {loading ? 'Signing in...' : 'Sign in'}
                        </button>
                    </form>

                    <p className="login-footer">
                        UrbanCRM · Business Management Platform
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Login;
