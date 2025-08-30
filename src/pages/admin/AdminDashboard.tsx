import { useState, useEffect } from 'react';
import { Helmet } from '../../components/utils/Helmet';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';
import { toast } from 'react-toastify';
import moment from 'moment';
import { API_BASE_URL } from '../../config/api';
import { 
  LayoutDashboard,
  Users,
  Calendar,
  MessageSquare,
  UserPlus,
  ClipboardList,
  Plus
} from 'lucide-react';

// Components
import EventManagement from './EventManagement';
import FaqManagement from './FaqManagement';
import ApplicationsManagement from './ApplicationsManagement';
import DutyManagement from './DutyManagement';
import AdminOverview from './AdminOverview';
import EventSummaries from './EventSummaries';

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
  student: {
    _id: string;
    name: string;
    email: string;
    studentId: string;
  };
}

const AdminDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState({
    events: 0,
    faqs: 0,
    applications: 0,
    duties: 0,
    councilMembers: 0
});


  const [loading, setLoading] = useState(true);
  const [councilMembers, setCouncilMembers] = useState([]);
  const [councilLoading, setCouncilLoading] = useState(false);
  const [showStudentIdForm, setShowStudentIdForm] = useState(false);
  const [studentIdInput, setStudentIdInput] = useState('');
  const [studentIdLoading, setStudentIdLoading] = useState(false);
  const [studentIds, setStudentIds] = useState([]);
  const [studentIdsLoading, setStudentIdsLoading] = useState(false);
  const [studentIdsPage, setStudentIdsPage] = useState(1);
  const [studentIdsTotalPages, setStudentIdsTotalPages] = useState(1);
  const [studentIdsSearch, setStudentIdsSearch] = useState('');
  const [queries, setQueries] = useState<Query[]>([]);
  const [queriesLoading, setQueriesLoading] = useState(false);
  const [selectedQuery, setSelectedQuery] = useState<Query | null>(null);
  const [replyForm, setReplyForm] = useState({ adminReply: '', status: 'in_progress' });
  const [forwardForm, setForwardForm] = useState({ forwardedTo: '' });
  const [forwarding, setForwarding] = useState(false);
  const [replying, setReplying] = useState(false);
  
  // API_URL is now imported from centralized config

  useEffect(() => {
    fetchStats();
  }, []);
  
  useEffect(() => {
    if (activeTab === 'members') {
      fetchCouncilMembers();
    }
  }, [activeTab]);
  
  useEffect(() => {
    if (activeTab === 'studentIds') {
      fetchStudentIds();
    }
    // eslint-disable-next-line
  }, [activeTab, studentIdsPage, studentIdsSearch]);
  
  useEffect(() => {
    if (activeTab === 'queries') {
      fetchQueries();
    }
    // eslint-disable-next-line
  }, [activeTab]);
  
  const fetchStats = async () => {
    try {
      setLoading(true);
      
      // Fetch events count
      const eventsResponse = await axios.get(`${API_BASE_URL}/events`);
      
      // Fetch FAQs count
      const faqsResponse = await axios.get(`${API_BASE_URL}/faqs`);
      
      // Fetch applications count
      const applicationsResponse = await axios.get(`${API_BASE_URL}/applications`);
      
      // Fetch duties count
      const dutiesResponse = await axios.get(`${API_BASE_URL}/duties`);
      
      // Fetch council members count
      const councilMembersResponse = await axios.get(`${API_BASE_URL}/users/council-members`);
      
      setStats({
        events: eventsResponse.data.count || 0,
        faqs: faqsResponse.data.count || 0,
        applications: applicationsResponse.data.count || 0,
        duties: dutiesResponse.data.count || 0,
        councilMembers: councilMembersResponse.data.count || 0
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
      toast.error('Failed to fetch dashboard statistics');
    } finally {
      setLoading(false);
    }
  };
  
  const fetchCouncilMembers = async () => {
    try {
      setCouncilLoading(true);
      const res = await axios.get(`${API_BASE_URL}/users/council-members`);
      setCouncilMembers(res.data.councilMembers || []);
    } catch (error) {
      console.error('Failed to fetch council members:', error);
    } finally {
      setCouncilLoading(false);
    }
  };
  
  const fetchStudentIds = async () => {
    setStudentIdsLoading(true);
    try {
      const token = localStorage.getItem('token');
      const { data } = await axios.get(`${API_BASE_URL}/users/valid-student-id`, {
        params: { page: studentIdsPage, limit: 10, search: studentIdsSearch },
        headers: { Authorization: `Bearer ${token}` }
      });
      setStudentIds(data.studentIds);
      setStudentIdsTotalPages(data.totalPages);
    } catch (error) {
      toast.error('Failed to fetch student IDs');
    } finally {
      setStudentIdsLoading(false);
    }
  };
  
  const fetchQueries = async () => {
    setQueriesLoading(true);
    try {
      const token = localStorage.getItem('token');
      const { data } = await axios.get(`${API_BASE_URL}/users/queries`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setQueries(data.queries);
    } catch (error) {
      toast.error('Failed to fetch queries');
    } finally {
      setQueriesLoading(false);
    }
  };
  
  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
  };
  
  const handleCreateStudentId = async (e: React.FormEvent) => {
    e.preventDefault();
    setStudentIdLoading(true);
    try {
      const token = localStorage.getItem('token');
      await axios.post(
        `${API_BASE_URL}/users/valid-student-id`,
        { studentId: studentIdInput },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Student ID created successfully');
      setStudentIdInput('');
      setShowStudentIdForm(false);
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Failed to create student ID');
    } finally {
      setStudentIdLoading(false);
    }
  };
  
  const handleReplyFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setReplyForm((prev) => ({ ...prev, [name]: value }));
  };
  
  const handleReplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedQuery) return;
    setReplying(true);
    try {
      const token = localStorage.getItem('token');
      await axios.put(
        `${API_BASE_URL}/users/queries/${selectedQuery._id}/reply`,
        replyForm,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Reply sent and status updated');
      setSelectedQuery(null);
      fetchQueries();
    } catch (error) {
      toast.error('Failed to reply to query');
    } finally {
      setReplying(false);
    }
  };
  
  const handleForwardFormChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForwardForm((prev) => ({ ...prev, [name]: value }));
  };
  
  const handleForwardSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedQuery) return;
    setForwarding(true);
    try {
      const token = localStorage.getItem('token');
      await axios.put(
        `${API_BASE_URL}/users/queries/${selectedQuery._id}/forward`,
        forwardForm,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Query forwarded and marked as forwarded');
      setSelectedQuery(null);
      fetchQueries();
    } catch (error) {
      toast.error('Failed to forward query');
    } finally {
      setForwarding(false);
    }
  };
  
  return (
    <>
      <Helmet title="Admin Dashboard - Community Connect Hub" />
      <div className="bg-gray-50 min-h-screen pt-16 pb-12">
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="bg-white rounded-lg shadow-custom p-6 mb-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-secondary-500 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                  {user?.name.charAt(0)}
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-800">
                    Welcome, {user?.name}
                  </h1>
                  <p className="text-gray-600">{user?.email}</p>
                  <div className="flex items-center mt-1">
                    <span className="text-sm bg-secondary-500 text-white px-2 py-0.5 rounded">
                      Administrator
                    </span>
                  </div>
                </div>
              </div>
              <div className="mt-4 md:mt-0">
                <span className="text-sm text-gray-500">Last login:</span>
                <div className="text-gray-800">{moment().format('MMMM D, YYYY - h:mm A')}</div>
              </div>
            </div>
          </div>
          
          {/* Admin Dashboard Layout */}
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Sidebar Navigation */}
            <div className="w-full lg:w-64 bg-white rounded-lg shadow-custom p-4">
              <nav className="space-y-1">
                <button
                  onClick={() => handleTabChange('overview')}
                  className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-md transition-colors ${
                    activeTab === 'overview'
                      ? 'bg-primary-500 text-white'
                      : 'text-gray-700 hover:bg-gray-50 hover:text-primary-500'
                  }`}
                >
                  <LayoutDashboard size={18} />
                  Overview
                </button>
                
                <button
                  onClick={() => handleTabChange('events')}
                  className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-md transition-colors ${
                    activeTab === 'events'
                      ? 'bg-primary-500 text-white'
                      : 'text-gray-700 hover:bg-gray-50 hover:text-primary-500'
                  }`}
                >
                  <Calendar size={18} />
                  Event Management
                </button>
                
                <button
                  onClick={() => handleTabChange('faqs')}
                  className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-md transition-colors ${
                    activeTab === 'faqs'
                      ? 'bg-primary-500 text-white'
                      : 'text-gray-700 hover:bg-gray-50 hover:text-primary-500'
                  }`}
                >
                  <MessageSquare size={18} />
                  FAQ Management
                </button>
                
                <button
                  onClick={() => handleTabChange('applications')}
                  className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-md transition-colors ${
                    activeTab === 'applications'
                      ? 'bg-primary-500 text-white'
                      : 'text-gray-700 hover:bg-gray-50 hover:text-primary-500'
                  }`}
                >
                  <UserPlus size={18} />
                  Applications
                </button>
                
                <button
                  onClick={() => handleTabChange('duties')}
                  className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-md transition-colors ${
                    activeTab === 'duties'
                      ? 'bg-primary-500 text-white'
                      : 'text-gray-700 hover:bg-gray-50 hover:text-primary-500'
                  }`}
                >
                  <ClipboardList size={18} />
                  Duty Management
                </button>
                
                <button
                  onClick={() => handleTabChange('eventSummaries')}
                  className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-md transition-colors ${
                    activeTab === 'eventSummaries'
                      ? 'bg-primary-500 text-white'
                      : 'text-gray-500 hover:bg-gray-50 hover:text-primary-500'
                  }`}
                >
                  <ClipboardList size={18} />
                  Event Summaries
                </button>
                
                <button
                  onClick={() => handleTabChange('members')}
                  className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-md transition-colors ${
                    activeTab === 'members'
                      ? 'bg-primary-500 text-white'
                      : 'text-gray-700 hover:bg-gray-50 hover:text-primary-500'
                  }`}
                >
                  <Users size={18} />
                  Council Members
                </button>
                
                <button
                  className={`px-4 py-2 rounded-md font-medium transition-colors ${activeTab === 'studentIds' ? 'bg-primary-500 text-white' : 'bg-gray-100 text-gray-700 hover:bg-primary-100'}`}
                  onClick={() => setActiveTab('studentIds')}
                >
                  <Plus className="inline-block mr-2" size={18} /> Student IDs
                </button>
                
                <button
                  className={`px-4 py-2 rounded-md font-medium transition-colors ${activeTab === 'queries' ? 'bg-primary-500 text-white' : 'bg-gray-100 text-gray-700 hover:bg-primary-100'}`}
                  onClick={() => setActiveTab('queries')}
                >
                  <MessageSquare className="inline-block mr-2" size={18} /> Student Queries
                </button>
              </nav>
            </div>
            
            {/* Main Content */}
            <div className="flex-1">
              <div className="bg-white rounded-lg shadow-custom p-6">
                {activeTab === 'overview' && (
                  <AdminOverview stats={stats} loading={loading} />
                )}
                
                {activeTab === 'events' && (
                  <EventManagement />
                )}
                
                {activeTab === 'faqs' && (
                  <FaqManagement />
                )}
                
                {activeTab === 'applications' && (
                  <ApplicationsManagement />
                )}
                
                {activeTab === 'duties' && (
                  <DutyManagement />
                )}
                
                {activeTab === 'eventSummaries' && (
                  <EventSummaries />
                )}
                
                {activeTab === 'members' && (
                  <div>
                    <h2 className="text-xl font-bold text-secondary-500 mb-6">Student Council Members</h2>
                    {councilLoading ? (
                      <div className="text-center py-12">Loading...</div>
                    ) : councilMembers.length === 0 ? (
                      <div className="text-center py-12 text-gray-500">No council members found.</div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="min-w-full bg-white border border-gray-200 rounded-xl shadow-md">
                          <thead>
                            <tr className="bg-primary-500 text-white">
                              <th className="px-6 py-3 text-left text-sm font-semibold rounded-tl-xl">Name</th>
                              <th className="px-6 py-3 text-left text-sm font-semibold">Email</th>
                              <th className="px-6 py-3 text-left text-sm font-semibold">Department</th>
                              <th className="px-6 py-3 text-left text-sm font-semibold rounded-tr-xl">Year</th>
                            </tr>
                          </thead>
                          <tbody>
                            {councilMembers.map((member: any, idx: number) => (
                              <tr
                                key={member._id}
                                className={
                                  idx % 2 === 0
                                    ? 'bg-gray-50 hover:bg-primary-50 transition-colors'
                                    : 'bg-white hover:bg-primary-50 transition-colors'
                                }
                              >
                                <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-800 flex items-center gap-3">
                                  <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-secondary-100 text-secondary-600 font-bold text-base">
                                    {member.name?.charAt(0) || '?'}
                                  </span>
                                  {member.name}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-gray-700">{member.email}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-gray-700">{member.department}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-gray-700">{member.year}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}
                
                {activeTab === 'studentIds' && (
                  <div>
                    <h2 className="text-xl font-bold text-secondary-500 mb-6">Create Valid Student ID</h2>
                    <button
                      className="mb-4 px-4 py-2 bg-primary-500 text-white rounded-md hover:bg-primary-600 transition-colors"
                      onClick={() => setShowStudentIdForm((v) => !v)}
                    >
                      {showStudentIdForm ? 'Close Form' : 'Add Student ID'}
                    </button>
                    {showStudentIdForm && (
                      <form onSubmit={handleCreateStudentId} className="space-y-4 max-w-md bg-gray-50 p-6 rounded-lg shadow mb-8">
                        <div>
                          <label htmlFor="studentIdInput" className="block text-sm font-medium text-gray-700 mb-1">Student ID</label>
                          <input
                            id="studentIdInput"
                            type="text"
                            value={studentIdInput}
                            onChange={e => setStudentIdInput(e.target.value)}
                            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                            required
                          />
                        </div>
                        <button
                          type="submit"
                          className="px-4 py-2 bg-primary-500 text-white rounded-md hover:bg-primary-600 transition-colors"
                          disabled={studentIdLoading}
                        >
                          {studentIdLoading ? 'Creating...' : 'Create Student ID'}
                        </button>
                      </form>
                    )}
                    <div className="mb-4 flex flex-col md:flex-row md:items-center md:justify-between gap-2">
                      <div className="flex-1">
                        <input
                          type="text"
                          placeholder="Search Student ID..."
                          value={studentIdsSearch}
                          onChange={e => { setStudentIdsSearch(e.target.value); setStudentIdsPage(1); }}
                          className="w-full md:w-64 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                        />
                      </div>
                      <div className="text-sm text-gray-500 mt-2 md:mt-0">Page {studentIdsPage} of {studentIdsTotalPages}</div>
                    </div>
                    <div className="overflow-x-auto bg-white rounded-lg shadow">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student ID</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created At</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {studentIdsLoading ? (
                            <tr><td colSpan={2} className="text-center py-8">Loading...</td></tr>
                          ) : studentIds.length === 0 ? (
                            <tr><td colSpan={2} className="text-center py-8">No student IDs found.</td></tr>
                          ) : (
                            studentIds.map((id: any) => (
                              <tr key={id._id}>
                                <td className="px-6 py-4 whitespace-nowrap font-mono">{id.studentId}</td>
                                <td className="px-6 py-4 whitespace-nowrap">{new Date(id.createdAt).toLocaleString()}</td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                    <div className="flex justify-between items-center mt-4">
                      <button
                        className="px-4 py-2 bg-gray-200 rounded-md text-gray-700 hover:bg-gray-300"
                        onClick={() => setStudentIdsPage(p => Math.max(1, p - 1))}
                        disabled={studentIdsPage === 1}
                      >
                        Previous
                      </button>
                      <button
                        className="px-4 py-2 bg-gray-200 rounded-md text-gray-700 hover:bg-gray-300"
                        onClick={() => setStudentIdsPage(p => Math.min(studentIdsTotalPages, p + 1))}
                        disabled={studentIdsPage === studentIdsTotalPages}
                      >
                        Next
                      </button>
                    </div>
                  </div>
                )}
                
                {activeTab === 'queries' && (
                  <div>
                    <h2 className="text-xl font-bold text-secondary-500 mb-6">Student Queries</h2>
                    <div className="overflow-x-auto bg-white rounded-lg shadow mb-6 min-w-0">
                      <table className="w-full divide-y divide-gray-200 text-sm table-fixed">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-2 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-40 md:w-48">Student</th>
                            <th className="px-2 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-40 md:w-48">Subject</th>
                            <th className="px-2 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-20 md:w-24">Status</th>
                            <th className="px-2 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-28 md:w-32">Admin Reply</th>
                            <th className="px-2 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-28 md:w-32">Forwarded To</th>
                            <th className="px-2 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-28 md:w-32">Created At</th>
                            <th className="px-2 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-20 md:w-24">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {queriesLoading ? (
                            <tr><td colSpan={7} className="text-center py-8">Loading...</td></tr>
                          ) : queries.length === 0 ? (
                            <tr><td colSpan={7} className="text-center py-8">No queries found.</td></tr>
                          ) : (
                            queries.map((q) => (
                              <tr key={q._id}>
                                <td className="px-2 py-3">
                                  <div className="font-medium text-secondary-500 text-sm">{q.student.name}</div>
                                  <div className="text-xs text-gray-500">{q.student.email}</div>
                                  <div className="text-xs text-gray-500">ID: {q.student.studentId}</div>
                                </td>
                                <td className="px-2 py-3">
                                  <div 
                                    className="text-sm text-gray-900 max-w-xs truncate cursor-help relative group" 
                                    title={q.subject}
                                  >
                                    {q.subject}
                                    <div className="absolute bottom-full left-0 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-10 max-w-xs break-words">
                                      {q.subject}
                                      <div className="absolute top-full left-4 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"></div>
                                    </div>
                                  </div>
                                </td>
                                <td className="px-2 py-3">
                                  <span className={`px-2 py-1 inline-flex text-xs leading-4 font-semibold rounded-full ${
                                    q.status === 'open' ? 'bg-yellow-100 text-yellow-800' :
                                    q.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                                    q.status === 'resolved' ? 'bg-green-100 text-green-800' :
                                    q.status === 'forwarded' ? 'bg-gray-100 text-gray-800' :
                                    'bg-gray-100 text-gray-800'
                                  }`}>
                                    {q.status.charAt(0).toUpperCase() + q.status.slice(1)}
                                  </span>
                                </td>
                                <td className="px-2 py-3">
                                  <div 
                                    className="text-sm text-gray-700 max-w-xs truncate cursor-help relative group" 
                                    title={q.adminReply && q.adminReply !== '-' ? q.adminReply : 'No admin reply yet'}
                                  >
                                    {q.adminReply || '-'}
                                    {q.adminReply && q.adminReply !== '-' && (
                                      <div className="absolute bottom-full left-0 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-10 max-w-xs break-words">
                                        {q.adminReply}
                                        <div className="absolute top-full left-4 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"></div>
                                      </div>
                                    )}
                                  </div>
                                </td>
                                <td className="px-2 py-3">
                                  <div 
                                    className="text-sm text-gray-700 max-w-xs truncate cursor-help relative group" 
                                    title={q.forwardedTo && q.forwardedTo !== '-' ? q.forwardedTo : 'Not forwarded yet'}
                                  >
                                    {q.forwardedTo || '-'}
                                    {q.forwardedTo && q.forwardedTo !== '-' && (
                                      <div className="absolute bottom-full left-0 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-10 max-w-xs break-words">
                                        {q.forwardedTo}
                                        <div className="absolute top-full left-4 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"></div>
                                      </div>
                                    )}
                                  </div>
                                </td>
                                <td className="px-2 py-3">
                                  <div className="text-sm text-gray-700">
                                    {new Date(q.createdAt).toLocaleDateString()}
                                  </div>
                                </td>
                                <td className="px-2 py-3">
                                  <button
                                    className="px-2 py-1 bg-primary-500 text-white text-xs rounded hover:bg-primary-600 transition-colors"
                                    onClick={() => {
                                      setSelectedQuery(q);
                                      setReplyForm({ adminReply: q.adminReply || '', status: q.status });
                                      setForwardForm({ forwardedTo: '' });
                                    }}
                                  >
                                    Reply/Forward
                                  </button>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                    {/* Modal for reply/forward */}
                    {selectedQuery && (
                      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
                        <div className="bg-white rounded-lg shadow-lg p-8 max-w-lg w-full relative">
                          <button
                            className="absolute top-2 right-2 text-gray-400 hover:text-gray-700"
                            onClick={() => setSelectedQuery(null)}
                          >
                            &times;
                          </button>
                          <h3 className="text-lg font-bold mb-4">Reply / Forward Query</h3>
                          <div className="mb-4">
                            <div className="mb-2"><span className="font-semibold">Student:</span> {selectedQuery.student.name} ({selectedQuery.student.email})</div>
                            <div className="mb-2"><span className="font-semibold">Subject:</span> {selectedQuery.subject}</div>
                            <div className="mb-2"><span className="font-semibold">Description:</span> {selectedQuery.description}</div>
                            <div className="mb-2"><span className="font-semibold">Status:</span> {selectedQuery.status}</div>
                            <div className="mb-2"><span className="font-semibold">Admin Reply:</span> {selectedQuery.adminReply || '-'}</div>
                            <div className="mb-2"><span className="font-semibold">Forwarded To:</span> {selectedQuery.forwardedTo || '-'}</div>
                          </div>
                          <form onSubmit={handleReplySubmit} className="space-y-4 mb-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">Reply</label>
                              <textarea
                                name="adminReply"
                                value={replyForm.adminReply}
                                onChange={handleReplyFormChange}
                                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                                rows={3}
                                required
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                              <select
                                name="status"
                                value={replyForm.status}
                                onChange={handleReplyFormChange}
                                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                                required
                              >
                                <option value="in_progress">In Progress</option>
                                <option value="resolved">Resolved</option>
                                <option value="open">Open</option>
                                <option value="forwarded">Forwarded</option>
                              </select>
                            </div>
                            <button
                              type="submit"
                              className="px-4 py-2 bg-primary-500 text-white rounded-md hover:bg-primary-600 transition-colors"
                              disabled={replying}
                            >
                              {replying ? 'Replying...' : 'Send Reply'}
                            </button>
                          </form>
                          <form onSubmit={handleForwardSubmit} className="space-y-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">Forward To (Email)</label>
                              <input
                                name="forwardedTo"
                                type="email"
                                value={forwardForm.forwardedTo}
                                onChange={handleForwardFormChange}
                                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                                required
                              />
                            </div>
                            <button
                              type="submit"
                              className="px-4 py-2 bg-secondary-500 text-white rounded-md hover:bg-secondary-600 transition-colors"
                              disabled={forwarding}
                            >
                              {forwarding ? 'Forwarding...' : 'Forward Query'}
                            </button>
                          </form>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default AdminDashboard;