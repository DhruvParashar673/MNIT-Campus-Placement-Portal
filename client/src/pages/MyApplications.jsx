import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

const MyApplications = () => {
    const { user } = useAuth();
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchApplications = async () => {
            try {
                const config = { headers: { Authorization: `Bearer ${user.token}` } };
                const { data } = await axios.get(`${import.meta.env.VITE_API_URL}/api/applications/my`, config);
                setApplications(data);
                setLoading(false);
            } catch (error) {
                console.error(error);
                setLoading(false);
            }
        };
        fetchApplications();
    }, [user.token]);

    const getStatusColor = (status) => {
        switch (status) {
            case 'shortlisted': return 'var(--success)';
            case 'rejected': return 'var(--error)';
            default: return 'var(--warning, #f59e0b)';
        }
    };

    if (loading) return <div className="container" style={{ padding: '2rem' }}>Loading...</div>;

    return (
        <div className="container" style={{ padding: '2rem 0' }}>
            <div style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h1 className="text-gradient" style={{ fontSize: '2.5rem' }}>My Applications</h1>
                <Link to="/student" className="btn btn-outline">Back to Dashboard</Link>
            </div>

            {applications.length === 0 ? (
                <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
                    <p style={{ color: 'var(--text-muted)', fontSize: '1.2rem' }}>You haven't applied to any drives yet.</p>
                    <Link to="/student" className="btn btn-primary" style={{ marginTop: '1rem' }}>Browse Drives</Link>
                </div>
            ) : (
                <div style={{ display: 'grid', gap: '1rem' }}>
                    {applications.map(app => (
                        <div key={app._id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                                <img
                                    src={app.drive?.company?.logo}
                                    alt="logo"
                                    style={{ width: '60px', height: '60px', borderRadius: '0.5rem', objectFit: 'cover', background: 'white' }}
                                />
                                <div>
                                    <h3 style={{ fontSize: '1.2rem' }}>{app.drive?.role}</h3>
                                    <p style={{ color: 'var(--text-muted)' }}>{app.drive?.company?.name}</p>
                                    <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Applied on: {new Date(app.createdAt).toLocaleDateString()}</p>
                                </div>
                            </div>
                            <div style={{ textAlign: 'center' }}>
                                <div style={{
                                    padding: '0.5rem 1rem',
                                    borderRadius: '2rem',
                                    background: `${getStatusColor(app.status)}20`,
                                    color: getStatusColor(app.status),
                                    fontWeight: 'bold',
                                    textTransform: 'capitalize',
                                    border: `1px solid ${getStatusColor(app.status)}`
                                }}>
                                    {app.status}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default MyApplications;
