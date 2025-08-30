import { useState } from 'react';
import { useEffect } from 'react';
import { Helmet } from '../components/utils/Helmet';
import { Send, Bot, User as UserIcon } from 'lucide-react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { API_BASE_URL } from '../config/api';

interface FAQ {
  _id: string;
  question: string;
  answer: string;
  category: string;
  tags?: string[];
}

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
}

// Intelligent FAQ matching function
const findBestMatchingFAQ = (userInput: string, faqs: FAQ[]): FAQ | null => {
  if (faqs.length === 0) return null;
  
  const inputWords = userInput.toLowerCase().split(/\s+/).filter(word => word.length > 2);
  let bestMatch: FAQ | null = null;
  let bestScore = 0;
  
  faqs.forEach(faq => {
    let score = 0;
    
    // Check question text
    const questionWords = faq.question.toLowerCase().split(/\s+/).filter(word => word.length > 2);
    const questionMatch = inputWords.filter(word => 
      questionWords.some(qWord => qWord.includes(word) || word.includes(qWord))
    ).length;
    score += questionMatch * 3; // Question matches get higher weight
    
    // Check answer text
    const answerWords = faq.answer.toLowerCase().split(/\s+/).filter(word => word.length > 2);
    const answerMatch = inputWords.filter(word => 
      answerWords.some(aWord => aWord.includes(word) || word.includes(aWord))
    ).length;
    score += answerMatch * 2; // Answer matches get medium weight
    
    // Check tags
    if (faq.tags && faq.tags.length > 0) {
      const tagMatch = inputWords.filter(word => 
        faq.tags!.some(tag => tag.toLowerCase().includes(word) || word.includes(tag.toLowerCase()))
      ).length;
      score += tagMatch * 2; // Tag matches get medium weight
    }
    
    // Check category
    if (faq.category && inputWords.some(word => faq.category.toLowerCase().includes(word))) {
      score += 1; // Category matches get lower weight
    }
    
    // Exact phrase matches get bonus points
    if (faq.question.toLowerCase().includes(userInput.toLowerCase()) || 
        userInput.toLowerCase().includes(faq.question.toLowerCase())) {
      score += 10;
    }
    
    // Check for common synonyms and variations
    const synonyms: { [key: string]: string[] } = {
      'admission': ['apply', 'application', 'enroll', 'enrollment', 'join', 'entry'],
      'mca': ['master of computer applications', 'computer applications', 'computer science'],
      'hostel': ['accommodation', 'dormitory', 'residence', 'living'],
      'fees': ['payment', 'cost', 'tuition', 'semester fees', 'course fees'],
      'hod': ['head of department', 'department head', 'chairman'],
      'process': ['procedure', 'steps', 'how to', 'requirements', 'criteria']
    };
    
    Object.entries(synonyms).forEach(([key, values]) => {
      if (inputWords.some(word => key === word || values.includes(word))) {
        if (faq.question.toLowerCase().includes(key) || 
            faq.answer.toLowerCase().includes(key) ||
            (faq.tags && faq.tags.some(tag => tag.toLowerCase().includes(key)))) {
          score += 2;
        }
      }
    });
    
    if (score > bestScore) {
      bestScore = score;
      bestMatch = faq;
    }
  });
  
  // Only return a match if the score is above a threshold
  return bestScore >= 2 ? bestMatch : null;
};

const ChatbotPage = () => {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: 'Hello! I am IUST Assistant. How can I help you today?',
      sender: 'bot',
      timestamp: new Date(),
    },
  ]);
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [suggestedQuestions, setSuggestedQuestions] = useState<string[]>([
    'What is the admission process for MCA?',
    'How to apply for hostel accommodation?',
    'What are the admission requirements?',
    'How to pay semester fees?',
    'What is the examination schedule?',
  ]);
  const [loading, setLoading] = useState(false);
  
  // API_URL is now imported from centralized config
  
  useEffect(() => {
    const fetchFaqs = async () => {
      try {
        const { data } = await axios.get(`${API_BASE_URL}/faqs`);
        setFaqs(data.faqs);
        
        // If we have FAQs, use their questions as suggested questions
        if (data.faqs.length > 0) {
          // Generate more natural, conversational questions from FAQ titles
          const naturalQuestions = data.faqs.map((faq: FAQ) => {
            const question = faq.question.toLowerCase();
            if (question.includes('admission') || question.includes('apply')) {
              return `What is the ${faq.category} process?`;
            } else if (question.includes('hostel') || question.includes('accommodation')) {
              return `How to apply for ${faq.category}?`;
            } else if (question.includes('fees') || question.includes('payment')) {
              return `How to pay ${faq.category} fees?`;
            } else if (question.includes('examination') || question.includes('exam')) {
              return `What is the ${faq.category} schedule?`;
            } else {
              return faq.question;
            }
          }).slice(0, 5);
          
          if (naturalQuestions.length > 0) {
            setSuggestedQuestions(naturalQuestions);
          }
        }
      } catch (error) {
        console.error('Error fetching FAQs:', error);
      }
    };
    
    fetchFaqs();
  }, []);
  
  const handleSend = () => {
    if (input.trim() === '') return;
    
    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      text: input,
      sender: 'user',
      timestamp: new Date(),
    };
    
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);
    
    // Find matching FAQ with improved logic
    setTimeout(() => {
      const inputLower = input.toLowerCase();
      const matchingFaq = findBestMatchingFAQ(inputLower, faqs);
      
      let botResponse: Message;
      if (matchingFaq) {
        botResponse = {
          id: (Date.now() + 1).toString(),
          text: matchingFaq.answer,
          sender: 'bot',
          timestamp: new Date(),
        };
      } else {
        botResponse = {
          id: (Date.now() + 1).toString(),
          text: "I'm sorry, I don't have information about that yet. Please try asking another question or contact the university office for more details.",
          sender: 'bot',
          timestamp: new Date(),
        };
      }
      setMessages((prev) => [...prev, botResponse]);
      setLoading(false);
    }, 1000);
  };
  
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSend();
    }
  };
  
  const handleSuggestedQuestion = (question: string) => {
    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      text: question,
      sender: 'user',
      timestamp: new Date(),
    };
    
    setMessages((prev) => [...prev, userMessage]);
    setLoading(true);
    
    // Find matching FAQ
    setTimeout(() => {
      const questionLower = question.toLowerCase();
      const matchingFaq = faqs.find(
        (faq) =>
          (faq.tags && faq.tags.some(tag => questionLower.includes(tag.toLowerCase()))) ||
          faq.question.toLowerCase() === questionLower
      );
      let botResponse: Message;
      if (matchingFaq) {
        botResponse = {
          id: (Date.now() + 1).toString(),
          text: matchingFaq.answer,
          sender: 'bot',
          timestamp: new Date(),
        };
      } else {
        botResponse = {
          id: (Date.now() + 1).toString(),
          text: "I'm sorry, I don't have information about that yet. Please try asking another question or contact the university office for more details.",
          sender: 'bot',
          timestamp: new Date(),
        };
      }
      setMessages((prev) => [...prev, botResponse]);
      setLoading(false);
    }, 1000);
  };
  
  return (
    <>
      <Helmet title="FAQ Chatbot - Student Connect Hub" />
      <div className="bg-gray-50 min-h-screen py-12">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="bg-white rounded-lg shadow-custom overflow-hidden">
              {/* Header */}
              <div className="bg-primary-500 text-white p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
                    <Bot size={24} className="text-primary-500" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold">Student Connect Hub Assistant</h2>
                    <p className="text-sm text-white/80">Ask me anything about Student Connect Hub</p>
                  </div>
                </div>
              </div>
              
              {/* Chat messages */}
              <div className="h-96 overflow-y-auto p-4 bg-gray-50">
                {messages.map((message) => (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'} mb-4`}
                  >
                    <div className={`flex max-w-[80%] ${message.sender === 'user' ? 'flex-row-reverse' : ''}`}>
                      <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                        message.sender === 'user' ? 'bg-secondary-500 ml-2' : 'bg-primary-500 mr-2'
                      }`}>
                        {message.sender === 'user' ? (
                          <UserIcon size={16} className="text-white" />
                        ) : (
                          <Bot size={16} className="text-white" />
                        )}
                      </div>
                      <div
                        className={`py-2 px-4 rounded-lg ${
                          message.sender === 'user'
                            ? 'bg-secondary-500 text-white rounded-tr-none'
                            : 'bg-white text-gray-800 border border-gray-200 rounded-tl-none'
                        }`}
                      >
                        <p>{message.text}</p>
                        <span className={`text-xs block mt-1 ${
                          message.sender === 'user' ? 'text-white/70' : 'text-gray-500'
                        }`}>
                          {message.timestamp.toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                ))}
                
                {loading && (
                  <div className="flex justify-start mb-4">
                    <div className="flex">
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary-500 mr-2 flex items-center justify-center">
                        <Bot size={16} className="text-white" />
                      </div>
                      <div className="py-2 px-4 rounded-lg bg-white text-gray-800 border border-gray-200 rounded-tl-none">
                        <div className="flex gap-1">
                          <span className="w-2 h-2 bg-primary-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                          <span className="w-2 h-2 bg-primary-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                          <span className="w-2 h-2 bg-primary-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
              
              {/* Input area */}
              <div className="p-4 border-t border-gray-200">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Type your question here..."
                    className="flex-grow px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    disabled={loading}
                  />
                  <button
                    onClick={handleSend}
                    disabled={loading || input.trim() === ''}
                    className={`bg-primary-500 text-white p-2 rounded-lg transition-colors ${
                      loading || input.trim() === '' ? 'opacity-60 cursor-not-allowed' : 'hover:bg-primary-600'
                    }`}
                  >
                    <Send size={20} />
                  </button>
                </div>
                
                {/* Suggested questions */}
                <div className="mt-4">
                  <p className="text-sm text-gray-500 mb-2">Suggested questions:</p>
                  <div className="flex flex-wrap gap-2">
                    {suggestedQuestions.map((question, index) => (
                      <button
                        key={index}
                        onClick={() => handleSuggestedQuestion(question)}
                        className="text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 py-1 px-3 rounded-full transition-colors"
                      >
                        {question}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            
            <div className="mt-8 bg-white rounded-lg shadow-custom p-6">
              <h3 className="text-xl font-bold text-secondary-500 mb-4">Frequently Asked Questions</h3>
              <div className="space-y-4">
                {faqs.slice(0, 5).map((faq) => (
                  <div key={faq._id} className="border-b border-gray-100 pb-4">
                    <h4 className="font-medium text-gray-800 mb-2">{faq.question}</h4>
                    <p className="text-gray-600">{faq.answer}</p>
                  </div>
                ))}
                
                {faqs.length === 0 && (
                  <p className="text-gray-600">No FAQs available at the moment.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ChatbotPage;