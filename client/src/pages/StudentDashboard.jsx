import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

const StudentDashboard = () => {
    const { user } = useAuth();
    const [drives, setDrives] = useState([]);
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [msg, setMsg] = useState({ type: '', content: '' });

    const fetchData = async () => {
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            const drivesRes = await axios.get(`${import.meta.env.VITE_API_URL}/api/drives/eligible`, config);
            setDrives(drivesRes.data);

            const appsRes = await axios.get(`${import.meta.env.VITE_API_URL}/api/applications/my`, config);
            setApplications(appsRes.data);

            setLoading(false);
        } catch (error) {
            console.error(error);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [user.token]);

    const handleApply = async (driveId) => {
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            await axios.post(`${import.meta.env.VITE_API_URL}/api/applications/${driveId}`, {}, config);
            setMsg({ type: 'success', content: 'Applied successfully!' });
            fetchData();
            setTimeout(() => setMsg({ type: '', content: '' }), 3000);
        } catch (error) {
            setMsg({ type: 'error', content: error.response?.data?.message || 'Application failed' });
            setTimeout(() => setMsg({ type: '', content: '' }), 3000);
        }
    };

    const hasApplied = (driveId) => {
        return applications.some(app => app.drive._id === driveId || app.drive === driveId);
    };

    const isExpired = (deadline) => {
        return new Date() > new Date(deadline);
    };

    if (loading) return <div className="container" style={{ padding: '2rem' }}>Loading...</div>;

    return (
        <div className="container" style={{ padding: '2rem 0' }}>
            <h1 className="text-gradient" style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>Student Dashboard</h1>

            {msg.content && (
                <div style={{
                    padding: '1rem',
                    borderRadius: '0.5rem',
                    marginBottom: '1rem',
                    background: msg.type === 'success' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                    color: msg.type === 'success' ? '#10b981' : '#ef4444',
                    border: `1px solid ${msg.type === 'success' ? '#10b981' : '#ef4444'}`
                }}>
                    {msg.content}
                </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '2rem', alignItems: 'start' }}>

                {/* Profile Card */}
                <div className="card" style={{ position: 'sticky', top: '100px' }}>
                    <h3 style={{ marginBottom: '1rem' }}>My Profile</h3>
                    <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        <li><strong>Name:</strong> {user?.name}</li>
                        <li><strong>Branch:</strong> {user?.branch}</li>
                        <li><strong>Roll No:</strong> {user?.rollNo}</li>
                        <li><strong>CGPA:</strong> {user?.cgpa}</li>
                        <li><strong>Backlogs:</strong> {user?.backlogs}</li>
                        <li><strong>Gender:</strong> {user?.gender}</li>
                    </ul>
                    <Link to="/my-applications" className="btn btn-outline" style={{ display: 'block', textAlign: 'center', width: '100%', marginTop: '1rem' }}>
                        View My Applications
                    </Link>
                </div>

                {/* Drives List */}
                <div>
                    <h3 style={{ marginBottom: '1.5rem' }}>Eligible Opportunities</h3>
                    {drives.length === 0 ? (
                        <p style={{ color: 'var(--text-muted)' }}>No eligible drives found matching your profile.</p>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {drives.map(drive => {
                                const expired = isExpired(drive.deadline);
                                return (
                                    <div key={drive._id} className="card" style={{ transition: 'transform 0.2s', opacity: expired ? 0.7 : 1 }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '1rem' }}>
                                            <div style={{ display: 'flex', gap: '1rem' }}>
                                                <img src={drive.company?.logo} alt="logo" style={{ width: '60px', height: '60px', borderRadius: '0.5rem', objectFit: 'cover', background: 'white' }} />
                                                <div>
                                                    <h3 style={{ fontSize: '1.4rem' }}>{drive.role}</h3>
                                                    <p style={{ color: 'var(--primary)', fontWeight: '500' }}>{drive.company?.name}</p>
                                                </div>
                                            </div>
                                            <div style={{ textAlign: 'right' }}>
                                                <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--success)' }}>₹{drive.ctc} LPA</div>
                                                {expired ? (
                                                    <div style={{
                                                        display: 'inline-block',
                                                        padding: '0.25rem 0.5rem',
                                                        borderRadius: '0.25rem',
                                                        background: 'rgba(239, 68, 68, 0.1)',
                                                        color: '#ef4444',
                                                        fontSize: '0.8rem',
                                                        marginTop: '0.5rem'
                                                    }}>
                                                        Expired
                                                    </div>
                                                ) : (
                                                    <div style={{
                                                        display: 'inline-block',
                                                        padding: '0.25rem 0.5rem',
                                                        borderRadius: '0.25rem',
                                                        background: 'rgba(16, 185, 129, 0.1)',
                                                        color: '#10b981',
                                                        fontSize: '0.8rem',
                                                        marginTop: '0.5rem'
                                                    }}>
                                                        Eligible
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem', marginBottom: '1.5rem', background: 'rgba(0,0,0,0.2)', padding: '1rem', borderRadius: '0.5rem' }}>
                                            <div>
                                                <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Min CGPA</span>
                                                <div style={{ fontWeight: '600' }}>{drive.minCgpa}</div>
                                            </div>
                                            <div>
                                                <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Deadline</span>
                                                <div style={{ fontWeight: '600' }}>{new Date(drive.deadline).toLocaleDateString()}</div>
                                            </div>
                                            <div>
                                                <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Eligible Branches</span>
                                                <div style={{ fontWeight: '600', fontSize: '0.9rem' }}>{drive.allowedBranches.join(', ')}</div>
                                            </div>
                                        </div>

                                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                                            <a href={drive.jdUrl} target="_blank" rel="noopener noreferrer" className="btn btn-outline">View JD</a>

                                            {hasApplied(drive._id) ? (
                                                <button className="btn" disabled style={{ background: 'var(--text-muted)', cursor: 'not-allowed', color: 'white' }}>Applied</button>
                                            ) : expired ? (
                                                <button className="btn" disabled style={{ background: 'var(--text-muted)', cursor: 'not-allowed', color: 'white' }}>Deadline Passed</button>
                                            ) : (
                                                <button className="btn btn-primary" onClick={() => handleApply(drive._id)}>Apply Now</button>
                                            )}
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
};

export default StudentDashboard;
