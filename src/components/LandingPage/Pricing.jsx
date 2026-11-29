// src/components/LandingPage/Pricing.jsx

/**
 * @file Pricing.jsx
 * @description Renders the pricing section of the landing page, displaying different subscription tiers.
 * @highlight This component displays the pricing plans in a clean, two-tier card layout.
 *
 * This component features:
 * - A clear two-tier pricing structure (e.g., Free and Premium).
 * - A card-based design that highlights the features of each plan.
 * - A "popular" flag to draw attention to a specific tier.
 * - Call-to-action buttons that navigate the user to the registration page.
 * - A responsive layout that adapts to different screen sizes.
 *
 */

// ----------------------------------------------------------------
// Import Dependencies
// ----------------------------------------------------------------

import React from "react";
import { useNavigate } from "react-router-dom";
import { FaCheck, FaArrowRight } from "react-icons/fa";

// ----------------------------------------------------------------
// Pricing Data
// ----------------------------------------------------------------

const pricingTiers = [
  {
    name: "Free",
    price: "$0",
    period: "",
    description: "Perfect for getting started with AI-powered education",
    features: [
      "Limited Chat Requests",
      "Limited Courses",
      "Limited Collaborations",
      "Curriculum Alignment",
      "PDF Export",
      "Generate Solution Keys",
      "Instant Desmos Graphing"
    ],
    buttonText: "Get Started Free",
    buttonVariant: "secondary",
    popular: false
  },
  {
    name: "Premium",
    price: "Coming Soon",
    period: "",
    description: "Unlock the full power of Orqa for serious educators",
    features: [
      "Free Features",
      "Unlimited Chat Requests",
      "Unlimited Courses",
      "Unlimited Collaborations",
      "Automatic Grading",
      "Lesson Plan & Rubric Generation",
      "Priority Support"
    ],
    buttonText: "Get Notified",
    buttonVariant: "primary",
    popular: true
  }
];

// ----------------------------------------------------------------
// Component Definition
// ----------------------------------------------------------------

export default function Pricing() {
  const navigate = useNavigate();

  return (
    <section className="py-20 bg-grid-light" id="pricing">
      <div className="container mx-auto max-w-7xl px-6">
        
        {/* Section Header */}
        <div className="text-center mb-16">
          <p className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-2 font-sansation">
            PRICING
          </p>
          <h2 className="text-3xl md:text-4xl font-bold mb-4 text-gray-900 font-sansation">
            Choose the right plan for you
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto font-light font-sansation-light">
            Start free and upgrade when you're ready to unlock more powerful features
          </p>
        </div>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto fade-out-edges">
          {pricingTiers.map((tier, index) => (
            <div
              key={tier.name}
              className={`relative bg-white rounded-2xl shadow-lg border-2 p-8 flex flex-col z-10 max-w-[500px] mx-auto ${
                tier.popular 
                  ? 'border-purple-500 shadow-purple-100' // Highlight the popular tier
                  : 'border-gray-200'
              }`}
            >
              {/* Plan Name and Price */}
              <div className="text-center mb-8">
                <h3 className="text-2xl font-bold text-gray-900 mb-2 font-sansation">
                  {tier.name}
                </h3>
                <div className="mb-4">
                  <span className="text-4xl font-bold text-gray-900 font-sansation">
                    {tier.price}
                  </span>
                  {tier.period && (
                    <span className="text-gray-600 ml-2 font-light font-sansation-light">
                      {tier.period}
                    </span>
                  )}
                </div>
                <p className="text-gray-600 font-light font-sansation-light">
                  {tier.description}
                </p>
              </div>

              {/* Features List */}
              <div className="mb-8 flex-grow">
                <ul className="space-y-4">
                  {tier.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-start gap-3">
                      <FaCheck className="text-purple-600 mt-1 flex-shrink-0" />
                      <span className="text-gray-700 font-light font-sansation-light">
                        {feature}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Call-to-Action Button */}
              <button
                onClick={() => navigate(tier.name === 'Free' ? '/register' : '/register')}
                className={`w-full py-4 px-6 rounded-lg font-semibold transition-colors duration-200 flex items-center justify-center gap-2 mt-auto font-sansation ${
                  tier.buttonVariant === 'primary'
                    ? 'bg-purple-600 text-white hover:bg-purple-700 shadow-lg hover:shadow-xl'
                    : 'bg-gray-100 text-gray-900 hover:bg-gray-200'
                }`}
              >
                {tier.buttonText}
                <FaArrowRight className="text-sm" />
              </button>
            </div>
          ))}
        </div>

        {/* Bottom Note */}
        <div className="text-center mt-12">
          <p className="text-gray-600 font-light font-sansation-light">
            No hidden fees. Cancel anytime.
          </p>
        </div>

      </div>
    </section>
  );
}
