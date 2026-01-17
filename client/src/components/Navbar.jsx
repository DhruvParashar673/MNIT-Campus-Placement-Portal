import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [unreadCount, setUnreadCount] = useState(0);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    useEffect(() => {
        if (user) {
            const fetchUnread = async () => {
                try {
                    const config = { headers: { Authorization: `Bearer ${user.token}` } };
                    const { data } = await axios.get('http://localhost:5000/api/notifications', config);
                    const unread = data.filter(n => !n.read).length;
                    setUnreadCount(unread);
                } catch (err) {
                    console.error(err);
                }
            };
            fetchUnread();

            // FCM Permission
            const initFCM = async () => {
                try {
                    const { requestPermission } = await import('../firebase');
                    const token = await requestPermission();
                    if (token) {
                        const config = { headers: { Authorization: `Bearer ${user.token}` } };
                        await axios.patch(`${import.meta.env.VITE_API_URL}/api/users/fcm-token`, { fcmToken: token }, config);
                        console.log('FCM Token registered', token);
                    }
                } catch (e) {
                    console.error('FCM Init Error', e);
                }
            };
            initFCM();

            // Poll every 30 seconds for simplicity in this demo
            const interval = setInterval(fetchUnread, 30000);
            return () => clearInterval(interval);
        }
    }, [user]);

    return (
        <nav style={{
            borderBottom: '1px solid var(--border)',
            backdropFilter: 'blur(10px)',
            position: 'sticky',
            top: 0,
            zIndex: 50,
            backgroundColor: 'rgba(15, 23, 42, 0.8)'
        }}>
            <div className="container" style={{
                height: '70px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
            }}>
                <Link to={user?.role === 'admin' ? '/admin' : '/student'} style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>
                    MNIT <span className="text-gradient">Portal</span>
                </Link>
                <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                    {!user ? (
                        <>
                            <Link to="/login" style={{ color: 'var(--text-muted)', fontWeight: 500 }}>Login</Link>
                            <Link to="/signup" className="btn btn-primary">Sign Up</Link>
                        </>
                    ) : (
                        <>
                            <Link to="/notifications" style={{ position: 'relative', marginRight: '0.5rem' }}>
                                <span style={{ fontSize: '1.2rem' }}>🔔</span>
                                {unreadCount > 0 && (
                                    <span style={{
                                        position: 'absolute',
                                        top: '-5px',
                                        right: '-5px',
                                        background: 'var(--error)',
                                        color: 'white',
                                        borderRadius: '50%',
                                        width: '18px',
                                        height: '18px',
                                        fontSize: '0.7rem',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontWeight: 'bold'
                                    }}>{unreadCount}</span>
                                )}
                            </Link>
                            <span style={{ color: 'var(--text-muted)' }}>{user.name}</span>
                            <button onClick={handleLogout} className="btn btn-outline" style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}>
                                Logout
                            </button>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
