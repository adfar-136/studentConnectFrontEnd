import { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { Plus, Trash2, Users, X } from 'lucide-react';
import moment from 'moment';
import { motion } from 'framer-motion';
import { API_BASE_URL } from '../../config/api';

interface User {
  _id: string;
  name: string;
  email: string;
  studentId: string;
  department: string;
  year: string;
  isCouncilMember: boolean;
}

interface Event {
  _id: string;
  title: string;
  date: string;
  location: string;
  status: string;
}

interface Duty {
  _id: string;
  event: {
    _id: string;
    title: string;
    date: string;
    location: string;
  };
  student: {
    _id: string;
    name: string;
    email: string;
    studentId: string;
  };
  role: string;
  status: string;
  assignedBy: {
    name: string;
  };
}

const DutyManagement = () => {
  const [duties, setDuties] = useState<Duty[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [councilMembers, setCouncilMembers] = useState<User[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [dutyForm, setDutyForm] = useState({
    eventId: '',
    studentId: '',
    role: 'volunteer'
  });
  
  // API_URL is now imported from centralized config
  
  useEffect(() => {
    fetchDuties();
    fetchCouncilMembers();
    fetchEvents();
  }, []);
  
  const fetchDuties = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get(`${API_BASE_URL}/duties`);
      
      // Additional safety check: filter out duties with missing data
      const validDuties = data.duties.filter((duty: any) => 
        duty.event && duty.student && duty.assignedBy &&
        duty.event.title && duty.student.name && duty.assignedBy.name
      );
      
      setDuties(validDuties);
    } catch (error) {
      console.error('Error fetching duties:', error);
      toast.error('Failed to fetch duties');
    } finally {
      setLoading(false);
    }
  };
  
  const fetchCouncilMembers = async () => {
    try {
      const { data } = await axios.get(`${API_BASE_URL}/users/council-members`);
      setCouncilMembers(data.councilMembers);
    } catch (error) {
      console.error('Error fetching council members:', error);
      toast.error('Failed to fetch council members');
    }
  };
  
  const fetchEvents = async () => {
    try {
      const { data } = await axios.get(`${API_BASE_URL}/events`);
      // Filter for upcoming and ongoing events
      const activeEvents = data.events.filter(
        (event: Event) => event.status === 'upcoming' || event.status === 'ongoing'
      );
      setEvents(activeEvents);
    } catch (error) {
      console.error('Error fetching events:', error);
      toast.error('Failed to fetch events');
    }
  };
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setDutyForm({ ...dutyForm, [name]: value });
  };
  
  const resetForm = () => {
    setDutyForm({
      eventId: '',
      studentId: '',
      role: 'volunteer'
    });
  };
  
  const handleAssignDuty = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      await axios.post(`${API_BASE_URL}/duties`, dutyForm);
      toast.success('Duty assigned successfully');
      fetchDuties();
      setShowForm(false);
      resetForm();
    } catch (error) {
      console.error('Error assigning duty:', error);
      toast.error('Failed to assign duty');
    }
  };
  
  const handleDeleteDuty = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this duty assignment?')) {
      try {
        await axios.delete(`${API_BASE_URL}/duties/${id}`);
        setDuties(duties.filter(duty => duty._id !== id));
        toast.success('Duty assignment deleted successfully');
      } catch (error) {
        console.error('Error deleting duty:', error);
        toast.error('Failed to delete duty assignment');
      }
    }
  };

  const handleCleanupOrphanedDuties = async () => {
    if (window.confirm('This will remove all duties with missing references (deleted users/events). Continue?')) {
      try {
        const { data } = await axios.post(`${API_BASE_URL}/duties/cleanup`);
        toast.success(data.message);
        // Refresh the duties list
        fetchDuties();
      } catch (error) {
        console.error('Error cleaning up orphaned duties:', error);
        toast.error('Failed to cleanup orphaned duties');
      }
    }
  };
  
  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-secondary-500">Duty Management</h2>
        <div className="flex gap-3">
          <button
            onClick={handleCleanupOrphanedDuties}
            className="bg-yellow-500 hover:bg-yellow-600 text-white flex items-center gap-2 py-2 px-4 rounded-md transition-colors"
          >
            <Users size={18} /> Cleanup Orphaned
          </button>
          <button
            onClick={() => {
              setShowForm(!showForm);
              if (!showForm) resetForm();
            }}
            className="bg-primary-500 hover:bg-primary-600 text-white flex items-center gap-2 py-2 px-4 rounded-md transition-colors"
          >
            {!showForm ? (
              <>
                <Plus size={18} /> Assign Duty
              </>
            ) : (
              <>
                <X size={18} /> Cancel
              </>
            )}
          </button>
        </div>
      </div>
      
      {showForm && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="bg-gray-50 p-6 rounded-lg mb-8"
        >
          <h3 className="text-lg font-semibold mb-4">Assign New Duty</h3>
          
          <form onSubmit={handleAssignDuty} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="eventId" className="block text-sm font-medium text-gray-700 mb-1">
                  Event <span className="text-error-500">*</span>
                </label>
                <select
                  id="eventId"
                  name="eventId"
                  value={dutyForm.eventId}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  required
                >
                  <option value="">Select an event</option>
                  {events.map((event) => (
                    <option key={event._id} value={event._id}>
                      {event.title} - {moment(event.date).format('MMM D, YYYY')}
                    </option>
                  ))}
                </select>
              </div>
              
              <div>
                <label htmlFor="studentId" className="block text-sm font-medium text-gray-700 mb-1">
                  Council Member <span className="text-error-500">*</span>
                </label>
                <select
                  id="studentId"
                  name="studentId"
                  value={dutyForm.studentId}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  required
                >
                  <option value="">Select a council member</option>
                  {councilMembers.map((member) => (
                    <option key={member._id} value={member._id}>
                      {member.name} - {member.department}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            
            <div>
              <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-1">
                Role <span className="text-error-500">*</span>
              </label>
              <select
                id="role"
                name="role"
                value={dutyForm.role}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                required
              >
                <option value="volunteer">Volunteer</option>
                <option value="coordinator">Coordinator</option>
                <option value="registration">Registration</option>
                <option value="publicity">Publicity</option>
                <option value="technical">Technical Support</option>
                <option value="decoration">Decoration</option>
              </select>
            </div>
            
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  resetForm();
                }}
                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-100 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-primary-500 text-white rounded-md hover:bg-primary-600 transition-colors"
              >
                Assign Duty
              </button>
            </div>
          </form>
        </motion.div>
      )}
      
      {loading ? (
        <div className="text-center py-8">
          <div className="inline-block w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-gray-600">Loading duties...</p>
        </div>
      ) : duties.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <Users size={40} className="mx-auto text-gray-400 mb-2" />
          <h3 className="text-lg font-medium text-gray-800 mb-1">No Duties Assigned</h3>
          <p className="text-gray-600 mb-4">
            There are no duties assigned yet. Assign your first duty to get started.
          </p>
          <button
            onClick={() => {
              setShowForm(true);
              resetForm();
            }}
            className="bg-primary-500 hover:bg-primary-600 text-white px-4 py-2 rounded-md transition-colors inline-flex items-center gap-2"
          >
            <Plus size={18} /> Assign First Duty
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Event
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Assigned To
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Role
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Assigned By
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {duties.map((duty) => (
                <tr key={duty._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{duty.event?.title || 'Unknown Event'}</div>
                    <div className="text-sm text-gray-500">
                      {duty.event?.date ? moment(duty.event.date).format('MMM D, YYYY') : 'No Date'}
                    </div>
                    <div className="text-xs text-gray-500">{duty.event?.location || 'No Location'}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{duty.student?.name || 'Unknown Student'}</div>
                    <div className="text-sm text-gray-500">{duty.student?.email || 'No Email'}</div>
                    <div className="text-xs text-gray-500">ID: {duty.student?.studentId || 'No ID'}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-gray-100 text-gray-800">
                      {duty.role.charAt(0).toUpperCase() + duty.role.slice(1)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      duty.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                      duty.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                      duty.status === 'declined' ? 'bg-red-100 text-red-800' :
                      'bg-blue-100 text-blue-800'
                    }`}>
                      {duty.status.charAt(0).toUpperCase() + duty.status.slice(1)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{duty.assignedBy?.name || 'Unknown Admin'}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <button
                      onClick={() => handleDeleteDuty(duty._id)}
                      className="text-red-600 hover:text-red-900"
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default DutyManagement;