// src/components/LandingPage/FAQ.jsx

/**
 * @file FAQ.jsx
 * @description Renders the frequently asked questions (FAQ) section for the landing page.
 * @highlight This component displays a list of expandable questions and answers for the landing page.
 *
 * This component features:
 * - An interactive and accessible accordion-style interface.
 * - A predefined set of questions and answers about the Orqa platform.
 * - A clean and modern design that allows only one FAQ item to be open at a time.
 *
 */

// ----------------------------------------------------------------
// Import Dependencies
// ----------------------------------------------------------------

import React, { useState } from "react";
import { FaChevronDown, FaChevronUp } from "react-icons/fa";

// ----------------------------------------------------------------
// FAQ Data
// ----------------------------------------------------------------

const faqData = [
  {
    question: "How does AI question generation work?",
    answer: "Our AI analyzes curriculum standards and learning objectives to create relevant, age-appropriate questions. Simply input your topic or upload content, and our system generates multiple question formats including multiple choice and written response."
  },
  {
    question: "Is the content curriculum-aligned?",
    answer: "Yes! You can upload your curriculum or specific learning objectives, and our AI will generate questions that match your requirements. Plus, our chatbot assistant helps you fine-tune the content to perfectly align with your teaching style and student needs."
  },
  {
    question: "Can I customize the generated questions?",
    answer: "Absolutely! Every generated question can be edited, modified, or used as inspiration for your own questions. You have complete control over the final content that goes to your students."
  },
  {
    question: "How much time can I save using Orqa?",
    answer: "Teachers report saving 5-10 hours per week on tasks such as question generation, solution creation, and marking. What used to take hours of manual preparation now takes minutes with our AI-powered tools, allowing you to focus more on what matters most - teaching and connecting with your students."
  },
  {
    question: "Is my data secure and private?",
    answer: "Yes, we take data security seriously. All content is encrypted, we never share your materials with third parties, and you maintain full ownership of your created content. We're also FERPA compliant for educational privacy standards."
  },
  {
    question: "What subjects and grade levels are supported?",
    answer: "Orqa supports all subjects and grade levels - our AI can generate questions for any topic you teach. However, some features like interactive graphing and mathematical solution generation are specifically designed with math education in mind, making it particularly powerful for mathematics teachers."
  }
];

// ----------------------------------------------------------------
// FAQ Item Component
// ----------------------------------------------------------------

/**
 * Renders a single FAQ item, which includes the question and a collapsible answer.
 * @param {object} faq - The FAQ object containing the question and answer.
 * @param {boolean} isOpen - Whether the FAQ item is currently open.
 * @param {function} onToggle - The function to call when the item is clicked.
 */
function FAQItem({ faq, isOpen, onToggle }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <button
        className="w-full px-6 py-5 text-left flex items-center justify-between hover:bg-gray-50 transition-colors duration-200"
        onClick={onToggle}
      >
        <h3 className="text-lg font-semibold text-gray-900 pr-4 font-sansation">{faq.question}</h3>
        {/* Toggles between up and down chevron icons based on the open state */}
        {isOpen ? (
          <FaChevronUp className="w-5 h-5 text-purple-600 flex-shrink-0" />
        ) : (
          <FaChevronDown className="w-5 h-5 text-gray-400 flex-shrink-0" />
        )}
      </button>
      
      {/* Conditionally renders the answer if the item is open */}
      {isOpen && (
        <div className="px-6 pb-5">
          <div className="pt-2 border-t border-gray-100">
            <p className="text-gray-600 leading-relaxed mt-3 font-sansation-light">{faq.answer}</p>
          </div>
        </div>
      )}
    </div>
  );
}

// ----------------------------------------------------------------
// Main FAQ Component
// ----------------------------------------------------------------

export default function FAQ() {
  // State to keep track of which FAQ item is currently open.
  // `null` means no item is open.
  const [openFAQ, setOpenFAQ] = useState(null);

  /**
   * Toggles the visibility of an FAQ item.
   * If the clicked item is already open, it closes it. Otherwise, it opens the new item.
   * @param {number} index - The index of the FAQ item to toggle.
   */
  const toggleFAQ = (index) => {
    setOpenFAQ(openFAQ === index ? null : index);
  };

  return (
    <section className="px-4 py-20 bg-white" id="faq">
      <div className="container mx-auto max-w-7xl">

        {/* Section Header */}
        <div className="text-center mb-12">
          <p className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-2 font-sansation">FAQ</p>
          <h2 className="text-3xl md:text-4xl font-bold mb-4 text-gray-900 font-sansation">
            Get answers to common <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-blue-600">questions</span> about Orqa
          </h2>
        </div>

        {/* Renders the list of FAQ items */}
        <div className="max-w-4xl mx-auto space-y-4">
          {faqData.map((faq, index) => (
            <FAQItem
              key={index}
              faq={faq}
              isOpen={openFAQ === index}
              onToggle={() => toggleFAQ(index)}
            />
          ))}
        </div>

      </div>
    </section>
  );
}