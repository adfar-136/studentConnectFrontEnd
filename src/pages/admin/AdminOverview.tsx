import { Calendar, MessageSquare, ClipboardList, Users, UserPlus } from 'lucide-react';
import { motion } from 'framer-motion';

interface StatsProps {
  events: number;
  faqs: number;
  applications: number;
  duties: number;
  councilMembers: number;
}

interface AdminOverviewProps {
  stats: StatsProps;
  loading: boolean;
}

const AdminOverview = ({ stats, loading }: AdminOverviewProps) => {
  // Stat cards config
  const statCards = [
    {
      title: 'Total Events',
      value: stats.events,
      icon: <Calendar size={24} className="text-primary-500" />,
      bgColor: 'bg-primary-50',
      borderColor: 'border-primary-200'
    },
    {
      title: 'FAQs',
      value: stats.faqs,
      icon: <MessageSquare size={24} className="text-secondary-500" />,
      bgColor: 'bg-secondary-50',
      borderColor: 'border-secondary-200'
    },
    {
      title: 'Council Applications',
      value: stats.applications,
      icon: <UserPlus size={24} className="text-accent-500" />,
      bgColor: 'bg-accent-50',
      borderColor: 'border-accent-200'
    },
    {
      title: 'Assigned Duties',
      value: stats.duties,
      icon: <ClipboardList size={24} className="text-success-500" />,
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200'
    },
    {
      title: 'Council Members',
      value: stats.councilMembers,
      icon: <Users size={24} className="text-warning-500" />,
      bgColor: 'bg-yellow-50',
      borderColor: 'border-yellow-200'
    }
  ];

  return (
    <div>
      <h2 className="text-xl font-bold text-secondary-500 mb-6">Admin Dashboard Overview</h2>
      
      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-gray-600">Loading dashboard data...</p>
        </div>
      ) : (
        <>
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {statCards.map((stat, index) => (
              <motion.div
                key={stat.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
                className={`${stat.bgColor} ${stat.borderColor} border rounded-lg p-6`}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-gray-600 text-sm font-medium mb-1">{stat.title}</p>
                    <h3 className="text-3xl font-bold text-gray-800">{stat.value}</h3>
                  </div>
                  <div className="p-3 rounded-full bg-white shadow-sm">{stat.icon}</div>
                </div>
              </motion.div>
            ))}
          </div>
          
          {/* Quick Actions */}
          <h3 className="text-lg font-semibold text-gray-700 mb-4">Quick Actions</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <motion.a
              href="#create-event"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
              className="bg-white border border-gray-200 rounded-lg p-4 flex items-center gap-3 hover:shadow-md transition-shadow"
            >
              <div className="p-2 rounded-md bg-primary-100 text-primary-500">
                <Calendar size={20} />
              </div>
              <span className="font-medium text-gray-700">Create New Event</span>
            </motion.a>
            
            <motion.a
              href="#add-faq"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, delay: 0.1 }}
              className="bg-white border border-gray-200 rounded-lg p-4 flex items-center gap-3 hover:shadow-md transition-shadow"
            >
              <div className="p-2 rounded-md bg-secondary-100 text-secondary-500">
                <MessageSquare size={20} />
              </div>
              <span className="font-medium text-gray-700">Add FAQ</span>
            </motion.a>
            
            <motion.a
              href="#manage-applications"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, delay: 0.2 }}
              className="bg-white border border-gray-200 rounded-lg p-4 flex items-center gap-3 hover:shadow-md transition-shadow"
            >
              <div className="p-2 rounded-md bg-accent-100 text-accent-500">
                <UserPlus size={20} />
              </div>
              <span className="font-medium text-gray-700">Review Applications</span>
            </motion.a>
          </div>
          
          {/* Recent Activity Placeholder */}
          <h3 className="text-lg font-semibold text-gray-700 mb-4">Recent Activity</h3>
          <div className="bg-gray-50 rounded-lg p-6">
            <div className="text-center py-8">
              <p className="text-gray-600">Activity timeline will be displayed here.</p>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default AdminOverview;