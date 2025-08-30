import { useState, useEffect } from 'react';
import { Helmet } from '../../components/utils/Helmet';
import axios from 'axios';
import { toast } from 'react-toastify';
import moment from 'moment';
import { API_BASE_URL } from '../../config/api';
import { 
  Calendar, 
  MapPin, 
  Clock, 
  Users, 
  ClipboardList,
  Eye,
  RefreshCw
} from 'lucide-react';

interface Event {
  _id: string;
  title: string;
  description: string;
  location: string;
  date: string;
  startTime: string;
  endTime: string;
  status: string;
  image: string;
}

interface Duty {
  _id: string;
  event: string;
  student: {
    _id: string;
    name: string;
    email: string;
    studentId: string;
    department: string;
    year: string;
  };
  role: string;
  status: string;
  assignedBy: {
    name: string;
  };
  createdAt: string;
}

interface EventSummary {
  event: Event;
  duties: Duty[];
  totalDuties: number;
  confirmedDuties: number;
  pendingDuties: number;
  declinedDuties: number;
  completedDuties: number;
  roleBreakdown: {
    [key: string]: number;
  };
}

const EventSummaries = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [eventSummaries, setEventSummaries] = useState<EventSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState<EventSummary | null>(null);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    fetchEventSummaries();
  }, []);

  const fetchEventSummaries = async () => {
    try {
      setLoading(true);
      
      // Fetch all events
      const eventsResponse = await axios.get(`${API_BASE_URL}/events`);
      const eventsData = eventsResponse.data.events;
      setEvents(eventsData);

      // Fetch duties for each event
      const summaries: EventSummary[] = [];
      
      for (const event of eventsData) {
        try {
          const dutiesResponse = await axios.get(`${API_BASE_URL}/duties/event/${event._id}`);
          const duties = dutiesResponse.data.duties;
          
          // Filter out duties with missing references to prevent errors
          const validDuties = duties.filter((duty: Duty) => 
            duty.student && duty.assignedBy && duty.role && duty.status
          );
          
          // Calculate summary statistics
          const totalDuties = validDuties.length;
          const confirmedDuties = validDuties.filter((duty: Duty) => duty.status === 'confirmed').length;
          const pendingDuties = validDuties.filter((duty: Duty) => duty.status === 'pending').length;
          const declinedDuties = validDuties.filter((duty: Duty) => duty.status === 'declined').length;
          const completedDuties = validDuties.filter((duty: Duty) => duty.status === 'completed').length;
          
          // Calculate role breakdown
          const roleBreakdown: { [key: string]: number } = {};
          validDuties.forEach((duty: Duty) => {
            if (duty.role) {
              roleBreakdown[duty.role] = (roleBreakdown[duty.role] || 0) + 1;
            }
          });

          summaries.push({
            event,
            duties: validDuties, // Use filtered duties
            totalDuties,
            confirmedDuties,
            pendingDuties,
            declinedDuties,
            completedDuties,
            roleBreakdown
          });
        } catch (error) {
          console.error(`Error fetching duties for event ${event._id}:`, error);
          // Add event with no duties
          summaries.push({
            event,
            duties: [],
            totalDuties: 0,
            confirmedDuties: 0,
            pendingDuties: 0,
            declinedDuties: 0,
            completedDuties: 0,
            roleBreakdown: {}
          });
        }
      }
      
      setEventSummaries(summaries);
    } catch (error) {
      console.error('Error fetching event summaries:', error);
      toast.error('Failed to fetch event summaries');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'upcoming':
        return 'bg-blue-100 text-blue-800';
      case 'ongoing':
        return 'bg-green-100 text-green-800';
      case 'completed':
        return 'bg-gray-100 text-gray-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getRoleColor = (role: string) => {
    const colors: { [key: string]: string } = {
      coordinator: 'bg-purple-100 text-purple-800',
      volunteer: 'bg-blue-100 text-blue-800',
      registration: 'bg-green-100 text-green-800',
      publicity: 'bg-yellow-100 text-yellow-800',
      technical: 'bg-red-100 text-red-800',
      decoration: 'bg-pink-100 text-pink-800'
    };
    return colors[role] || 'bg-gray-100 text-gray-800';
  };

  const getDutyStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'declined':
        return 'bg-red-100 text-red-800';
      case 'completed':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-primary-500 animate-pulse text-xl font-semibold">
          Loading event summaries...
        </div>
      </div>
    );
  }

  return (
    <>
      <Helmet title="Event Summaries - Admin Dashboard" />
      <div>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-secondary-500">Event Duty Summaries</h2>
          <button
            onClick={fetchEventSummaries}
            className="flex items-center gap-2 px-4 py-2 bg-primary-500 text-white rounded-md hover:bg-primary-600 transition-colors"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {eventSummaries.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            No events found. Create some events first to see duty summaries.
          </div>
        ) : (
          <div className="space-y-6">
            {eventSummaries.map((summary) => (
              <div key={summary.event._id} className="bg-white border border-gray-200 rounded-lg shadow-sm">
                {/* Event Header */}
                <div className="p-6 border-b border-gray-200">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-800 mb-2">
                        {summary.event.title}
                      </h3>
                      <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <Calendar size={16} />
                          {moment(summary.event.date).format('MMM D, YYYY')}
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock size={16} />
                          {summary.event.startTime} - {summary.event.endTime}
                        </div>
                        <div className="flex items-center gap-1">
                          <MapPin size={16} />
                          {summary.event.location}
                        </div>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(summary.event.status)}`}>
                          {summary.event.status.charAt(0).toUpperCase() + summary.event.status.slice(1)}
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-primary-500">{summary.totalDuties}</div>
                        <div className="text-sm text-gray-600">Total Duties</div>
                      </div>
                      <button
                        onClick={() => {
                          setSelectedEvent(summary);
                          setShowDetails(true);
                        }}
                        className="flex items-center gap-2 px-4 py-2 bg-secondary-500 text-white rounded-md hover:bg-secondary-600 transition-colors"
                      >
                        <Eye size={16} />
                        View Details
                      </button>
                    </div>
                  </div>
                </div>

                {/* Duty Statistics */}
                <div className="p-6">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    <div className="text-center p-3 bg-green-50 rounded-lg">
                      <div className="text-lg font-semibold text-green-600">{summary.confirmedDuties}</div>
                      <div className="text-sm text-green-600">Confirmed</div>
                    </div>
                    <div className="text-center p-3 bg-yellow-50 rounded-lg">
                      <div className="text-lg font-semibold text-yellow-600">{summary.pendingDuties}</div>
                      <div className="text-sm text-yellow-600">Pending</div>
                    </div>
                    <div className="text-center p-3 bg-red-50 rounded-lg">
                      <div className="text-lg font-semibold text-red-600">{summary.declinedDuties}</div>
                      <div className="text-sm text-red-600">Declined</div>
                    </div>
                    <div className="text-center p-3 bg-blue-50 rounded-lg">
                      <div className="text-lg font-semibold text-blue-600">{summary.completedDuties}</div>
                      <div className="text-sm text-blue-600">Completed</div>
                    </div>
                  </div>

                                     {/* Role Breakdown */}
                   <div className="mb-4">
                     <h4 className="text-sm font-medium text-gray-700 mb-2">Role Distribution:</h4>
                     <div className="flex flex-wrap gap-2">
                       {Object.entries(summary.roleBreakdown).map(([role, count]) => (
                         <span
                           key={role}
                           className={`px-3 py-1 rounded-full text-xs font-medium ${getRoleColor(role)}`}
                         >
                           {role && role.charAt(0) ? role.charAt(0).toUpperCase() + role.slice(1) : 'Unknown'}: {count}
                         </span>
                       ))}
                       {Object.keys(summary.roleBreakdown).length === 0 && (
                         <span className="text-gray-500 text-sm">No duties assigned yet</span>
                       )}
                     </div>
                   </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Detailed View Modal */}
        {showDetails && selectedEvent && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-semibold text-gray-800">
                    Duty Details: {selectedEvent.event.title}
                  </h3>
                  <button
                    onClick={() => setShowDetails(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    ✕
                  </button>
                </div>
              </div>
              
              <div className="p-6">
                {selectedEvent.duties.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    No duties assigned to this event yet.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Student
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Role
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Status
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Assigned By
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Assigned On
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {selectedEvent.duties.map((duty) => (
                          <tr key={duty._id} className="hover:bg-gray-50">
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div>
                                <div className="text-sm font-medium text-gray-900">
                                  {duty.student?.name || 'Unknown Student'}
                                </div>
                                <div className="text-sm text-gray-500">
                                  {duty.student?.email || 'No email'}
                                </div>
                                <div className="text-xs text-gray-400">
                                  {duty.student?.department && duty.student?.year 
                                    ? `${duty.student.department} - Year ${duty.student.year}`
                                    : 'Department/Year not available'
                                  }
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRoleColor(duty.role)}`}>
                                {duty.role ? duty.role.charAt(0).toUpperCase() + duty.role.slice(1) : 'Unknown Role'}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDutyStatusColor(duty.status)}`}>
                                {duty.status ? duty.status.charAt(0).toUpperCase() + duty.status.slice(1) : 'Unknown Status'}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {duty.assignedBy?.name || 'Unknown Admin'}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {duty.createdAt ? moment(duty.createdAt).format('MMM D, YYYY') : 'Date not available'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default EventSummaries;
