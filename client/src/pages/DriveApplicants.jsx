import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useParams, Link } from 'react-router-dom';

const DriveApplicants = () => {
    const { user } = useAuth();
    const { driveId } = useParams();
    const [applicants, setApplicants] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchApplicants = async () => {
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            const { data } = await axios.get(`${import.meta.env.VITE_API_URL}/api/drives/${driveId}/applicants`, config);
            setApplicants(data);
            setLoading(false);
        } catch (error) {
            console.error(error);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchApplicants();
    }, [driveId, user.token]);

    const handleStatusUpdate = async (appId, newStatus) => {
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            await axios.patch(`http://localhost:5000/api/applications/${appId}/status`, { status: newStatus }, config);
            // Optimistic update or refetch
            setApplicants(applicants.map(app =>
                app._id === appId ? { ...app, status: newStatus } : app
            ));
        } catch (error) {
            console.error(error);
            alert('Failed to update status');
        }
    };

    if (loading) return <div className="container" style={{ padding: '2rem' }}>Loading...</div>;

    return (
        <div className="container" style={{ padding: '2rem 0' }}>
            <div style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h1 className="text-gradient" style={{ fontSize: '2.5rem' }}>Applicants</h1>
                <Link to="/admin" className="btn btn-outline">Back to Dashboard</Link>
            </div>

            <div className="card">
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '800px' }}>
                        <thead>
                            <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--border)' }}>
                                <th style={{ padding: '1rem' }}>Name</th>
                                <th style={{ padding: '1rem' }}>Roll No</th>
                                <th style={{ padding: '1rem' }}>Branch</th>
                                <th style={{ padding: '1rem' }}>CGPA</th>
                                <th style={{ padding: '1rem' }}>Status</th>
                                <th style={{ padding: '1rem' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {applicants.map(app => (
                                <tr key={app._id} style={{ borderBottom: '1px solid var(--border)' }}>
                                    <td style={{ padding: '1rem' }}>{app.student?.name}</td>
                                    <td style={{ padding: '1rem' }}>{app.student?.rollNo}</td>
                                    <td style={{ padding: '1rem' }}>{app.student?.branch}</td>
                                    <td style={{ padding: '1rem' }}>{app.student?.cgpa}</td>
                                    <td style={{ padding: '1rem' }}>
                                        <span style={{
                                            padding: '0.25rem 0.75rem',
                                            borderRadius: '1rem',
                                            fontSize: '0.875rem',
                                            background: app.status === 'shortlisted' ? 'rgba(16, 185, 129, 0.2)' : app.status === 'rejected' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(245, 158, 11, 0.2)',
                                            color: app.status === 'shortlisted' ? '#10b981' : app.status === 'rejected' ? '#ef4444' : '#f59e0b'
                                        }}>
                                            {app.status}
                                        </span>
                                    </td>
                                    <td style={{ padding: '1rem' }}>
                                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                                            <button
                                                onClick={() => handleStatusUpdate(app._id, 'shortlisted')}
                                                className="btn"
                                                disabled={app.status === 'shortlisted'}
                                                style={{ padding: '0.5rem', background: '#10b98120', color: '#10b981', border: '1px solid #10b981' }}
                                            >
                                                Shortlist
                                            </button>
                                            <button
                                                onClick={() => handleStatusUpdate(app._id, 'rejected')}
                                                className="btn"
                                                disabled={app.status === 'rejected'}
                                                style={{ padding: '0.5rem', background: '#ef444420', color: '#ef4444', border: '1px solid #ef4444' }}
                                            >
                                                Reject
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {applicants.length === 0 && <p style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>No applicants yet.</p>}
                </div>
            </div>
        </div>
    );
};

export default DriveApplicants;
