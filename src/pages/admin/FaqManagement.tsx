import { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { Plus, Edit, Trash2, X } from 'lucide-react';
import { motion } from 'framer-motion';
import { API_BASE_URL } from '../../config/api';

interface FAQ {
  _id: string;
  question: string;
  answer: string;
  category: string;
  tags?: string[];
}

const FaqManagement = () => {
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [faqForm, setFaqForm] = useState({
    question: '',
    answer: '',
    category: 'general',
    tags: ''
  });
  const [editing, setEditing] = useState<string | null>(null);
  
  // API_URL is now imported from centralized config
  
  useEffect(() => {
    fetchFaqs();
  }, []);
  
  const fetchFaqs = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get(`${API_BASE_URL}/faqs`);
      setFaqs(data.faqs);
    } catch (error) {
      console.error('Error fetching FAQs:', error);
      toast.error('Failed to fetch FAQs');
    } finally {
      setLoading(false);
    }
  };
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFaqForm({ ...faqForm, [name]: value });
  };
  
  const resetForm = () => {
    setFaqForm({
      question: '',
      answer: '',
      category: 'general',
      tags: ''
    });
    setEditing(null);
  };
  
  const handleAddFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const tagsArray = faqForm.tags
        ? faqForm.tags.split(',').map(tag => tag.trim()).filter(tag => tag)
        : [];
      const payload = {
        question: faqForm.question,
        answer: faqForm.answer,
        category: faqForm.category,
        tags: tagsArray
      };
      if (editing) {
        // Update existing FAQ
        await axios.put(`${API_BASE_URL}/faqs/${editing}`, payload);
        toast.success('FAQ updated successfully');
      } else {
        // Create new FAQ
        await axios.post(`${API_BASE_URL}/faqs`, payload);
        toast.success('FAQ added successfully');
      }
      
      fetchFaqs();
      setShowForm(false);
      resetForm();
    } catch (error) {
      console.error('Error saving FAQ:', error);
      toast.error('Failed to save FAQ');
    }
  };
  
  const handleEditFaq = (faq: FAQ) => {
    setFaqForm({
      question: faq.question,
      answer: faq.answer,
      category: faq.category,
      tags: faq.tags ? faq.tags.join(', ') : ''
    });
    setEditing(faq._id);
    setShowForm(true);
  };
  
  const handleDeleteFaq = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this FAQ?')) {
      try {
        await axios.delete(`${API_BASE_URL}/faqs/${id}`);
        setFaqs(faqs.filter(faq => faq._id !== id));
        toast.success('FAQ deleted successfully');
      } catch (error) {
        console.error('Error deleting FAQ:', error);
        toast.error('Failed to delete FAQ');
      }
    }
  };
  
  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-secondary-500">FAQ Management</h2>
        <button
          onClick={() => {
            setShowForm(!showForm);
            if (!showForm) resetForm();
          }}
          className="bg-primary-500 hover:bg-primary-600 text-white flex items-center gap-2 py-2 px-4 rounded-md transition-colors"
        >
          {!showForm ? (
            <>
              <Plus size={18} /> Add FAQ
            </>
          ) : (
            <>
              <X size={18} /> Cancel
            </>
          )}
        </button>
      </div>
      
      {showForm && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="bg-gray-50 p-6 rounded-lg mb-8"
        >
          <h3 className="text-lg font-semibold mb-4">
            {editing ? 'Edit FAQ' : 'Add New FAQ'}
          </h3>
          
          <form onSubmit={handleAddFaq} className="space-y-6">
            <div>
              <label htmlFor="question" className="block text-sm font-medium text-gray-700 mb-1">
                Question <span className="text-error-500">*</span>
              </label>
              <input
                type="text"
                id="question"
                name="question"
                value={faqForm.question}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                required
              />
            </div>
            
            <div>
              <label htmlFor="answer" className="block text-sm font-medium text-gray-700 mb-1">
                Answer <span className="text-error-500">*</span>
              </label>
              <textarea
                id="answer"
                name="answer"
                value={faqForm.answer}
                onChange={handleInputChange}
                rows={5}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                required
              ></textarea>
            </div>
            
            <div>
              <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1">
                Category <span className="text-error-500">*</span>
              </label>
              <select
                id="category"
                name="category"
                value={faqForm.category}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                required
              >
                <option value="general">General</option>
                <option value="admission">Admission</option>
                <option value="hostel">Hostel</option>
                <option value="faculty">Faculty</option>
                <option value="examination">Examination</option>
              </select>
            </div>
            
            <div>
              <label htmlFor="tags" className="block text-sm font-medium text-gray-700 mb-1">
                Tags (comma separated)
              </label>
              <input
                type="text"
                id="tags"
                name="tags"
                value={faqForm.tags}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="e.g. admission, apply, registration"
              />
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
                {editing ? 'Update FAQ' : 'Add FAQ'}
              </button>
            </div>
          </form>
        </motion.div>
      )}
      
      {loading ? (
        <div className="text-center py-8">
          <div className="inline-block w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-gray-600">Loading FAQs...</p>
        </div>
      ) : faqs.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <h3 className="text-lg font-medium text-gray-800 mb-1">No FAQs Found</h3>
          <p className="text-gray-600 mb-4">
            There are no FAQs created yet. Add your first FAQ to get started.
          </p>
          <button
            onClick={() => {
              setShowForm(true);
              resetForm();
            }}
            className="bg-primary-500 hover:bg-primary-600 text-white px-4 py-2 rounded-md transition-colors inline-flex items-center gap-2"
          >
            <Plus size={18} /> Add First FAQ
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {faqs.map((faq) => (
            <motion.div
              key={faq._id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-white border border-gray-200 rounded-lg overflow-hidden"
            >
              <div className="bg-gray-50 p-4 flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                    faq.category === 'admission' ? 'bg-primary-100 text-primary-800' :
                    faq.category === 'hostel' ? 'bg-secondary-100 text-secondary-800' :
                    faq.category === 'faculty' ? 'bg-accent-100 text-accent-800' :
                    faq.category === 'examination' ? 'bg-green-100 text-green-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {faq.category.charAt(0).toUpperCase() + faq.category.slice(1)}
                  </span>
                  <h4 className="text-lg font-medium text-gray-800">{faq.question}</h4>
                  {faq.tags && faq.tags.length > 0 && (
                    <span className="ml-2 text-xs text-gray-500">[{faq.tags.join(', ')}]</span>
                  )}
                </div>
                
                <div className="flex gap-2">
                  <button
                    onClick={() => handleEditFaq(faq)}
                    className="p-1.5 rounded-full hover:bg-gray-200 transition-colors"
                    title="Edit"
                  >
                    <Edit size={16} className="text-gray-600" />
                  </button>
                  <button
                    onClick={() => handleDeleteFaq(faq._id)}
                    className="p-1.5 rounded-full hover:bg-gray-200 transition-colors"
                    title="Delete"
                  >
                    <Trash2 size={16} className="text-error-500" />
                  </button>
                </div>
              </div>
              
              <div className="p-4">
                <p className="text-gray-700">{faq.answer}</p>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FaqManagement;