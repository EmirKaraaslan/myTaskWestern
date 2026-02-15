import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

export function LoginPage() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [code, setCode] = useState('');
    const [step, setStep] = useState(1);
    const [userId, setUserId] = useState(null);
    const [error, setError] = useState('');

    const { login } = useAuth();
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        try {
            const res = await fetch('http://localhost:3001/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password }),
            });
            const data = await res.json();
            if (res.ok) {
                setUserId(data.userId);
                setStep(2);
            } else {
                setError(data.error || 'Login failed');
            }
        } catch (err) {
            setError('System Error');
        }
    };

    const handleVerify = async (e) => {
        e.preventDefault();
        setError('');
        try {
            const res = await fetch('http://localhost:3001/api/verify-2fa', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId, code }),
            });
            const data = await res.json();
            if (res.ok) {
                login(data.token, data.username);
                navigate('/');
            } else {
                setError(data.error || 'Verification failed');
            }
        } catch (err) {
            setError('System Error');
        }
    };

    return (
        <div className="auth-container">
            <div className="wanted-poster">
                <div className="poster-header">
                    <h1>WANTED</h1>
                    <p className="sub-text">Dead or Alive</p>
                </div>

                <div className="poster-content">
                    <h2>{step === 1 ? 'Login to Saloon' : 'Sheriff\'s Code'}</h2>
                    {error && <div className="error-msg">{error}</div>}

                    {step === 1 ? (
                        <form onSubmit={handleLogin}>
                            <div className="form-group">
                                <label>Codename (User)</label>
                                <input
                                    type="text"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Secret Password</label>
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                            </div>
                            <button type="submit" className="western-btn">
                                Saddle Up
                            </button>
                        </form>
                    ) : (
                        <form onSubmit={handleVerify}>
                            <p className="instruction">
                                Telegram sent to your outpost.<br />Enter the 6-digit code.
                            </p>
                            <div className="form-group">
                                <input
                                    type="text"
                                    value={code}
                                    onChange={(e) => setCode(e.target.value)}
                                    placeholder="000000"
                                    required
                                    maxLength={6}
                                    className="code-input"
                                />
                            </div>
                            <button type="submit" className="western-btn">
                                Verify Identity
                            </button>
                            <button
                                type="button"
                                onClick={() => setStep(1)}
                                className="back-btn"
                            >
                                « Go Back
                            </button>
                        </form>
                    )}

                    {step === 1 && (
                        <p className="auth-link">
                            New in town? <Link to="/register">Join the Posse</Link>
                        </p>
                    )}
                </div>
                <div className="nails">
                    <span className="nail tl"></span>
                    <span className="nail tr"></span>
                    <span className="nail bl"></span>
                    <span className="nail br"></span>
                </div>
            </div>

            <style>{`
        .auth-container {
            display: flex;
            justify-content: center;
            align-items: center;
            min-height: 100vh;
            padding: 1rem;
            background-color: #3e2723;
            background-image: 
                linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.5)),
                url("https://www.transparenttextures.com/patterns/wood-pattern.png"); 
        }

        .wanted-poster {
            background: #f4ebd0;
            padding: 2rem;
            width: 100%;
            max-width: 400px;
            box-shadow: 0 0 20px rgba(0,0,0,0.5);
            position: relative;
            transform: rotate(-1deg);
            border: 1px solid #d7ccc8;
        }
        
        /* Inner Border line for poster look */
        .wanted-poster::after {
            content: '';
            position: absolute;
            top: 10px; left: 10px; right: 10px; bottom: 10px;
            border: 2px solid #3e2723;
            pointer-events: none;
        }

        .poster-header {
            text-align: center;
            border-bottom: 2px solid #3e2723;
            margin: 0 1rem 1.5rem 1rem;
            padding-bottom: 0.5rem;
        }

        .poster-header h1 {
            font-size: 3.5rem;
            margin: 0;
            line-height: 1;
            color: #3e2723;
        }
        
        .sub-text {
            font-family: var(--font-heading);
            font-size: 1.2rem;
            margin: 0.5rem 0 0 0;
            color: #5d4037;
        }

        .poster-content h2 {
            text-align: center;
            font-size: 1.5rem;
            margin-bottom: 1.5rem;
            border-bottom: 1px dashed #8d6e63;
            padding-bottom: 0.5rem;
            display: inline-block;
            width: 100%;
        }

        .form-group {
            margin-bottom: 1.5rem;
            position: relative;
            z-index: 2;
        }

        .form-group label {
            display: block;
            margin-bottom: 0.25rem;
            font-weight: 700;
            font-size: 0.9rem;
            text-transform: uppercase;
        }

        .form-group input {
            width: 100%;
            padding: 0.5rem;
            background: transparent;
            border: none;
            border-bottom: 2px solid #3e2723;
            font-size: 1.1rem;
            color: #3e2723;
            font-family: 'Courier Prime', 'Courier New', monospace;
            font-weight: bold;
        }
        
        .form-group input:focus {
            background: rgba(139, 69, 19, 0.1);
        }

        .code-input {
            text-align: center;
            letter-spacing: 0.5rem;
            font-size: 1.5rem !important;
        }

        .western-btn {
            width: 100%;
            padding: 1rem;
            background: #3e2723;
            color: #f4ebd0;
            border: 2px solid #3e2723;
            font-size: 1.2rem;
            margin-top: 1rem;
            box-shadow: 3px 3px 0px #8d6e63;
            transition: transform 0.1s;
            position: relative;
            z-index: 2;
        }

        .western-btn:hover {
            background: #5d4037;
            transform: translate(1px, 1px);
            box-shadow: 2px 2px 0px #8d6e63;
        }
        
        .western-btn:active {
            transform: translate(3px, 3px);
            box-shadow: 0px 0px 0px;
        }

        .back-btn {
            margin-top: 1rem;
            background: transparent;
            color: #5d4037;
            width: 100%;
            font-size: 0.9rem;
            text-decoration: underline;
            z-index: 2;
            position: relative;
        }

        .error-msg {
            background: #3e2723;
            color: #ffccbc;
            padding: 0.5rem;
            text-align: center;
            margin-bottom: 1rem;
            font-family: 'Courier Prime', monospace;
            border: 1px dashed #ffccbc;
        }

        .auth-link {
            text-align: center;
            margin-top: 1.5rem;
            font-family: var(--font-body);
            font-size: 0.9rem;
            position: relative;
            z-index: 2;
        }

        .auth-link a {
            color: #8b4513;
            font-weight: 700;
            text-decoration: none;
            border-bottom: 1px dotted #8b4513;
        }
        
        /* Decorative Nails */
        .nail {
            position: absolute;
            width: 12px;
            height: 12px;
            background: radial-gradient(#5d4037 30%, #3e2723 100%);
            border-radius: 50%;
            box-shadow: 1px 1px 2px rgba(0,0,0,0.5);
            z-index: 1;
        }
        .tl { top: 15px; left: 15px; }
        .tr { top: 15px; right: 15px; }
        .bl { bottom: 15px; left: 15px; }
        .br { bottom: 15px; right: 15px; }
      `}</style>
        </div>
    );
}
