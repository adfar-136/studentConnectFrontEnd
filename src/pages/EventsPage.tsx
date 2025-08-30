import { useState, useEffect } from 'react';
import { Helmet } from '../components/utils/Helmet';
import { Calendar, MapPin, Clock, Search, Filter } from 'lucide-react';
import axios from 'axios';
import moment from 'moment';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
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
}

const EventsPage = () => {
  const navigate = useNavigate();
  const [events, setEvents] = useState<Event[]>([]);
  const [filteredEvents, setFilteredEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [filter, setFilter] = useState<string>('all');
  
  // API_URL is now imported from centralized config
  
  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const { data } = await axios.get(`${API_BASE_URL}/events`);
        setEvents(data.events);
        setFilteredEvents(data.events);
      } catch (error) {
        console.error('Error fetching events:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchEvents();
  }, []);
  
  useEffect(() => {
    let result = events;
    
    // Apply search filter
    if (searchTerm) {
      result = result.filter(
        (event) =>
          event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          event.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
          event.location.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    // Apply status filter
    if (filter !== 'all') {
      result = result.filter((event) => event.status === filter);
    }
    
    setFilteredEvents(result);
  }, [searchTerm, filter, events]);
  
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="container mx-auto px-4">
          <div className="flex justify-center items-center h-64">
            <div className="text-primary-500 animate-pulse text-2xl font-semibold">
              Loading events...
            </div>
          </div>
        </div>
      </div>
    );
  }
  
  return (
    <>
      <Helmet title="Events - Community Connect Hub" />
      <div className="bg-gray-50 min-h-screen pt-12 pb-20">
        <div className="container mx-auto px-4">
          {/* Hero section */}
          <div className="bg-gradient-to-r from-primary-500 to-secondary-500 rounded-lg p-8 md:p-12 mb-12">
            <div className="max-w-3xl">
              <h1 className="text-3xl md:text-4xl font-bold text-white mb-4">
                Community Events
              </h1>
              <p className="text-white/90 text-lg mb-6">
                Stay updated with all the events happening at Community Connect Hub. 
                From academic conferences to cultural festivals, find all the information you need.
              </p>
              
              {/* Search bar */}
              <div className="flex flex-col md:flex-row gap-4">
                <div className="relative flex-grow">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="text"
                    placeholder="Search events by title, description, or location"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-500"
                  />
                </div>
                
                <div className="relative">
                  <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                  <select
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                    className="pl-10 pr-8 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-500 appearance-none bg-white"
                  >
                    <option value="all">All Events</option>
                    <option value="upcoming">Upcoming</option>
                    <option value="ongoing">Ongoing</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
          
          {/* Events grid */}
          {filteredEvents.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredEvents.map((event, index) => (
                <motion.div
                  key={event._id}
                  className="bg-white rounded-lg shadow-custom overflow-hidden"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: index * 0.1 }}
                >
                  <div className="h-48 overflow-hidden relative">
                    <img
                      src={event.image || "https://images.pexels.com/photos/2774556/pexels-photo-2774556.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1"}
                      alt={event.title}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                    />
                    <div className={`absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-semibold ${
                      event.status === 'upcoming' ? 'bg-accent-500 text-secondary-500' :
                      event.status === 'ongoing' ? 'bg-success-500 text-white' :
                      'bg-gray-500 text-white'
                    }`}>
                      {event.status.charAt(0).toUpperCase() + event.status.slice(1)}
                    </div>
                  </div>
                  
                  <div className="p-6">
                    <h3 className="text-xl font-bold mb-2 text-secondary-500">{event.title}</h3>
                    <p className="text-gray-600 mb-4 line-clamp-3">{event.description}</p>
                    
                    <div className="space-y-2 mb-4">
                      <div className="flex items-center text-gray-500">
                        <Calendar size={16} className="mr-2 text-primary-500" />
                        <span>{moment(event.date).format('MMM D, YYYY')}</span>
                      </div>
                      <div className="flex items-center text-gray-500">
                        <Clock size={16} className="mr-2 text-primary-500" />
                        <span>{event.startTime} - {event.endTime}</span>
                      </div>
                      <div className="flex items-center text-gray-500">
                        <MapPin size={16} className="mr-2 text-primary-500" />
                        <span>{event.location}</span>
                      </div>
                    </div>
                    
                    <button 
                      onClick={() => navigate(`/events/${event._id}`)}
                      className="w-full bg-primary-500 hover:bg-primary-600 text-white font-medium py-2 px-4 rounded-md transition-colors"
                    >
                      View Details
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow-custom p-8 text-center">
              <div className="w-16 h-16 mx-auto bg-gray-200 rounded-full flex items-center justify-center mb-4">
                <Calendar size={24} className="text-gray-400" />
              </div>
              <h3 className="text-xl font-bold text-gray-700 mb-2">No Events Found</h3>
              <p className="text-gray-600 max-w-md mx-auto">
                There are no events matching your search criteria. Try adjusting your filters or check back later for new events.
              </p>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default EventsPage;