import { Link } from 'react-router-dom';
import { FiHeart, FiShield, FiClock, FiActivity, FiArrowRight, FiPhone, FiMail, FiMapPin, FiStar, FiChevronDown, FiPlus, FiMinus } from 'react-icons/fi';
import { DOCTORS, TESTIMONIALS, FAQS } from '../utils/mockData';
import { useState } from 'react';
import Avatar from '../components/ui/Avatar';

export default function LandingPage() {
  const [activeFaq, setActiveFaq] = useState(null);

  const toggleFaq = (index) => {
    setActiveFaq(activeFaq === index ? null : index);
  };

  const featuredDoctors = DOCTORS.slice(0, 4);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200">
      {/* Header */}
      <header className="h-18 flex items-center justify-between px-6 md:px-12 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 sticky top-0 z-50">
        <Link to="/" className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-md">
            <FiHeart className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="font-bold text-slate-900 dark:text-white text-base leading-tight">MediCare</p>
            <p className="text-[9px] text-slate-400 uppercase tracking-widest">Medical Centre</p>
          </div>
        </Link>
        <nav className="hidden md:flex items-center gap-8 text-sm font-semibold">
          <a href="#features" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Features</a>
          <a href="#about" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">About</a>
          <a href="#doctors" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Our Doctors</a>
          <a href="#faqs" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">FAQs</a>
          <a href="#contact" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Contact</a>
        </nav>
        <div className="flex items-center gap-3">
          <Link to="/login" className="btn-secondary text-sm px-4 py-2">Sign In</Link>
          <Link to="/register" className="btn-primary text-sm px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 border-none shadow-md">Register</Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative py-20 md:py-32 overflow-hidden px-6 md:px-12 max-w-7xl mx-auto flex flex-col md:flex-row items-center gap-12">
        <div className="flex-1 space-y-6 text-center md:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 text-xs font-semibold">
            <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
            Leading Healthcare Solution
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold text-slate-900 dark:text-white leading-tight">
            Your Health Is Our <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Top Priority</span>
          </h1>
          <p className="text-lg text-slate-500 dark:text-slate-400 max-w-lg mx-auto md:mx-0">
            Access world-class medical services, top-tier certified doctors, and instant digital prescriptions. Book an appointment today and experience modern, seamless care.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
            <Link to="/register" className="btn-primary px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 border-none shadow-lg text-base">
              Get Started Now <FiArrowRight className="w-5 h-5" />
            </Link>
            <a href="#doctors" className="btn-secondary px-8 py-3 border border-slate-200 dark:border-slate-800 text-base">
              Find Doctors
            </a>
          </div>
        </div>

        <div className="flex-1 w-full relative flex justify-center">
          <div className="absolute inset-0 bg-blue-500/20 dark:bg-blue-500/10 blur-3xl rounded-full w-72 h-72 m-auto" />
          <div className="relative card p-6 w-full max-w-md border-slate-200/80 dark:border-slate-800/80 bg-white/70 dark:bg-slate-900/70 backdrop-blur-md shadow-2xl flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                🩺
              </div>
              <div>
                <p className="font-semibold text-slate-900 dark:text-white text-sm">Quick Appointment booking</p>
                <p className="text-xs text-slate-500">Takes less than a minute</p>
              </div>
            </div>
            <hr className="border-slate-100 dark:border-slate-800" />
            <div className="space-y-3">
              <div>
                <label className="text-[10px] uppercase font-bold text-slate-400">Choose Department</label>
                <div className="text-sm p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 mt-1 dark:bg-slate-950">Cardiology</div>
              </div>
              <div>
                <label className="text-[10px] uppercase font-bold text-slate-400">Choose Doctor</label>
                <div className="text-sm p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 mt-1 dark:bg-slate-950">Dr. James Wilson</div>
              </div>
              <Link to="/register" className="btn-primary w-full text-center py-2.5 mt-2 bg-blue-600 hover:bg-blue-700">
                Book Appointment
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-white dark:bg-slate-900 border-y border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="text-center space-y-4 max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Smart Healthcare Features</h2>
            <p className="text-slate-500 dark:text-slate-400">
              Designed to make the clinic and hospital administration transparent, fast, and simple for patients and medical staff alike.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[
              { icon: FiHeart, title: 'Expert Doctors', desc: 'Consult certified medical practitioners with years of clinical expertise.', color: 'blue' },
              { icon: FiClock, title: 'Instant Scheduling', desc: 'Book, cancel, or reschedule appointments within seconds online.', color: 'emerald' },
              { icon: FiActivity, title: 'Digital Prescriptions', desc: 'Access and download prescriptions and lab reports as PDFs anytime.', color: 'purple' },
              { icon: FiShield, title: 'Secure & Private', desc: 'HIPAA-compliant and encrypted health records for maximum privacy.', color: 'orange' }
            ].map((f, i) => (
              <div key={i} className="card p-6 border-slate-100 dark:border-slate-800 hover:-translate-y-1 transition-all">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4
                  ${f.color === 'blue' ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400'
                  : f.color === 'emerald' ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400'
                  : f.color === 'purple' ? 'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400'
                  : 'bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400'}`}>
                  <f.icon className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">{f.title}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-20 px-6 md:px-12 max-w-7xl mx-auto flex flex-col md:flex-row items-center gap-16">
        <div className="flex-1 space-y-6">
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Providing Exceptional Care Since 2012</h2>
          <p className="text-slate-500 dark:text-slate-400 leading-relaxed">
            MediCare Medical Centre is dedicated to the highest standards of safety, quality, and medical care. Our hospital operates with advanced diagnostics, custom operation theaters, state-of-the-art emergency rooms, and a stellar medical staff team.
          </p>
          <div className="grid grid-cols-2 gap-6 pt-4">
            <div className="space-y-1 border-l-4 border-blue-500 pl-4">
              <p className="text-3xl font-extrabold text-slate-900 dark:text-white">99%</p>
              <p className="text-sm text-slate-500">Patient Satisfaction</p>
            </div>
            <div className="space-y-1 border-l-4 border-indigo-500 pl-4">
              <p className="text-3xl font-extrabold text-slate-900 dark:text-white">15k+</p>
              <p className="text-sm text-slate-500">Successful Operations</p>
            </div>
            <div className="space-y-1 border-l-4 border-emerald-500 pl-4">
              <p className="text-3xl font-extrabold text-slate-900 dark:text-white">50+</p>
              <p className="text-sm text-slate-500">Expert Specialists</p>
            </div>
            <div className="space-y-1 border-l-4 border-orange-500 pl-4">
              <p className="text-3xl font-extrabold text-slate-900 dark:text-white">24/7</p>
              <p className="text-sm text-slate-500">Emergency Services</p>
            </div>
          </div>
        </div>
        <div className="flex-1 w-full flex justify-center">
          <div className="card p-4 bg-white dark:bg-slate-900 max-w-md w-full relative">
            <div className="absolute -top-3 -left-3 bg-blue-600 text-white font-bold text-xs px-3 py-1.5 rounded-lg shadow-md z-10">
              ESTABLISHED 2012
            </div>
            <div className="aspect-[4/3] rounded-lg bg-gradient-to-br from-blue-100 to-indigo-100 dark:from-slate-800 dark:to-slate-700 flex items-center justify-center text-6xl shadow-inner">
              🏢
            </div>
            <div className="mt-4 flex items-center justify-between">
              <div>
                <p className="font-semibold text-slate-900 dark:text-white">MediCare Hospital Main Block</p>
                <p className="text-xs text-slate-500">500 Beds • 12 Departments</p>
              </div>
              <span className="badge badge-blue">Main Facility</span>
            </div>
          </div>
        </div>
      </section>

      {/* Our Doctors Section */}
      <section id="doctors" className="py-20 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-16 gap-4">
            <div className="space-y-4 max-w-xl">
              <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Meet Our Specialists</h2>
              <p className="text-slate-500 dark:text-slate-400">
                Highly qualified professionals dedicated to restoring health and well-being.
              </p>
            </div>
            <Link to="/register" className="btn-outline">View All Doctors <FiArrowRight /></Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
            {featuredDoctors.map(doc => (
              <div key={doc.id} className="card overflow-hidden hover:shadow-xl transition-all">
                <div className="aspect-[5/4] bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-4xl relative">
                  👨‍⚕️
                </div>
                <div className="p-5 space-y-2">
                  <p className="font-bold text-slate-900 dark:text-white text-base">{doc.name}</p>
                  <p className="text-xs text-blue-600 font-semibold uppercase tracking-wider">{doc.specialization}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{doc.education}</p>
                  <hr className="border-slate-100 dark:border-slate-800 my-2" />
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400">Exp: {doc.experience} years</span>
                    <span className="font-bold text-slate-900 dark:text-white">${doc.consultationFee} Fee</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 px-6 md:px-12 max-w-7xl mx-auto">
        <div className="text-center space-y-4 max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white">What Our Patients Say</h2>
          <p className="text-slate-500 dark:text-slate-400">
            Real feedback from individuals who received care at Medicare.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {TESTIMONIALS.slice(0, 3).map(t => (
            <div key={t.id} className="card p-6 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center gap-1">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <FiStar key={i} className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                  ))}
                </div>
                <p className="text-sm italic text-slate-600 dark:text-slate-400 leading-relaxed">
                  "{t.text}"
                </p>
              </div>
              <div className="flex items-center gap-3 mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
                <Avatar name={t.name} size="sm" />
                <div>
                  <p className="font-bold text-sm text-slate-900 dark:text-white">{t.name}</p>
                  <p className="text-xs text-slate-400">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FAQs Section */}
      <section id="faqs" className="py-20 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
        <div className="max-w-4xl mx-auto px-6">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Frequently Asked Questions</h2>
            <p className="text-slate-500 dark:text-slate-400">
              Got questions? We have answers. Find general information regarding hospital visits and billing.
            </p>
          </div>
          <div className="space-y-4">
            {FAQS.map((faq, i) => (
              <div key={i} className="card overflow-hidden">
                <button
                  onClick={() => toggleFaq(i)}
                  className="w-full flex items-center justify-between p-5 text-left font-semibold text-slate-950 dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <span>{faq.q}</span>
                  {activeFaq === i ? <FiMinus className="w-4 h-4" /> : <FiPlus className="w-4 h-4" />}
                </button>
                {activeFaq === i && (
                  <div className="px-5 pb-5 pt-1 text-sm text-slate-500 dark:text-slate-400 leading-relaxed border-t border-slate-100 dark:border-slate-800">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-20 px-6 md:px-12 max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12">
        <div className="space-y-6">
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Get in Touch</h2>
          <p className="text-slate-500 dark:text-slate-400">
            Have an inquiry or need assistance? Reach out to our helpdesk team.
          </p>
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 text-blue-600 rounded-xl flex items-center justify-center flex-shrink-0">
                <FiPhone className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-slate-400">Emergency Phone</p>
                <p className="font-semibold text-slate-900 dark:text-white text-sm">+1 (555) 019-9999</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 rounded-xl flex items-center justify-center flex-shrink-0">
                <FiMail className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-slate-400">Email Address</p>
                <p className="font-semibold text-slate-900 dark:text-white text-sm">support@medicarehms.com</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 rounded-xl flex items-center justify-center flex-shrink-0">
                <FiMapPin className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-slate-400">Main Facility Location</p>
                <p className="font-semibold text-slate-900 dark:text-white text-sm">123 Healthcare Blvd, Medical District, NY</p>
              </div>
            </div>
          </div>
        </div>
        <div className="card p-8">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Send Us a Message</h3>
          <form className="space-y-4" onSubmit={e => e.preventDefault()}>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">First Name</label>
                <input type="text" placeholder="John" className="input" />
              </div>
              <div>
                <label className="label">Last Name</label>
                <input type="text" placeholder="Doe" className="input" />
              </div>
            </div>
            <div>
              <label className="label">Email Address</label>
              <input type="email" placeholder="john@example.com" className="input" />
            </div>
            <div>
              <label className="label">Message</label>
              <textarea placeholder="Write your message here..." rows={4} className="input" />
            </div>
            <button type="submit" className="btn-primary w-full py-2.5">
              Send Message
            </button>
          </form>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-12 px-6 md:px-12 border-t border-slate-800">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-3">
              <div className="w-9 h-9 bg-blue-600 rounded-lg flex items-center justify-center shadow-md">
                <FiHeart className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold text-white text-lg">MediCare</span>
            </Link>
            <p className="text-xs leading-relaxed text-slate-500">
              Modern state-of-the-art hospital management software tailored for seamless operations and outstanding clinical standards.
            </p>
          </div>
          <div>
            <h4 className="text-white font-semibold text-sm mb-4">Quick Links</h4>
            <ul className="space-y-2 text-xs">
              <li><a href="#features" className="hover:text-white transition-colors">Features</a></li>
              <li><a href="#about" className="hover:text-white transition-colors">About Us</a></li>
              <li><a href="#doctors" className="hover:text-white transition-colors">Our Specialists</a></li>
              <li><a href="#contact" className="hover:text-white transition-colors">Contact Support</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold text-sm mb-4">Departments</h4>
            <ul className="space-y-2 text-xs">
              <li>Cardiology</li>
              <li>Neurology</li>
              <li>Orthopedics</li>
              <li>Pediatrics</li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold text-sm mb-4">Newsletter</h4>
            <p className="text-xs text-slate-500 mb-3">Subscribe to get medical tips and general health updates.</p>
            <div className="flex gap-2">
              <input type="email" placeholder="Your email" className="input bg-slate-950 border-slate-800 text-white text-xs placeholder:text-slate-600 focus:ring-blue-500/20" />
              <button className="btn-primary text-xs py-2">Join</button>
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto pt-8 border-t border-slate-800 text-center text-xs text-slate-600">
          <p>© 2026 MediCare HMS. Built as a premium production-ready medical SaaS portfolio project.</p>
        </div>
      </footer>
    </div>
  );
}
