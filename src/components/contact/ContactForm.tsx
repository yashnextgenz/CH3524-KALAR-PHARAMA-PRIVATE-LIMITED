"use client";

import React, { useState } from "react";
import { ArrowRight, Check } from "lucide-react";

export function ContactForm() {
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    organization: "",
    email: "",
    phone: "",
    inquiryType: "Pharmaceutical Distribution / Stockist",
    message: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="border border-[#E7E6E0] bg-[#FFFFFF] p-10">
        <div className="flex h-10 w-10 items-center justify-center border border-[#192B45] text-[#192B45]">
          <Check className="h-5 w-5" />
        </div>
        <h3 className="mt-6 font-editorial text-3xl text-[#181A1C]">
          Thank you for reaching out.
        </h3>
        <p className="mt-3 text-sm leading-relaxed text-[#181A1C]/70">
          Your inquiry has been prepared. For immediate correspondence, please
          email{" "}
          <a
            href="mailto:admin@kalarpharma.com"
            className="underline text-[#192B45]"
          >
            admin@kalarpharma.com
          </a>
          .
        </p>
        <button
          type="button"
          onClick={() => {
            setSubmitted(false);
            setFormData({
              name: "",
              organization: "",
              email: "",
              phone: "",
              inquiryType: "Pharmaceutical Distribution / Stockist",
              message: "",
            });
          }}
          className="mt-8 border-b border-[#181A1C] pb-1 text-xs font-semibold tracking-[0.18em] text-[#181A1C] uppercase"
        >
          Send Another Inquiry
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-8 border border-[#E7E6E0] bg-[#FFFFFF] p-8 sm:p-12"
    >
      <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
        <div>
          <label
            htmlFor="name"
            className="block text-[11px] font-medium tracking-[0.18em] text-[#181A1C]/60 uppercase"
          >
            Full Name *
          </label>
          <input
            id="name"
            type="text"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="Your name"
            className="mt-2 w-full border-b border-[#E7E6E0] bg-transparent py-3 text-sm text-[#181A1C] outline-none transition-colors focus:border-[#192B45]"
          />
        </div>

        <div>
          <label
            htmlFor="organization"
            className="block text-[11px] font-medium tracking-[0.18em] text-[#181A1C]/60 uppercase"
          >
            Organization / Hospital
          </label>
          <input
            id="organization"
            type="text"
            value={formData.organization}
            onChange={(e) =>
              setFormData({ ...formData, organization: e.target.value })
            }
            placeholder="Company or institution"
            className="mt-2 w-full border-b border-[#E7E6E0] bg-transparent py-3 text-sm text-[#181A1C] outline-none transition-colors focus:border-[#192B45]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
        <div>
          <label
            htmlFor="email"
            className="block text-[11px] font-medium tracking-[0.18em] text-[#181A1C]/60 uppercase"
          >
            Email Address *
          </label>
          <input
            id="email"
            type="email"
            required
            value={formData.email}
            onChange={(e) =>
              setFormData({ ...formData, email: e.target.value })
            }
            placeholder="name@company.com"
            className="mt-2 w-full border-b border-[#E7E6E0] bg-transparent py-3 text-sm text-[#181A1C] outline-none transition-colors focus:border-[#192B45]"
          />
        </div>

        <div>
          <label
            htmlFor="phone"
            className="block text-[11px] font-medium tracking-[0.18em] text-[#181A1C]/60 uppercase"
          >
            Phone Number *
          </label>
          <input
            id="phone"
            type="tel"
            required
            value={formData.phone}
            onChange={(e) =>
              setFormData({ ...formData, phone: e.target.value })
            }
            placeholder="+91 ..."
            className="mt-2 w-full border-b border-[#E7E6E0] bg-transparent py-3 text-sm text-[#181A1C] outline-none transition-colors focus:border-[#192B45]"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="inquiryType"
          className="block text-[11px] font-medium tracking-[0.18em] text-[#181A1C]/60 uppercase"
        >
          Inquiry Category
        </label>
        <select
          id="inquiryType"
          value={formData.inquiryType}
          onChange={(e) =>
            setFormData({ ...formData, inquiryType: e.target.value })
          }
          className="mt-2 w-full border-b border-[#E7E6E0] bg-transparent py-3 text-sm text-[#181A1C] outline-none transition-colors focus:border-[#192B45]"
        >
          <option>Pharmaceutical Distribution / Stockist</option>
          <option>Direct CFA / Wholesale Fulfilment</option>
          <option>Third-Party Formulations</option>
          <option>Hospital / Institutional Supply</option>
          <option>General Corporate Inquiry</option>
        </select>
      </div>

      <div>
        <label
          htmlFor="message"
          className="block text-[11px] font-medium tracking-[0.18em] text-[#181A1C]/60 uppercase"
        >
          Message *
        </label>
        <textarea
          id="message"
          rows={4}
          required
          value={formData.message}
          onChange={(e) =>
            setFormData({ ...formData, message: e.target.value })
          }
          placeholder="Share your requirements..."
          className="mt-2 w-full border-b border-[#E7E6E0] bg-transparent py-3 text-sm text-[#181A1C] outline-none transition-colors focus:border-[#192B45]"
        />
      </div>

      <button
        type="submit"
        className="editorial-link inline-flex items-center gap-3 border-b border-[#181A1C] pb-2 text-xs font-semibold tracking-[0.2em] text-[#181A1C] uppercase transition-colors hover:border-[#3158A5] hover:text-[#3158A5]"
      >
        <span>Submit Inquiry</span>
        <ArrowRight className="h-4 w-4" />
      </button>
    </form>
  );
}
