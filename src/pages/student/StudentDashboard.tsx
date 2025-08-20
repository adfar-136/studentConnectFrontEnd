import { useState, useEffect } from 'react';
import { Helmet } from '../../components/utils/Helmet';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';
import { toast } from 'react-toastify';
import { 
  ClipboardList, 
  UserCircle, 
  PenTool, 
  Bell, 
  Calendar, 
  CheckCircle, 
  XCircle,
  MessageSquare
} from 'lucide-react';
import { motion } from 'framer-motion';
import moment from 'moment';
import { API_BASE_URL } from '../../config/api';

interface Duty {
  _id: string;
  event: {
    _id: string;
    title: string;
    date: string;
    location: string;
    startTime: string;
    endTime: string;
    status: string;
  };
  role: string;
  status: string;
  assignedBy: {
    name: string;
  };
}

interface Application {
  _id: string;
  position: string;
  status: string;
  createdAt: string;
  reviewComments: string;
}

interface Query {
  _id: string;
  subject: string;
  description: string;
  status: string;
  adminReply: string;
  forwardedTo: string;
  mailForwarded: boolean;
  createdAt: string;
  updatedAt: string;
}

const StudentDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('duties');
  const [duties, setDuties] = useState<Duty[]>([]);
  const [application, setApplication] = useState<Application | null>(null);
  const [applicationForm, setApplicationForm] = useState({
    position: 'member',
    motivation: '',
    experience: '',
    skills: '',
    interests: ''
  });
  const [dutyStatusUpdating, setDutyStatusUpdating] = useState<string | null>(null);
  const [loading, setLoading] = useState({
    duties: true,
    application: true
  });
  const [queries, setQueries] = useState<Query[]>([]);
  const [queriesLoading, setQueriesLoading] = useState(false);
  const [showQueryForm, setShowQueryForm] = useState(false);
  const [queryForm, setQueryForm] = useState({ subject: '', description: '' });
  
  // API_URL is now imported from centralized config
  
  useEffect(() => {
    fetchDuties();
    fetchApplication();
    if (activeTab === 'queries') {
      fetchStudentQueries();
    }
  }, [activeTab]);
  
  const fetchDuties = async () => {
    try {
      setLoading((prev) => ({ ...prev, duties: true }));
      const { data } = await axios.get(`${API_BASE_URL}/duties/my-duties`);
      setDuties(data.duties);
    } catch (error) {
      console.error('Error fetching duties:', error);
      toast.error('Failed to fetch duties');
    } finally {
      setLoading((prev) => ({ ...prev, duties: false }));
    }
  };
  
  const fetchApplication = async () => {
    try {
      setLoading((prev) => ({ ...prev, application: true }));
      const { data } = await axios.get(`${API_BASE_URL}/applications/my-application`);
      setApplication(data.application);
    } catch (error: any) {
      if (error.response && error.response.status !== 404) {
        console.error('Error fetching application:', error);
        toast.error('Failed to fetch application');
      }
    } finally {
      setLoading((prev) => ({ ...prev, application: false }));
    }
  };
  
  const fetchStudentQueries = async () => {
    setQueriesLoading(true);
    try {
      const token = localStorage.getItem('token');
      const { data } = await axios.get(`${API_BASE_URL}/users/queries`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      // Filter only queries by this student
      setQueries(data.queries.filter((q: any) => q.student._id === user._id));
    } catch (error) {
      toast.error('Failed to fetch queries');
    } finally {
      setQueriesLoading(false);
    }
  };
  
  const handleApplicationChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setApplicationForm((prev) => ({ ...prev, [name]: value }));
  };
  
  const handleApplicationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const skillsArray = applicationForm.skills
        .split(',')
        .map((skill) => skill.trim())
        .filter((skill) => skill !== '');
      const interestsArray = applicationForm.interests
        .split(',')
        .map((interest) => interest.trim())
        .filter((interest) => interest !== '');
      
      await axios.post(`${API_BASE_URL}/applications`, {
        position: applicationForm.position,
        motivation: applicationForm.motivation,
        experience: applicationForm.experience,
        skills: skillsArray,
        interests: interestsArray
      });
      
      toast.success('Application submitted successfully');
      fetchApplication();
      setActiveTab('application');
    } catch (error) {
      console.error('Error submitting application:', error);
      toast.error('Failed to submit application');
    }
  };
  
  const handleDeleteApplication = async () => {
    try {
      await axios.delete(`${API_BASE_URL}/applications`);
      setApplication(null);
      toast.success('Application withdrawn successfully');
    } catch (error) {
      console.error('Error deleting application:', error);
      toast.error('Failed to withdraw application');
    }
  };
  
  const handleDutyStatusUpdate = async (dutyId: string, status: string) => {
    try {
      setDutyStatusUpdating(dutyId);
      await axios.put(`${API_BASE_URL}/duties/${dutyId}`, { status });
      
      // Update local state
      setDuties((prev) =>
        prev.map((duty) =>
          duty._id === dutyId ? { ...duty, status } : duty
        )
      );
      
      toast.success(`Duty ${status === 'confirmed' ? 'accepted' : 'declined'} successfully`);
    } catch (error) {
      console.error('Error updating duty status:', error);
      toast.error('Failed to update duty status');
    } finally {
      setDutyStatusUpdating(null);
    }
  };

  const handleQueryFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setQueryForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleQuerySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.post(
        `${API_BASE_URL}/users/raise-query`,
        queryForm,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Query raised successfully');
      setQueryForm({ subject: '', description: '' });
      setShowQueryForm(false);
      fetchStudentQueries();
    } catch (error) {
      toast.error('Failed to raise query');
    }
  };
  
  return (
    <>
      <Helmet title="Student Dashboard - Community Connect Hub" />
      <div className="bg-gray-50 min-h-screen pt-16 pb-12">
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="bg-white rounded-lg shadow-custom p-6 mb-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-primary-500 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                  {user?.name.charAt(0)}
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-800">{user?.name}</h1>
                  <p className="text-gray-600">{user?.department} - {user?.year}</p>
                  <div className="flex items-center mt-1">
                    <span className="text-sm bg-secondary-500 text-white px-2 py-0.5 rounded mr-2">
                      {user?.role}
                    </span>
                    {user?.isCouncilMember && (
                      <span className="text-sm bg-accent-500 text-secondary-500 px-2 py-0.5 rounded">
                        Council Member
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <div className="mt-4 md:mt-0">
                <span className="text-sm font-medium text-gray-500">Student ID</span>
                <div className="text-lg font-semibold text-secondary-500">{user?.studentId}</div>
              </div>
            </div>
          </div>
          
          {/* Tabs */}
          <div className="bg-white rounded-lg shadow-custom mb-8">
            <div className="flex overflow-x-auto">
              <button
                onClick={() => setActiveTab('duties')}
                className={`flex items-center gap-2 px-6 py-4 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${
                  activeTab === 'duties'
                    ? 'border-primary-500 text-primary-500'
                    : 'border-transparent hover:text-primary-500'
                }`}
              >
                <ClipboardList size={18} />
                My Duties
              </button>
              
              <button
                onClick={() => setActiveTab('application')}
                className={`flex items-center gap-2 px-6 py-4 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${
                  activeTab === 'application'
                    ? 'border-primary-500 text-primary-500'
                    : 'border-transparent hover:text-primary-500'
                }`}
              >
                <PenTool size={18} />
                Council Application
              </button>
              
              <button
                onClick={() => setActiveTab('profile')}
                className={`flex items-center gap-2 px-6 py-4 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${
                  activeTab === 'profile'
                    ? 'border-primary-500 text-primary-500'
                    : 'border-transparent hover:text-primary-500'
                }`}
              >
                <UserCircle size={18} />
                Profile
              </button>
              
              <button
                onClick={() => setActiveTab('notifications')}
                className={`flex items-center gap-2 px-6 py-4 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${
                  activeTab === 'notifications'
                    ? 'border-primary-500 text-primary-500'
                    : 'border-transparent hover:text-primary-500'
                }`}
              >
                <Bell size={18} />
                Notifications
              </button>
              
              <button
                onClick={() => setActiveTab('queries')}
                className={`flex items-center gap-2 px-6 py-4 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${
                  activeTab === 'queries'
                    ? 'border-primary-500 text-primary-500'
                    : 'border-transparent hover:text-primary-500'
                }`}
              >
                <MessageSquare size={18} />
                My Queries
              </button>
            </div>
          </div>
          
          {/* Tab Content */}
          <div className="bg-white rounded-lg shadow-custom p-6">
            {/* Duties Tab */}
            {activeTab === 'duties' && (
              <div>
                <h2 className="text-xl font-bold text-secondary-500 mb-6">My Assigned Duties</h2>
                
                {loading.duties ? (
                  <div className="text-center py-8">
                    <div className="inline-block w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mb-2"></div>
                    <p className="text-gray-600">Loading duties...</p>
                  </div>
                ) : duties.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse">
                      <thead>
                        <tr className="bg-gray-50">
                          <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Event</th>
                          <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Date & Time</th>
                          <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Role</th>
                          <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Status</th>
                          <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {duties.map((duty) => (
                          <tr key={duty._id} className="hover:bg-gray-50">
                            <td className="px-4 py-4">
                              <div className="font-medium text-secondary-500">{duty.event.title}</div>
                              <div className="text-sm text-gray-500">{duty.event.location}</div>
                            </td>
                            <td className="px-4 py-4">
                              <div className="text-sm text-gray-800">{moment(duty.event.date).format('MMM D, YYYY')}</div>
                              <div className="text-sm text-gray-500">{duty.event.startTime} - {duty.event.endTime}</div>
                            </td>
                            <td className="px-4 py-4">
                              <span className="inline-flex px-2 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-800">
                                {duty.role.charAt(0).toUpperCase() + duty.role.slice(1)}
                              </span>
                            </td>
                            <td className="px-4 py-4">
                              <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                                duty.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                duty.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                                duty.status === 'declined' ? 'bg-red-100 text-red-800' :
                                'bg-blue-100 text-blue-800'
                              }`}>
                                {duty.status.charAt(0).toUpperCase() + duty.status.slice(1)}
                              </span>
                            </td>
                            <td className="px-4 py-4">
                              {duty.status === 'pending' ? (
                                <div className="flex gap-2">
                                  <button
                                    onClick={() => handleDutyStatusUpdate(duty._id, 'confirmed')}
                                    disabled={dutyStatusUpdating === duty._id}
                                    className="flex items-center justify-center p-1.5 rounded bg-success-500 text-white hover:bg-green-600 transition-colors"
                                  >
                                    <CheckCircle size={16} />
                                  </button>
                                  <button
                                    onClick={() => handleDutyStatusUpdate(duty._id, 'declined')}
                                    disabled={dutyStatusUpdating === duty._id}
                                    className="flex items-center justify-center p-1.5 rounded bg-error-500 text-white hover:bg-red-600 transition-colors"
                                  >
                                    <XCircle size={16} />
                                  </button>
                                </div>
                              ) : (
                                <span className="text-sm text-gray-500">No actions available</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="text-center py-8 bg-gray-50 rounded-lg">
                    <Calendar size={40} className="mx-auto text-gray-400 mb-2" />
                    <h3 className="text-lg font-medium text-gray-800 mb-1">No Duties Assigned</h3>
                    <p className="text-gray-600">You don't have any assigned duties at the moment.</p>
                  </div>
                )}
              </div>
            )}
            
            {/* Application Tab */}
            {activeTab === 'application' && (
              <div>
                <h2 className="text-xl font-bold text-secondary-500 mb-6">Student Council Application</h2>
                
                {loading.application ? (
                  <div className="text-center py-8">
                    <div className="inline-block w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mb-2"></div>
                    <p className="text-gray-600">Loading application...</p>
                  </div>
                ) : user?.isCouncilMember ? (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-6 text-center">
                    <div className="w-16 h-16 mx-auto bg-green-100 rounded-full flex items-center justify-center mb-4">
                      <CheckCircle size={28} className="text-success-500" />
                    </div>
                    <h3 className="text-lg font-bold text-gray-800 mb-2">You're a Council Member!</h3>
                    <p className="text-gray-600 max-w-md mx-auto">
                      Congratulations! You are already a member of the Student Council. 
                      Check your duties tab for any assigned responsibilities.
                    </p>
                  </div>
                ) : application ? (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="border border-gray-200 rounded-lg overflow-hidden"
                  >
                    <div className="bg-gray-50 p-4 border-b border-gray-200">
                      <div className="flex justify-between items-center">
                        <h3 className="text-lg font-bold text-gray-800">Application Status</h3>
                        <span className={`inline-flex px-3 py-1 text-sm font-medium rounded-full ${
                          application.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                          application.status === 'approved' ? 'bg-green-100 text-green-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {application.status.charAt(0).toUpperCase() + application.status.slice(1)}
                        </span>
                      </div>
                    </div>
                    
                    <div className="p-6">
                      <div className="mb-6">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4">
                          <div>
                            <span className="text-sm font-medium text-gray-500 block mb-1">Position Applied For</span>
                            <span className="text-secondary-500 font-medium">
                              {application.position.charAt(0).toUpperCase() + application.position.slice(1)}
                            </span>
                          </div>
                          <div className="mt-2 sm:mt-0">
                            <span className="text-sm font-medium text-gray-500 block mb-1">Date Applied</span>
                            <span className="text-gray-800">
                              {moment(application.createdAt).format('MMM D, YYYY')}
                            </span>
                          </div>
                        </div>
                        
                        {application.reviewComments && (
                          <div className="bg-gray-50 p-4 rounded-lg mb-4">
                            <h4 className="text-sm font-medium text-gray-500 mb-2">Reviewer Comments</h4>
                            <p className="text-gray-800">{application.reviewComments}</p>
                          </div>
                        )}
                        
                        {application.status === 'pending' && (
                          <div className="mt-4">
                            <button
                              onClick={handleDeleteApplication}
                              className="text-error-500 hover:text-error-600 font-medium text-sm flex items-center"
                            >
                              <XCircle size={16} className="mr-1" />
                              Withdraw Application
                            </button>
                          </div>
                        )}
                      </div>
                      
                      {application.status === 'rejected' && (
                        <div className="bg-gray-50 p-4 rounded-lg mt-6">
                          <p className="text-gray-600 mb-2">
                            You can submit a new application after reviewing the feedback.
                          </p>
                          <button
                            onClick={handleDeleteApplication}
                            className="bg-primary-500 hover:bg-primary-600 text-white font-medium px-4 py-2 rounded-md transition-colors text-sm"
                          >
                            Apply Again
                          </button>
                        </div>
                      )}
                    </div>
                  </motion.div>
                ) : (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 mb-8">
                      <h3 className="text-lg font-bold text-gray-800 mb-4">Join the Student Council</h3>
                      <p className="text-gray-600 mb-4">
                        The Student Council represents the student body and organizes various events and activities. 
                        Submit your application to become a part of the council.
                      </p>
                    </div>
                    
                    <form onSubmit={handleApplicationSubmit} className="space-y-6">
                      <div>
                        <label htmlFor="position" className="block text-sm font-medium text-gray-700 mb-1">
                          Position
                        </label>
                        <select
                          id="position"
                          name="position"
                          value={applicationForm.position}
                          onChange={handleApplicationChange}
                          className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                          required
                        >
                          <option value="member">Member</option>
                          <option value="secretary">Secretary</option>
                          <option value="treasurer">Treasurer</option>
                          <option value="vice-president">Vice President</option>
                          <option value="president">President</option>
                        </select>
                      </div>
                      
                      <div>
                        <label htmlFor="motivation" className="block text-sm font-medium text-gray-700 mb-1">
                          Why do you want to join the Student Council? <span className="text-error-500">*</span>
                        </label>
                        <textarea
                          id="motivation"
                          name="motivation"
                          value={applicationForm.motivation}
                          onChange={handleApplicationChange}
                          placeholder="Share your motivation for joining the Student Council."
                          rows={4}
                          className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                          required
                        ></textarea>
                      </div>
                      
                      <div>
                        <label htmlFor="experience" className="block text-sm font-medium text-gray-700 mb-1">
                          Relevant Experience
                        </label>
                        <textarea
                          id="experience"
                          name="experience"
                          value={applicationForm.experience}
                          onChange={handleApplicationChange}
                          placeholder="What experience do you have that would be valuable for the Student Council?"
                          rows={3}
                          className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                        ></textarea>
                      </div>
                      
                      <div>
                        <label htmlFor="skills" className="block text-sm font-medium text-gray-700 mb-1">
                          Skills (comma separated)
                        </label>
                        <input
                          id="skills"
                          name="skills"
                          type="text"
                          value={applicationForm.skills}
                          onChange={handleApplicationChange}
                          placeholder="Leadership, Communication, Event Planning, etc."
                          className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                        />
                      </div>
                      
                      <div>
                        <label htmlFor="interests" className="block text-sm font-medium text-gray-700 mb-1">
                          Interests (comma separated) <span className="text-error-500">*</span>
                        </label>
                        <input
                          id="interests"
                          name="interests"
                          type="text"
                          value={applicationForm.interests}
                          onChange={handleApplicationChange}
                          placeholder="Sports, Music, Technology, Leadership, etc."
                          className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                          required
                        />
                      </div>
                      
                      <div className="pt-4">
                        <button
                          type="submit"
                          className="bg-primary-500 hover:bg-primary-600 text-white font-medium px-6 py-3 rounded-md transition-colors"
                        >
                          Submit Application
                        </button>
                      </div>
                    </form>
                  </motion.div>
                )}
              </div>
            )}
            
            {/* Profile Tab */}
            {activeTab === 'profile' && (
              <div>
                <h2 className="text-xl font-bold text-secondary-500 mb-6">My Profile</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-gray-50 p-6 rounded-lg">
                    <h3 className="text-lg font-medium text-gray-800 mb-4">Personal Information</h3>
                    
                    <div className="space-y-4">
                      <div>
                        <span className="text-sm font-medium text-gray-500 block mb-1">Full Name</span>
                        <span className="text-gray-800">{user?.name}</span>
                      </div>
                      
                      <div>
                        <span className="text-sm font-medium text-gray-500 block mb-1">Email Address</span>
                        <span className="text-gray-800">{user?.email}</span>
                      </div>
                      
                      <div>
                        <span className="text-sm font-medium text-gray-500 block mb-1">Student ID</span>
                        <span className="text-gray-800">{user?.studentId}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-gray-50 p-6 rounded-lg">
                    <h3 className="text-lg font-medium text-gray-800 mb-4">Academic Information</h3>
                    
                    <div className="space-y-4">
                      <div>
                        <span className="text-sm font-medium text-gray-500 block mb-1">Department</span>
                        <span className="text-gray-800">{user?.department}</span>
                      </div>
                      
                      <div>
                        <span className="text-sm font-medium text-gray-500 block mb-1">Year</span>
                        <span className="text-gray-800">{user?.year}</span>
                      </div>
                      
                      <div>
                        <span className="text-sm font-medium text-gray-500 block mb-1">Role</span>
                        <div className="flex items-center mt-1">
                          <span className="text-sm bg-secondary-500 text-white px-2 py-0.5 rounded mr-2">
                            {user?.role}
                          </span>
                          {user?.isCouncilMember && (
                            <span className="text-sm bg-accent-500 text-secondary-500 px-2 py-0.5 rounded">
                              Council Member
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="mt-8">
                  <button className="bg-primary-500 hover:bg-primary-600 text-white font-medium px-4 py-2 rounded-md transition-colors text-sm">
                    Edit Profile
                  </button>
                </div>
              </div>
            )}
            
            {/* Notifications Tab */}
            {activeTab === 'notifications' && (
              <div>
                <h2 className="text-xl font-bold text-secondary-500 mb-6">Notifications</h2>
                
                <div className="text-center py-12 bg-gray-50 rounded-lg">
                  <Bell size={40} className="mx-auto text-gray-400 mb-2" />
                  <h3 className="text-lg font-medium text-gray-800 mb-1">No Notifications</h3>
                  <p className="text-gray-600">You don't have any notifications at the moment.</p>
                </div>
              </div>
            )}
            
            {/* My Queries Tab */}
            {activeTab === 'queries' && (
              <div>
                <h2 className="text-xl font-bold text-secondary-500 mb-6">My Queries</h2>
                <button
                  className="mb-4 px-4 py-2 bg-primary-500 text-white rounded-md hover:bg-primary-600 transition-colors"
                  onClick={() => setShowQueryForm((v) => !v)}
                >
                  {showQueryForm ? 'Close Form' : 'Raise New Query'}
                </button>
                {showQueryForm && (
                  <form onSubmit={handleQuerySubmit} className="space-y-4 max-w-md bg-gray-50 p-6 rounded-lg shadow mb-8">
                    <div>
                      <label htmlFor="querySubject" className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
                      <input
                        id="querySubject"
                        name="subject"
                        type="text"
                        value={queryForm.subject}
                        onChange={handleQueryFormChange}
                        className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="queryDescription" className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                      <textarea
                        id="queryDescription"
                        name="description"
                        value={queryForm.description}
                        onChange={handleQueryFormChange}
                        className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                        rows={4}
                        required
                      />
                    </div>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-primary-500 text-white rounded-md hover:bg-primary-600 transition-colors"
                    >
                      Submit Query
                    </button>
                  </form>
                )}
                <div className="overflow-x-auto bg-white rounded-lg shadow">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Subject</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Admin Reply</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Forwarded To</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created At</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {queriesLoading ? (
                        <tr><td colSpan={5} className="text-center py-8">Loading...</td></tr>
                      ) : queries.length === 0 ? (
                        <tr><td colSpan={5} className="text-center py-8">No queries found.</td></tr>
                      ) : (
                        queries.map((q) => (
                          <tr key={q._id}>
                            <td className="px-6 py-4 whitespace-nowrap">{q.subject}</td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                q.status === 'open' ? 'bg-yellow-100 text-yellow-800' :
                                q.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                                q.status === 'resolved' ? 'bg-green-100 text-green-800' :
                                q.status === 'forwarded' ? 'bg-gray-100 text-gray-800' :
                                'bg-gray-100 text-gray-800'
                              }`}>
                                {q.status.charAt(0).toUpperCase() + q.status.slice(1)}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">{q.adminReply || '-'}</td>
                            <td className="px-6 py-4 whitespace-nowrap">{q.forwardedTo || '-'}</td>
                            <td className="px-6 py-4 whitespace-nowrap">{new Date(q.createdAt).toLocaleString()}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default StudentDashboard;