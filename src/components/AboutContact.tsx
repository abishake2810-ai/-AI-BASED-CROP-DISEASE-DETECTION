import { useState } from 'react';
import type { FormEvent } from 'react';
import { CheckCircle2, Mail, Send, Sprout } from 'lucide-react';
import { SafeImage } from './SafeImage';

interface AboutContactProps {
  focusSection?: 'about' | 'contact';
}

export function AboutContact({ focusSection = 'about' }: AboutContactProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedAt, setSubmittedAt] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmittedAt('');

    if (name.trim().length < 2) {
      setError('Please enter your name (at least 2 characters).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (message.trim().length < 10) {
      setError('Please enter a message of at least 10 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          message: message.trim(),
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        submission?: { submittedAt: string };
      };
      if (!res.ok) {
        setError(data.error || 'Unable to send your message right now.');
        return;
      }
      setSubmittedAt(data.submission?.submittedAt || new Date().toISOString());
      setName('');
      setEmail('');
      setMessage('');
    } catch {
      setError('Network error while submitting your inquiry. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-14">
      {/* About Us Section */}
      {focusSection === 'about' && (
        <section className="space-y-10">
          <div className="border-b border-[#DCE6D5] pb-6">
            <p className="text-xs font-medium text-[#15803D]">
              B.Tech Artificial Intelligence & Data Science Capstone
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#14261A] tracking-tight mt-1 text-balance">
              About AgroGuard AI
            </h1>
            <p className="mt-2 text-sm sm:text-base text-[#35523D] max-w-3xl leading-relaxed">
              An AI-powered agricultural intelligence platform designed to help smallholder and commercial farmers identify leaf diseases early, understand plant pathology clearly, and receive weather-linked outbreak warnings.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#14261A]">
                  Why Crop Disease Detection Matters
                </h2>
                <p className="mt-2 text-sm sm:text-base text-[#35523D] leading-relaxed">
                  Plant diseases account for severe global harvest losses every season. In rural farming regions, limited access to plant pathologists often delays diagnosis until fungal or bacterial infections spread across entire fields—forcing costly, late-stage chemical interventions.
                </p>
              </div>

              <div>
                <h2 className="font-display text-2xl font-bold text-[#14261A]">
                  How Artificial Intelligence Helps Farmers
                </h2>
                <p className="mt-2 text-sm sm:text-base text-[#35523D] leading-relaxed">
                  Modern computer vision and Convolutional Neural Network (CNN) architectures trained on curated botanical datasets like PlantVillage analyze subtle color gradients, lesion borders, and leaf venation anomalies directly from smartphone photographs.
                </p>
              </div>

              <div className="bg-[#FEFCE8] border border-[#EFE6A5] rounded-xl p-5">
                <h3 className="text-sm font-bold text-[#14261A]">
                  How Early Identification Reduces Crop Losses
                </h3>
                <p className="mt-1.5 text-sm text-[#46401E] leading-relaxed">
                  Detecting blight, blast, or mildew during the initial 48-hour lesion window lets farmers isolate infected leaves, adjust irrigation timing, and apply targeted biological or protectant treatments—preserving yield while cutting unnecessary pesticide runoff.
                </p>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-2xl overflow-hidden border border-[#DCE6D5] bg-white">
                <SafeImage
                  src="/src/assets/images/about_precision_agri_1796100031439.jpg"
                  alt="Agronomist examining crop foliage in the field"
                  className="w-full aspect-[4/3] object-cover"
                />
                <div className="p-5 bg-[#F2F7EE] border-t border-[#DCE6D5]">
                  <div className="text-xs font-semibold text-[#15803D]">Field-First Design</div>
                  <p className="mt-1 text-xs text-[#35523D] leading-relaxed">
                    Built for readable diagnostics, mobile field scouting, and clear preventive guidance across Tomato, Potato, Rice, Maize, Cotton, Apple, and Grape crops.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Project Objectives */}
          <div className="space-y-5">
            <h2 className="font-display text-2xl font-bold text-[#14261A]">
              Core Project Objectives & Architecture
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                {
                  num: '01.',
                  title: 'Rapid Leaf Screening',
                  desc: 'Enable instant image upload, preprocessing, and automated healthy vs. diseased classification with confidence scoring.',
                },
                {
                  num: '02.',
                  title: 'Actionable Pathology',
                  desc: 'Present structured symptoms, causes, severity levels, and both preventive and treatment workflows for farmers.',
                },
                {
                  num: '03.',
                  title: 'Early Warning Engine',
                  desc: 'Correlate live temperature, humidity, and rainfall readings with detected pathogens to issue High, Medium, and Low risk alerts.',
                },
                {
                  num: '04.',
                  title: 'Persistent Farm History',
                  desc: 'Maintain an auditable record of crop plots, scanned leaf thumbnails, confidence metrics, and seasonal health trends.',
                },
              ].map((obj) => (
                <div
                  key={obj.num}
                  className="bg-white border border-[#DCE6D5] rounded-xl p-5 space-y-2"
                >
                  <div className="font-mono text-sm font-bold text-[#15803D]">{obj.num}</div>
                  <h3 className="font-display text-lg font-bold text-[#14261A]">{obj.title}</h3>
                  <p className="text-sm text-[#35523D] leading-relaxed">{obj.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Contact Us Section */}
      <section
        id="contact-section"
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pt-4 border-t border-[#DCE6D5]"
      >
        <div className="lg:col-span-5 space-y-4">
          <p className="text-xs font-medium text-[#15803D]">Farmer Support & Project Inquiries</p>
          <h2 className="font-display text-3xl font-bold text-[#14261A] tracking-tight">
            Contact Us
          </h2>
          <p className="text-sm sm:text-base text-[#35523D] leading-relaxed">
            Have questions about crop disease results, agricultural partnerships, or our AI & Data Science research methodology? Send us a message and our team will respond promptly.
          </p>

          <div className="bg-[#F2F7EE] border border-[#DCE6D5] rounded-xl p-5 space-y-3">
            <div className="flex items-center gap-2.5 text-sm font-semibold text-[#14261A]">
              <Sprout className="w-4 h-4 text-[#15803D]" aria-hidden="true" />
              <span>AgroGuard Agricultural AI Lab</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-[#35523D]">
              <Mail className="w-4 h-4 text-[#15803D]" aria-hidden="true" />
              <span>Department of Artificial Intelligence & Data Science</span>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-white border border-[#DCE6D5] rounded-xl p-6 sm:p-8 space-y-5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="contact-name"
                className="block text-xs font-semibold text-[#35523D] mb-1.5"
              >
                Full Name
              </label>
              <input
                id="contact-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                required
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAFDF7] border border-[#DCE6D5] rounded-lg text-[#14261A] focus:outline-none focus:border-[#15803D]"
              />
            </div>

            <div>
              <label
                htmlFor="contact-email"
                className="block text-xs font-semibold text-[#35523D] mb-1.5"
              >
                Email Address
              </label>
              <input
                id="contact-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="farmer@example.com"
                required
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAFDF7] border border-[#DCE6D5] rounded-lg text-[#14261A] focus:outline-none focus:border-[#15803D]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="contact-message"
              className="block text-xs font-semibold text-[#35523D] mb-1.5"
            >
              Message
            </label>
            <textarea
              id="contact-message"
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Describe your crop, field question, or project inquiry..."
              required
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAFDF7] border border-[#DCE6D5] rounded-lg text-[#14261A] focus:outline-none focus:border-[#15803D]"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="p-3.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#991B1B]"
            >
              {error}
            </div>
          )}

          {submittedAt && (
            <div className="p-4 rounded-lg bg-[#F0FDF4] border border-[#BBF7D0] text-sm text-[#166534] flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>
                Thank you. Your message has been recorded ({new Date(submittedAt).toLocaleTimeString()}).
              </span>
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold disabled:opacity-50 transition-colors cursor-pointer"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
              <span>{submitting ? 'Sending...' : 'Submit Message'}</span>
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
