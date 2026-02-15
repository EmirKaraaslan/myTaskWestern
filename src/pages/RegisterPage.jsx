import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

export function RegisterPage() {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            const res = await fetch('http://localhost:3001/api/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, email, password }),
            });
            const data = await res.json();
            if (res.ok) {
                navigate('/login');
            } else {
                setError(data.error || 'Registration failed');
            }
        } catch (err) {
            setError('System Error');
        }
    };

    return (
        <div className="auth-container">
            <div className="wanted-poster">
                <div className="poster-header">
                    <h1>REWARD</h1>
                    <p className="sub-text">For New Recruits</p>
                </div>

                <div className="poster-content">
                    {error && <div className="error-msg">{error}</div>}
                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label>Alias (Username)</label>
                            <input
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label>Contact (Email)</label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label>Secret Phrase</label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>
                        <button type="submit" className="western-btn">
                            Join the Gang
                        </button>
                    </form>
                    <p className="auth-link">
                        Already in? <Link to="/login">Enter Saloon</Link>
                    </p>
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
            transform: rotate(1deg); /* Slight tilt opposite to login */
            border: 1px solid #d7ccc8;
        }
        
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
