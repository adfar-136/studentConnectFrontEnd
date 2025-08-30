import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Helmet } from '../components/utils/Helmet';
import { Calendar, MapPin, Clock, ArrowLeft, User, CalendarDays } from 'lucide-react';
import axios from 'axios';
import moment from 'moment';
import { motion } from 'framer-motion';
import { API_BASE_URL } from '../config/api';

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
  organizer: {
    _id: string;
    name: string;
    email: string;
  };
  createdAt: string;
}

const EventDetailsPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    const fetchEventDetails = async () => {
      try {
        setLoading(true);
        const { data } = await axios.get(`${API_BASE_URL}/events/${id}`);
        setEvent(data.event);
      } catch (error: any) {
        console.error('Error fetching event details:', error);
        setError(error.response?.data?.message || 'Failed to fetch event details');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchEventDetails();
    }
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="container mx-auto px-4">
          <div className="flex justify-center items-center h-64">
            <div className="text-primary-500 animate-pulse text-2xl font-semibold">
              Loading event details...
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="container mx-auto px-4">
          <div className="bg-white rounded-lg shadow-custom p-8 text-center max-w-md mx-auto">
            <div className="w-16 h-16 mx-auto bg-red-100 rounded-full flex items-center justify-center mb-4">
              <Calendar size={24} className="text-red-500" />
            </div>
            <h3 className="text-xl font-bold text-gray-700 mb-2">Event Not Found</h3>
            <p className="text-gray-600 mb-6">
              {error || 'The event you are looking for does not exist or has been removed.'}
            </p>
            <div className="space-y-3">
              <button
                onClick={() => navigate('/events')}
                className="w-full bg-primary-500 hover:bg-primary-600 text-white font-medium py-2 px-4 rounded-md transition-colors"
              >
                Back to Events
              </button>
              <button
                onClick={() => navigate('/')}
                className="w-full bg-gray-500 hover:bg-gray-600 text-white font-medium py-2 px-4 rounded-md transition-colors"
              >
                Go Home
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'upcoming':
        return 'bg-accent-500 text-secondary-500';
      case 'ongoing':
        return 'bg-success-500 text-white';
      case 'completed':
        return 'bg-gray-500 text-white';
      case 'cancelled':
        return 'bg-red-500 text-white';
      default:
        return 'bg-gray-500 text-white';
    }
  };

  return (
    <>
      <Helmet title={`${event.title} - Community Connect Hub`} />
      <div className="bg-gray-50 min-h-screen pt-12">
        <div className="container mx-auto px-4 max-w-4xl">
          {/* Back button */}
          <div className="mb-6">
            <Link
              to="/events"
              className="inline-flex items-center text-primary-500 hover:text-primary-600 transition-colors"
            >
              <ArrowLeft size={20} className="mr-2" />
              Back to Events
            </Link>
          </div>

          {/* Event details */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="bg-white rounded-lg shadow-custom overflow-hidden"
          >
            {/* Event image */}
            <div className="h-48 md:h-64 overflow-hidden relative">
              <img
                src={event.image || "https://images.pexels.com/photos/2774556/pexels-photo-2774556.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1"}
                alt={event.title}
                className="w-full h-full object-cover"
              />
              <div className={`absolute top-4 right-4 px-4 py-2 rounded-full text-sm font-semibold ${getStatusColor(event.status)}`}>
                {event.status.charAt(0).toUpperCase() + event.status.slice(1)}
              </div>
            </div>

            {/* Event content */}
            <div className="p-6">
              {/* Title and description */}
              <div className="mb-6">
                <h1 className="text-2xl md:text-3xl font-bold text-secondary-500 mb-3">
                  {event.title}
                </h1>
                <p className="text-gray-600 leading-relaxed">
                  {event.description}
                </p>
              </div>

              {/* Event details grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <div className="flex items-center text-gray-700">
                    <Calendar size={18} className="mr-3 text-primary-500 flex-shrink-0" />
                    <div>
                      <p className="font-semibold text-sm">Date</p>
                      <p className="text-sm">{moment(event.date).format('dddd, MMMM D, YYYY')}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center text-gray-700">
                    <Clock size={18} className="mr-3 text-primary-500 flex-shrink-0" />
                    <div>
                      <p className="font-semibold text-sm">Time</p>
                      <p className="text-sm">{event.startTime} - {event.endTime}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center text-gray-700">
                    <MapPin size={18} className="mr-3 text-primary-500 flex-shrink-0" />
                    <div>
                      <p className="font-semibold text-sm">Location</p>
                      <p className="text-sm">{event.location}</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center text-gray-700">
                    <User size={18} className="mr-3 text-primary-500 flex-shrink-0" />
                    <div>
                      <p className="font-semibold text-sm">Organizer</p>
                      <p className="text-sm">IUST</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center text-gray-700">
                    <CalendarDays size={18} className="mr-3 text-primary-500 flex-shrink-0" />
                    <div>
                      <p className="font-semibold text-sm">Created</p>
                      <p className="text-sm">{moment(event.createdAt).format('MMM D, YYYY')}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </>
  );
};

export default EventDetailsPage;
