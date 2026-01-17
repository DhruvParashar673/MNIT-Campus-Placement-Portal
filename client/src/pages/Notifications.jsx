import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

const Notifications = () => {
    const { user } = useAuth();
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchNotifications = async () => {
            try {
                const config = { headers: { Authorization: `Bearer ${user.token}` } };
                const { data } = await axios.get(`${import.meta.env.VITE_API_URL}/api/notifications`, config);
                setNotifications(data);
                setLoading(false);
            } catch (error) {
                console.error(error);
                setLoading(false);
            }
        };
        fetchNotifications();
    }, [user.token]);

    const markAsRead = async (id) => {
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            await axios.patch(`${import.meta.env.VITE_API_URL}/api/notifications/${id}/read`, {}, config);
            setNotifications(notifications.map(n => n._id === id ? { ...n, read: true } : n));
        } catch (error) {
            console.error(error);
        }
    };

    if (loading) return <div className="container" style={{ padding: '2rem' }}>Loading...</div>;

    return (
        <div className="container" style={{ padding: '2rem 0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h1 className="text-gradient" style={{ fontSize: '2.5rem' }}>Notifications</h1>
                <Link to="/" className="btn btn-outline">Back to Dashboard</Link>
            </div>

            <div className="card">
                {notifications.length === 0 ? (
                    <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No notifications.</p>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {notifications.map(notification => (
                            <div
                                key={notification._id}
                                style={{
                                    padding: '1rem',
                                    borderBottom: '1px solid var(--border)',
                                    background: notification.read ? 'transparent' : 'rgba(99, 102, 241, 0.1)',
                                    borderRadius: '0.5rem',
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center'
                                }}
                            >
                                <div>
                                    <h4 style={{ marginBottom: '0.25rem', color: notification.read ? 'var(--text-main)' : 'var(--primary)' }}>{notification.title}</h4>
                                    <p style={{ color: 'var(--text-muted)' }}>{notification.message}</p>
                                    <span style={{ fontSize: '0.8rem', color: 'gray' }}>{new Date(notification.createdAt).toLocaleString()}</span>
                                </div>
                                {!notification.read && (
                                    <button onClick={() => markAsRead(notification._id)} className="btn btn-primary" style={{ fontSize: '0.8rem', padding: '0.25rem 0.75rem' }}>
                                        Mark Read
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Notifications;
