import { BookOpen, Users, Award, Building } from 'lucide-react';
import { motion } from 'framer-motion';

const AboutSection = () => {
  const stats = [
    { icon: <BookOpen size={24} />, count: '40+', label: 'Academic Programs' },
    { icon: <Users size={24} />, count: '5,000+', label: 'Students' },
    { icon: <Award size={24} />, count: '200+', label: 'Faculty Members' },
    { icon: <Building size={24} />, count: '15+', label: 'Departments' },
  ];

  return (
    <section className="py-16 lg:py-24">
      <div className="container mx-auto px-4">
        <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-16">
          <motion.div 
            className="lg:w-1/2"
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <img
              src="https://images.pexels.com/photos/256490/pexels-photo-256490.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1"
              alt="About IUST"
              className="rounded-lg shadow-custom object-cover w-full h-auto"
            />
          </motion.div>
          
          <motion.div 
            className="lg:w-1/2"
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-3xl lg:text-4xl font-bold mb-4 text-secondary-500">About Islamic University of Science & Technology (IUST), Awantipora, Kashmir</h2>
            <div className="w-20 h-1 bg-primary-500 mb-6"></div>
            <div className="text-gray-700 mb-6">
              <p className="mb-4">
                The Islamic University of Science & Technology (IUST), located in Awantipora, Pulwama district of Jammu & Kashmir, is a state-run university established by an Act of the J&K State Legislature in November 2005, with classes starting in mid‑2006.
              </p>
              <h3 className="text-xl font-semibold mb-2">🎓 Governance & Accreditation</h3>
              <ul className="mb-4 list-disc list-inside">
                <li>Chancellor: The Lieutenant Governor of Jammu & Kashmir</li>
                <li>Vice-Chancellor: Prof. Shakil Ahmad Romshoo</li>
                <li>Executive Council: Includes VCs of Jammu, Kashmir and Baba Ghulam Shah Badshah Universities</li>
                <li>Accreditations: NAAC Grade B+, UGC recognition (Sections 2(f), 12(b)), AICTE approval for technical programs, INC approval for nursing, member of AIU</li>
              </ul>
              <h3 className="text-xl font-semibold mb-2">📐 Campus & Location</h3>
              <ul className="mb-4 list-disc list-inside">
                <li>Area: Spread over ~205 acres, combining peaceful rural scenery with modern infrastructure</li>
                <li>Geography: By the Jhelum River with Himalayan views and nearby almond orchards</li>
                <li>Facilities:
                  <ul className="list-disc list-inside ml-4">
                    <li>Academic blocks, state-of-the-art labs, Rumi Library (~50,000 books + journals), high-speed Wi-Fi/computer labs</li>
                    <li>Hostels, cafeteria, bank/ATM, medical services, sports grounds, guest house</li>
                    <li>Community radio station (FM 91.2 MHz), athletic track, biodiversity park & solar park underway</li>
                  </ul>
                </li>
              </ul>
              <h3 className="text-xl font-semibold mb-2">🏫 Schools & Academic Programs</h3>
              <div className="mb-4">
                <strong>School of Technology & Engineering</strong>
                <ul className="list-disc list-inside ml-4">
                  <li>UG: B.Tech in Civil, Mechanical, Electrical, ECE, CSE, Food Tech; Diplomas</li>
                  <li>PG: M.Tech (Food Tech), MCA, M.Sc (IT, Food Tech)</li>
                  <li>Research: PhD in CS, Mech, ECE, EE, Food Tech</li>
                </ul>
                <strong>School of Business Studies</strong>
                <ul className="list-disc list-inside ml-4">
                  <li>UG: BBA, Integrated MBA</li>
                  <li>PG: MBA (specializations: Marketing, HR, Finance, IT, Tourism, International Business)</li>
                  <li>Research: PhD in Business Studies, Economics</li>
                </ul>
                <strong>School of Humanities & Social Sciences</strong>
                <ul className="list-disc list-inside ml-4">
                  <li>UG: BA(Hons) English (aligned with NEP 2020, 4-year)</li>
                  <li>PG: M.A. in Arabic, Islamic Studies, English, Journalism & Mass Communication, International Relations (Peace & Conflict)</li>
                  <li>Research: PhD in English, Arabic, Islamic Studies, Journalism, Area Studies (West Himalayan Cultures)</li>
                </ul>
                <strong>School of Sciences</strong>
                <ul className="list-disc list-inside ml-4">
                  <li>UG: B.Sc.(Hons.) in Physics, Chemistry, Mathematics, Food Technology, IT, Actuarial & Financial Mathematics</li>
                  <li>PG: M.Sc in Physics, Chemistry, Statistics</li>
                  <li>Research: PhD in Chemistry</li>
                </ul>
                <strong>School of Health Sciences</strong>
                <ul className="list-disc list-inside ml-4">
                  <li>UG: B.Sc. Nursing (approved by INC)</li>
                </ul>
              </div>
              <h3 className="text-xl font-semibold mb-2">🔍 Admission & Fees</h3>
              <ul className="mb-4 list-disc list-inside">
                <li>UG Admissions: via CUET UG (except Nursing via JK BOPEE); eligibility 45–55% in 10+2</li>
                <li>Fees (BSc): ₹120,000–280,000 total tuition plus ₹2,200 admission + ₹2,000 security deposit</li>
                <li>PG & PhD: Fees vary; refer to IUST portal for details</li>
              </ul>
              <h3 className="text-xl font-semibold mb-2">🔬 Research & Innovation</h3>
              <ul className="mb-4 list-disc list-inside">
                <li>Centers: Design Innovation Centre, FPTC (Food Processing & Training Centre)</li>
                <li>External Funding: Grants from DST and other agencies; recent recruitment in DST-PURSE project for chronic disease research</li>
                <li>Collaborations: MOUs with Delhi University, University of Kashmir, TUFS (Japan), Jamia Hamdard, Shiv Nadar, SKUAST, others</li>
              </ul>
              <h3 className="text-xl font-semibold mb-2">🌍 Outreach & Community Engagement</h3>
              <ul className="mb-4 list-disc list-inside">
                <li>Student/community initiatives: ROAM tutoring, Pesh Kadam radio for youth, health camps, seed/farming workshops</li>
                <li>Open Days & Fests: Regular events—open day (Nov 7), Business Fest, Book/Cultural/Food festivals</li>
              </ul>
              <h3 className="text-xl font-semibold mb-2">🎯 Placements & Alumni</h3>
              <ul className="mb-4 list-disc list-inside">
                <li>Placement cell organizes campus drives; students placed in Wipro, TCS, Google, InfraTech etc. with average packages ~₹5.4 LPA for BSc</li>
                <li>Reddit reviews note variable placement exposure especially for engineering; campus environment supportive if self-driven</li>
              </ul>
              <h3 className="text-xl font-semibold mb-2">📝 Highlights & Recent Updates</h3>
              <ul className="mb-4 list-disc list-inside">
                <li>Licensed community radio station at FM 91.2 MHz (Jan 2025)</li>
                <li>International standard synthetic athletic track completed</li>
                <li>Ongoing infrastructure expansions: solar park, biodiversity park, new HVAC systems</li>
              </ul>
              <h3 className="text-xl font-semibold mb-2">🧭 Conclusion</h3>
              <p>
                IUST offers a vibrant blend of academic rigour, modern infrastructure, extensive research opportunities, and cultural-community synergy, set in a serene Himalayan environment. It's well-suited for students ready to be proactive in academics, research, or co‑curricular engagement. Ideal especially for local and regional aspirants looking for quality technical, scientific, humanities, or business education with reasonable investment.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-6">
              {stats.map((stat, index) => (
                <motion.div 
                  key={index} 
                  className="bg-gray-50 p-4 rounded-lg text-center"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: index * 0.1 }}
                >
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary-500 text-white mb-3">
                    {stat.icon}
                  </div>
                  <h3 className="text-2xl font-bold text-secondary-500">{stat.count}</h3>
                  <p className="text-gray-600">{stat.label}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;