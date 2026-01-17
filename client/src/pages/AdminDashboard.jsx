import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

const AdminDashboard = () => {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState('overview');
    const [companies, setCompanies] = useState([]);
    const [drives, setDrives] = useState([]);

    // Forms State
    const [companyForm, setCompanyForm] = useState({ name: '', logo: '', description: '' });
    const [driveForm, setDriveForm] = useState({
        company: '',
        role: '',
        ctc: '',
        minCgpa: 0,
        allowedBranches: '', // comma separated input
        allowBacklogs: false,
        diversityHiring: false,
        deadline: '',
        jdUrl: ''
    });

    const [message, setMessage] = useState('');

    // Fetch Data
    const fetchCompanies = async () => {
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            const { data } = await axios.get(`${import.meta.env.VITE_API_URL}/api/companies`, config);
            setCompanies(data);
        } catch (error) {
            console.error(error);
        }
    };

    const fetchDrives = async () => {
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            const { data } = await axios.get(`${import.meta.env.VITE_API_URL}/api/drives`, config);
            setDrives(data);
        } catch (error) {
            console.error(error);
        }
    };

    useEffect(() => {
        if (activeTab === 'companies' || activeTab === 'drives') {
            fetchCompanies();
        }
        if (activeTab === 'drives') {
            fetchDrives();
        }
    }, [activeTab, user.token]);

    // Handlers
    const handleCompanySubmit = async (e) => {
        e.preventDefault();
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            await axios.post(`${import.meta.env.VITE_API_URL}/api/companies`, companyForm, config);
            setMessage('Company added successfully');
            setCompanyForm({ name: '', logo: '', description: '' });
            fetchCompanies();
        } catch (error) {
            setMessage('Error adding company');
        }
    };

    const handleDriveSubmit = async (e) => {
        e.preventDefault();
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            const payload = {
                ...driveForm,
                allowedBranches: driveForm.allowedBranches.split(',').map(b => b.trim())
            };
            await axios.post(`${import.meta.env.VITE_API_URL}/api/drives`, payload, config);
            setMessage('Drive added successfully');
            setDriveForm({
                company: '', role: '', ctc: '', minCgpa: 0, allowedBranches: '',
                allowBacklogs: false, diversityHiring: false, deadline: '', jdUrl: ''
            });
            fetchDrives();
        } catch (error) {
            console.error(error);
            setMessage('Error adding drive: ' + (error.response?.data?.message || error.message));
        }
    };

    return (
        <div className="container" style={{ padding: '2rem 0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h1 className="text-gradient" style={{ fontSize: '2.5rem' }}>Admin Dashboard</h1>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <button onClick={() => setActiveTab('overview')} className={`btn ${activeTab === 'overview' ? 'btn-primary' : 'btn-outline'}`}>Overview</button>
                    <button onClick={() => setActiveTab('companies')} className={`btn ${activeTab === 'companies' ? 'btn-primary' : 'btn-outline'}`}>Companies</button>
                    <button onClick={() => setActiveTab('drives')} className={`btn ${activeTab === 'drives' ? 'btn-primary' : 'btn-outline'}`}>Drives</button>
                </div>
            </div>

            {message && <div style={{ padding: '1rem', background: 'rgba(16, 185, 129, 0.2)', borderRadius: '0.5rem', marginBottom: '1rem', color: '#10b981' }}>{message}</div>}

            {activeTab === 'overview' && (
                <div className="card">
                    <h3 style={{ marginBottom: '1rem' }}>Welcome, {user?.name}</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                        <div style={{ background: 'rgba(99, 102, 241, 0.1)', padding: '1.5rem', borderRadius: '0.5rem', border: '1px solid var(--primary)' }}>
                            <h4>Active Drives</h4>
                            <p style={{ fontSize: '2rem', fontWeight: 'bold' }}>{drives.length}</p>
                        </div>
                        <div style={{ background: 'rgba(236, 72, 153, 0.1)', padding: '1.5rem', borderRadius: '0.5rem', border: '1px solid var(--secondary)' }}>
                            <h4>Companies</h4>
                            <p style={{ fontSize: '2rem', fontWeight: 'bold' }}>{companies.length}</p>
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'companies' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                    <div className="card">
                        <h3 style={{ marginBottom: '1rem' }}>Add Company</h3>
                        <form onSubmit={handleCompanySubmit}>
                            <div className="input-group">
                                <label className="input-label">Company Name</label>
                                <input className="input-field" value={companyForm.name} onChange={e => setCompanyForm({ ...companyForm, name: e.target.value })} required />
                            </div>
                            <div className="input-group">
                                <label className="input-label">Logo URL</label>
                                <input className="input-field" value={companyForm.logo} onChange={e => setCompanyForm({ ...companyForm, logo: e.target.value })} required />
                            </div>
                            <div className="input-group">
                                <label className="input-label">Description</label>
                                <textarea className="input-field" value={companyForm.description} onChange={e => setCompanyForm({ ...companyForm, description: e.target.value })} required />
                            </div>
                            <button type="submit" className="btn btn-primary">Add Company</button>
                        </form>
                    </div>
                    <div className="card">
                        <h3 style={{ marginBottom: '1rem' }}>Existing Companies</h3>
                        <ul style={{ listStyle: 'none' }}>
                            {companies.map(c => (
                                <li key={c._id} style={{ padding: '0.5rem', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                    <img src={c.logo} alt={c.name} style={{ width: '30px', height: '30px', borderRadius: '50%', objectFit: 'cover' }} />
                                    <span>{c.name}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            )}

            {activeTab === 'drives' && (
                <div style={{ display: 'grid', gridTemplateColumns: '400px 1fr', gap: '2rem' }}>
                    <div className="card" style={{ height: 'fit-content' }}>
                        <h3 style={{ marginBottom: '1rem' }}>Add Drive</h3>
                        <form onSubmit={handleDriveSubmit}>
                            <div className="input-group">
                                <label className="input-label">Company</label>
                                <select className="input-field" value={driveForm.company} onChange={e => setDriveForm({ ...driveForm, company: e.target.value })} required>
                                    <option value="">Select Company</option>
                                    {companies.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                                </select>
                            </div>
                            <div className="input-group">
                                <label className="input-label">Role</label>
                                <input className="input-field" value={driveForm.role} onChange={e => setDriveForm({ ...driveForm, role: e.target.value })} required />
                            </div>
                            <div className="input-group">
                                <label className="input-label">CTC (LPA)</label>
                                <input type="number" className="input-field" value={driveForm.ctc} onChange={e => setDriveForm({ ...driveForm, ctc: e.target.value })} required />
                            </div>
                            <div className="input-group">
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                    <div>
                                        <label className="input-label">Min CGPA</label>
                                        <input type="number" step="0.1" className="input-field" value={driveForm.minCgpa} onChange={e => setDriveForm({ ...driveForm, minCgpa: e.target.value })} required />
                                    </div>
                                    <div>
                                        <label className="input-label">Deadline</label>
                                        <input type="date" className="input-field" value={driveForm.deadline} onChange={e => setDriveForm({ ...driveForm, deadline: e.target.value })} required />
                                    </div>
                                </div>
                            </div>
                            <div className="input-group">
                                <label className="input-label">Allowed Branches (comma separated)</label>
                                <input className="input-field" value={driveForm.allowedBranches} onChange={e => setDriveForm({ ...driveForm, allowedBranches: e.target.value })} required placeholder="CSE, ECE, ME" />
                            </div>
                            <div className="input-group">
                                <label className="input-label">JD URL</label>
                                <input className="input-field" value={driveForm.jdUrl} onChange={e => setDriveForm({ ...driveForm, jdUrl: e.target.value })} required />
                            </div>
                            <div className="input-group" style={{ display: 'flex', gap: '1rem' }}>
                                <label style={{ display: 'flex', gap: '0.5rem', cursor: 'pointer' }}>
                                    <input type="checkbox" checked={driveForm.allowBacklogs} onChange={e => setDriveForm({ ...driveForm, allowBacklogs: e.target.checked })} /> Allow Backlogs
                                </label>
                                <label style={{ display: 'flex', gap: '0.5rem', cursor: 'pointer' }}>
                                    <input type="checkbox" checked={driveForm.diversityHiring} onChange={e => setDriveForm({ ...driveForm, diversityHiring: e.target.checked })} /> Diversity Hiring
                                </label>
                            </div>
                            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Create Drive</button>
                        </form>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <h3 style={{ marginBottom: '0.5rem' }}>All Drives</h3>
                        {drives.map(drive => (
                            <div key={drive._id} className="card" style={{ padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                    <img src={drive.company?.logo} alt="logo" style={{ width: '50px', height: '50px', borderRadius: '0.5rem', objectFit: 'cover' }} />
                                    <div>
                                        <h4 style={{ fontSize: '1.2rem' }}>{drive.role}</h4>
                                        <p style={{ color: 'var(--text-muted)' }}>{drive.company?.name}</p>
                                    </div>
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <p style={{ fontWeight: 'bold', fontSize: '1.1rem', color: 'var(--success)' }}>₹{drive.ctc} LPA</p>
                                    <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Deadline: {new Date(drive.deadline).toLocaleDateString()}</p>
                                    <div style={{ marginTop: '0.5rem', display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                                        <Link to={`/admin/drive/${drive._id}`} className="btn btn-outline" style={{ fontSize: '0.8rem', padding: '0.25rem 0.5rem' }}>
                                            View Applicants
                                        </Link>
                                        <button
                                            className="btn"
                                            style={{ fontSize: '0.8rem', padding: '0.25rem 0.5rem', color: '#ef4444', border: '1px solid #ef4444', background: 'transparent' }}
                                            onClick={async () => {
                                                if (confirm('Are you sure you want to delete this drive?')) {
                                                    try {
                                                        const config = { headers: { Authorization: `Bearer ${user.token}` } };
                                                        await axios.delete(`http://localhost:5000/api/drives/${drive._id}`, config);
                                                        fetchDrives();
                                                    } catch (e) {
                                                        alert(e.response?.data?.message || 'Delete failed');
                                                    }
                                                }
                                            }}
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminDashboard;
