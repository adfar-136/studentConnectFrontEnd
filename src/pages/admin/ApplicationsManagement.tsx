import { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { CheckCircle, XCircle, Eye, MessageSquare } from 'lucide-react';
import moment from 'moment';
import { motion } from 'framer-motion';
import { API_BASE_URL } from '../../config/api';

interface Application {
  _id: string;
  student: {
    _id: string;
    name: string;
    email: string;
    studentId: string;
    department: string;
    year: string;
  };
  motivation: string;
  experience: string;
  skills: string[];
  interests?: string[];
  position: string;
  status: string;
  createdAt: string;
  reviewComments: string;
  reviewedBy?: {
    name: string;
  };
}

const ApplicationsManagement = () => {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedApplication, setSelectedApplication] = useState<Application | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [feedback, setFeedback] = useState('');
  
  // API_URL is now imported from centralized config
  
  useEffect(() => {
    fetchApplications();
  }, []);
  
  const fetchApplications = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get(`${API_BASE_URL}/applications`);
      setApplications(data.applications);
    } catch (error) {
      console.error('Error fetching applications:', error);
      toast.error('Failed to fetch applications');
    } finally {
      setLoading(false);
    }
  };
  
  const handleViewApplication = (application: Application) => {
    setSelectedApplication(application);
    setFeedback(application.reviewComments || '');
    setShowModal(true);
  };
  
  const handleCloseModal = () => {
    setSelectedApplication(null);
    setFeedback('');
    setShowModal(false);
  };
  
  const handleApplicationStatus = async (id: string, status: string) => {
    try {
      await axios.put(`${API_BASE_URL}/applications/${id}`, {
        status,
        reviewComments: feedback
      });
      
      toast.success(`Application ${status === 'approved' ? 'approved' : 'rejected'} successfully`);
      fetchApplications();
      handleCloseModal();
    } catch (error) {
      console.error('Error updating application status:', error);
      toast.error('Failed to update application status');
    }
  };
  
  return (
    <div>
      <h2 className="text-xl font-bold text-secondary-500 mb-6">Student Council Applications</h2>
      
      {loading ? (
        <div className="text-center py-8">
          <div className="inline-block w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-gray-600">Loading applications...</p>
        </div>
      ) : applications.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <h3 className="text-lg font-medium text-gray-800 mb-1">No Applications Found</h3>
          <p className="text-gray-600">
            There are no student council applications submitted yet.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Student
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Position
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date Applied
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {applications.map((application) => (
                <tr key={application._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10 bg-primary-100 rounded-full flex items-center justify-center text-primary-500 font-semibold">
                        {application.student.name.charAt(0)}
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">{application.student.name}</div>
                        <div className="text-sm text-gray-500">{application.student.email}</div>
                        <div className="text-xs text-gray-500">{application.student.studentId}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {application.position.charAt(0).toUpperCase() + application.position.slice(1)}
                    </div>
                    <div className="text-sm text-gray-500">
                      {application.student.department}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {moment(application.createdAt).format('MMM D, YYYY')}
                    </div>
                    <div className="text-sm text-gray-500">
                      {moment(application.createdAt).format('h:mm A')}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      application.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                      application.status === 'approved' ? 'bg-green-100 text-green-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {application.status.charAt(0).toUpperCase() + application.status.slice(1)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleViewApplication(application)}
                        className="text-secondary-500 hover:text-secondary-700"
                        title="View Details"
                      >
                        <Eye size={18} />
                      </button>
                      
                      {application.status === 'pending' && (
                        <>
                          <button
                            onClick={() => {
                              handleViewApplication(application);
                            }}
                            className="text-success-500 hover:text-success-700"
                            title="Approve Application"
                          >
                            <CheckCircle size={18} />
                          </button>
                          <button
                            onClick={() => {
                              handleViewApplication(application);
                            }}
                            className="text-error-500 hover:text-error-700"
                            title="Reject Application"
                          >
                            <XCircle size={18} />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      
      {/* Application Details Modal */}
      {showModal && selectedApplication && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="bg-white rounded-lg shadow-lg w-full max-w-3xl max-h-[90vh] overflow-y-auto"
          >
            <div className="sticky top-0 bg-white p-4 border-b border-gray-200 flex justify-between items-center">
              <h3 className="text-lg font-bold text-secondary-500">Application Details</h3>
              <button
                onClick={handleCloseModal}
                className="text-gray-500 hover:text-gray-700"
              >
                <XCircle size={20} />
              </button>
            </div>
            
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <h4 className="text-sm font-medium text-gray-500 mb-1">Student Information</h4>
                  <p className="text-lg font-semibold text-gray-800">{selectedApplication.student.name}</p>
                  <p className="text-gray-600">{selectedApplication.student.email}</p>
                  <p className="text-gray-600">ID: {selectedApplication.student.studentId}</p>
                  <p className="text-gray-600">{selectedApplication.student.department} - {selectedApplication.student.year}</p>
                </div>
                
                <div>
                  <h4 className="text-sm font-medium text-gray-500 mb-1">Application Details</h4>
                  <p className="text-gray-800">
                    <span className="font-semibold">Position:</span> {selectedApplication.position.charAt(0).toUpperCase() + selectedApplication.position.slice(1)}
                  </p>
                  <p className="text-gray-800">
                    <span className="font-semibold">Date Applied:</span> {moment(selectedApplication.createdAt).format('MMMM D, YYYY')}
                  </p>
                  <p className="text-gray-800">
                    <span className="font-semibold">Status:</span>{' '}
                    <span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${
                      selectedApplication.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                      selectedApplication.status === 'approved' ? 'bg-green-100 text-green-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {selectedApplication.status.charAt(0).toUpperCase() + selectedApplication.status.slice(1)}
                    </span>
                  </p>
                </div>
              </div>
              
              <div className="mb-6">
                <h4 className="text-sm font-medium text-gray-500 mb-2">Motivation</h4>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-gray-800">{selectedApplication.motivation}</p>
                </div>
              </div>
              
              {selectedApplication.experience && (
                <div className="mb-6">
                  <h4 className="text-sm font-medium text-gray-500 mb-2">Experience</h4>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-gray-800">{selectedApplication.experience}</p>
                  </div>
                </div>
              )}
              
              {selectedApplication.skills && selectedApplication.skills.length > 0 && (
                <div className="mb-6">
                  <h4 className="text-sm font-medium text-gray-500 mb-2">Skills</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedApplication.skills.map((skill, index) => (
                      <span key={index} className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              
              {selectedApplication.interests && selectedApplication.interests.length > 0 && (
                <div className="mb-6">
                  <h4 className="text-sm font-medium text-gray-500 mb-2">Interests</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedApplication.interests.map((interest, index) => (
                      <span key={index} className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm">
                        {interest}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              
              <div className="mb-6">
                <h4 className="text-sm font-medium text-gray-500 mb-2">Feedback</h4>
                <div className="flex items-start gap-2">
                  <MessageSquare size={20} className="text-gray-400 mt-2" />
                  <textarea
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    placeholder="Add review comments..."
                    rows={3}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  ></textarea>
                </div>
              </div>
              
              {selectedApplication.status === 'pending' && (
                <div className="flex justify-end gap-3 border-t border-gray-200 pt-4">
                  <button
                    onClick={() => handleApplicationStatus(selectedApplication._id, 'rejected')}
                    className="px-4 py-2 bg-error-500 text-white rounded-md hover:bg-error-600 transition-colors"
                  >
                    Reject Application
                  </button>
                  <button
                    onClick={() => handleApplicationStatus(selectedApplication._id, 'approved')}
                    className="px-4 py-2 bg-success-500 text-white rounded-md hover:bg-success-600 transition-colors"
                  >
                    Approve Application
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default ApplicationsManagement;