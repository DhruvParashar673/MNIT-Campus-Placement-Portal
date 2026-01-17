import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Signup = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        role: 'student', // Default
        rollNo: '',
        branch: '',
        cgpa: '',
        backlogs: 0,
        gender: ''
    });
    const [error, setError] = useState('');
    const { signup } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        const result = await signup(formData);
        if (result.success) {
            if (formData.role === 'admin') navigate('/admin');
            else navigate('/student');
        } else {
            setError(result.message);
        }
    };

    return (
        <div className="container" style={{ padding: '2rem 0', display: 'flex', justifyContent: 'center' }}>
            <div className="card" style={{ width: '100%', maxWidth: '600px' }}>
                <h2 style={{ marginBottom: '1.5rem', textAlign: 'center', fontSize: '2rem' }}>Create Account</h2>
                {error && <div style={{ color: 'var(--error)', marginBottom: '1rem', textAlign: 'center' }}>{error}</div>}
                <form onSubmit={handleSubmit}>
                    <div className="input-group">
                        <label className="input-label">Full Name</label>
                        <input name="name" type="text" className="input-field" onChange={handleChange} required />
                    </div>

                    <div className="input-group">
                        <label className="input-label">Email Address</label>
                        <input name="email" type="email" className="input-field" onChange={handleChange} required />
                    </div>

                    <div className="input-group">
                        <label className="input-label">Password</label>
                        <input name="password" type="password" className="input-field" onChange={handleChange} required />
                    </div>

                    <div className="input-group">
                        <label className="input-label">Role</label>
                        <select name="role" className="input-field" onChange={handleChange} value={formData.role}>
                            <option value="student">Student</option>
                            <option value="admin">Admin</option>
                        </select>
                    </div>

                    {formData.role === 'student' && (
                        <>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div className="input-group">
                                    <label className="input-label">Roll Number</label>
                                    <input name="rollNo" type="text" className="input-field" onChange={handleChange} />
                                </div>
                                <div className="input-group">
                                    <label className="input-label">Branch</label>
                                    <input name="branch" type="text" className="input-field" onChange={handleChange} />
                                </div>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div className="input-group">
                                    <label className="input-label">CGPA</label>
                                    <input name="cgpa" type="number" step="0.01" className="input-field" onChange={handleChange} />
                                </div>
                                <div className="input-group">
                                    <label className="input-label">Backlogs</label>
                                    <input name="backlogs" type="number" className="input-field" onChange={handleChange} />
                                </div>
                            </div>

                            <div className="input-group">
                                <label className="input-label">Gender</label>
                                <select name="gender" className="input-field" onChange={handleChange}>
                                    <option value="">Select Gender</option>
                                    <option value="Male">Male</option>
                                    <option value="Female">Female</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>
                        </>
                    )}

                    <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }}>
                        Sign Up
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Signup;
