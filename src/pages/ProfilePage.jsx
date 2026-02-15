import React, { useState, useEffect } from 'react';
import { User, Camera, Save, ArrowLeft, Mail, Key } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function ProfilePage() {
    const { user, updateUser } = useAuth();
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        full_name: '',
        username: '',
        email: '',
        password: '',
        profile_pic: null
    });
    const [previewUrl, setPreviewUrl] = useState(null);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        // Fetch fresh profile data
        const fetchProfile = async () => {
            try {
                const res = await fetch('http://localhost:3001/api/user/profile', {
                    headers: { 'Authorization': `Bearer ${user.token}` }
                });
                if (res.ok) {
                    const data = await res.json();
                    setFormData(prev => ({
                        ...prev,
                        full_name: data.full_name || '',
                        username: data.username || '',
                        email: data.email || ''
                    }));
                    if (data.profile_pic) {
                        // Check if it's a URL path (starts with /uploads) or Base64 (starts with data:)
                        const isBase64 = data.profile_pic.startsWith('data:');
                        const url = isBase64 ? data.profile_pic : `http://localhost:3001${data.profile_pic}`;
                        setPreviewUrl(url);
                    }
                }
            } catch (err) {
                console.error("Failed to load profile", err);
            }
        };
        fetchProfile();
    }, [user.token]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setFormData({ ...formData, profile_pic: file });
            setPreviewUrl(URL.createObjectURL(file));
        }
    };

    const convertToBase64 = (file) => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve(reader.result);
            reader.onerror = error => reject(error);
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            let profilePicBase64 = null;
            if (formData.profile_pic instanceof File) {
                profilePicBase64 = await convertToBase64(formData.profile_pic);
            }

            const payload = {
                full_name: formData.full_name,
                username: formData.username,
                email: formData.email,
                ...(formData.password && { password: formData.password }),
                ...(profilePicBase64 && { profile_pic: profilePicBase64 })
            };

            const res = await fetch('http://localhost:3001/api/user/profile', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${user.token}`
                },
                body: JSON.stringify(payload)
            });

            if (res.ok) {
                const result = await res.json();
                alert("Profile Updated Sheriff!");
                updateUser(result.user);
            } else {
                let errorMsg = "Update failed";
                try {
                    const err = await res.json();
                    errorMsg = err.error || errorMsg;
                } catch (e) {
                    console.error("Non-JSON error response", e);
                }
                alert(errorMsg);
            }
        } catch (err) {
            console.error(err);
            alert("Connection error");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="profile-page">
            <div className="profile-card">
                <button className="back-btn" onClick={() => navigate('/board')}>
                    <ArrowLeft size={20} /> Back to Town
                </button>

                <h1 className="wanted-title">SHERIFF PROFILE</h1>

                <form onSubmit={handleSubmit} className="profile-form">
                    <div className="photo-section">
                        <div className="photo-frame">
                            {previewUrl ? (
                                <img src={previewUrl} alt="Profile" className="profile-img" />
                            ) : (
                                <div className="profile-placeholder">
                                    <User size={64} color="#8b4513" />
                                </div>
                            )}
                            <label className="camera-btn">
                                <Camera size={20} />
                                <input type="file" onChange={handleFileChange} accept="image/*" hidden />
                            </label>
                        </div>
                    </div>

                    <div className="fields-section">
                        <div className="form-group">
                            <label>Sheriff Name (Full Name)</label>
                            <input
                                type="text"
                                name="full_name"
                                value={formData.full_name}
                                onChange={handleChange}
                                placeholder="Enter your name"
                            />
                        </div>

                        <div className="form-group">
                            <label>Badge Name (Username)</label>
                            <input
                                type="text"
                                name="username"
                                value={formData.username}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="form-group">
                            <label><Mail size={16} /> Email Address</label>
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="form-group">
                            <label><Key size={16} /> New Password (Optional)</label>
                            <input
                                type="password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                placeholder="Leave blank to keep current"
                            />
                        </div>

                        <button type="submit" className="save-btn" disabled={isLoading}>
                            <Save size={20} />
                            {isLoading ? 'Saving...' : 'Update Records'}
                        </button>
                    </div>
                </form>
            </div>

            <style>{`
                .profile-page {
                    min-height: 100vh;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    background-image: 
                        linear-gradient(rgba(0,0,0,0.3), rgba(0,0,0,0.3)),
                        url("https://www.transparenttextures.com/patterns/wood-pattern.png");
                    background-size: cover;
                    padding: 2rem;
                }

                .profile-card {
                    background: #f4ebd0;
                    width: 100%;
                    max-width: 800px;
                    padding: 3rem;
                    box-shadow: 0 10px 30px rgba(0,0,0,0.5);
                    border: 1px solid #d7ccc8;
                    position: relative;
                    /* Paper texture effect */
                    background-image: url("https://www.transparenttextures.com/patterns/aged-paper.png");
                }

                /* Nails */
                .profile-card::after, .profile-card::before {
                    content: '';
                    position: absolute;
                    width: 16px;
                    height: 16px;
                    border-radius: 50%;
                    background: radial-gradient(#5d4037 30%, #3e2723 100%);
                    box-shadow: 2px 2px 4px rgba(0,0,0,0.4);
                }
                .profile-card::before { top: 15px; left: 15px; }
                .profile-card::after { top: 15px; right: 15px; }

                .wanted-title {
                    text-align: center;
                    font-family: 'Rye', serif;
                    font-size: 3rem;
                    color: #3e2723;
                    margin-bottom: 2rem;
                    border-bottom: 4px double #8b4513;
                    padding-bottom: 1rem;
                }

                .back-btn {
                    position: absolute;
                    top: 20px;
                    left: 40px;
                    background: transparent;
                    border: none;
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    color: #8b4513;
                    font-weight: bold;
                    cursor: pointer;
                    transition: transform 0.2s;
                }
                .back-btn:hover { transform: translateX(-5px); }

                .profile-form {
                    display: flex;
                    gap: 3rem;
                    align-items: start;
                }

                .photo-section {
                    flex-shrink: 0;
                    text-align: center;
                }

                .photo-frame {
                    width: 200px;
                    height: 200px;
                    border: 8px solid #5d4037;
                    background: #d7ccc8;
                    position: relative;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    box-shadow: 5px 5px 15px rgba(0,0,0,0.3);
                    overflow: hidden;
                }

                .profile-img {
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                    /* Sepia filter for old photo look */
                    filter: sepia(0.4) contrast(1.1); 
                }

                .camera-btn {
                    position: absolute;
                    bottom: 0;
                    right: 0;
                    background: #8b4513;
                    color: #f4ebd0;
                    padding: 0.5rem;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    transition: background 0.2s;
                }
                .camera-btn:hover { background: #5d4037; }

                .fields-section {
                    flex: 1;
                    display: flex;
                    flex-direction: column;
                    gap: 1.5rem;
                }

                .form-group {
                    display: flex;
                    flex-direction: column;
                    gap: 0.5rem;
                }

                .form-group label {
                    font-weight: bold;
                    color: #5d4037;
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                }

                .form-group input {
                    padding: 0.8rem;
                    background: rgba(255, 255, 255, 0.5);
                    border: 2px solid #8d6e63;
                    border-radius: 4px;
                    font-family: 'Roboto Slab', serif;
                    font-size: 1rem;
                    color: #3e2723;
                }
                .form-group input:focus {
                    background: #fff;
                    border-color: #3e2723;
                    outline: none;
                }

                .save-btn {
                    margin-top: 1rem;
                    background: #3e2723;
                    color: #f4ebd0;
                    border: none;
                    padding: 1rem;
                    font-size: 1.2rem;
                    font-family: 'Rye', serif;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 0.5rem;
                    box-shadow: 0 4px 6px rgba(0,0,0,0.2);
                    transition: all 0.2s;
                }
                .save-btn:hover {
                    background: #5d4037;
                    transform: translateY(-2px);
                }
                .save-btn:active { transform: translateY(0); }

                @media (max-width: 768px) {
                    .profile-form { flex-direction: column; align-items: center; }
                    .back-btn { top: 10px; left: 10px; }
                    .profile-card { padding: 2rem 1rem; }
                    .wanted-title { font-size: 2rem; margin-top: 2rem; }
                }
            `}</style>
        </div>
    );
}
