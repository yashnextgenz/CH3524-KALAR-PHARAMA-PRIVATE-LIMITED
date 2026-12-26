"use client";

import React, { useState } from "react";
import { COMPANY } from "@/data/company";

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

  // The site has no mail server, so the inquiry is handed to the visitor's own
  // email app (or WhatsApp) with everything filled in.
  const body = [
    `Name: ${formData.name}`,
    ...(formData.organization
      ? [`Organization: ${formData.organization}`]
      : []),
    `Email: ${formData.email}`,
    `Phone: ${formData.phone}`,
    `Category: ${formData.inquiryType}`,
    "",
    formData.message,
  ]
    .join("\n");
  const mailto = `mailto:${COMPANY.contact.email}?subject=${encodeURIComponent(
    `Inquiry: ${formData.inquiryType}`
  )}&body=${encodeURIComponent(body)}`;
  const whatsapp = `${COMPANY.contact.whatsappHref.split("?")[0]}?text=${encodeURIComponent(body)}`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    window.location.href = mailto;
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div
        role="status"
      >
        <h2 className="t-title text-midnight">
          Your inquiry is ready to send.
        </h2>
        <p className="mt-3 max-w-lg text-base leading-relaxed text-[#181A1C]/75">
          We opened it in your email app, addressed to {COMPANY.contact.email}.
          Press send there to reach us. If nothing opened, use one of these
          instead.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a
            href={mailto}
            className="btn btn-midnight"
          >
            Open email again
          </a>
          <a
            href={whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-line"
          >
            Send on WhatsApp
          </a>
        </div>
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
          className="link mt-8 text-midnight"
        >
          Start another inquiry
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-9"
    >
      <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
        <div>
          <label
            htmlFor="name"
            className="block font-medium text-ink/80"
          >
            Full name *
          </label>
          <input
            id="name"
            name="name"
            autoComplete="name"
            type="text"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="Your name"
            className="field"
          />
        </div>

        <div>
          <label
            htmlFor="organization"
            className="block font-medium text-ink/80"
          >
            Organization or hospital
          </label>
          <input
            id="organization"
            name="organization"
            autoComplete="organization"
            type="text"
            value={formData.organization}
            onChange={(e) =>
              setFormData({ ...formData, organization: e.target.value })
            }
            placeholder="Company or institution"
            className="field"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
        <div>
          <label
            htmlFor="email"
            className="block font-medium text-ink/80"
          >
            Email address *
          </label>
          <input
            id="email"
            name="email"
            autoComplete="email"
            spellCheck={false}
            type="email"
            required
            value={formData.email}
            onChange={(e) =>
              setFormData({ ...formData, email: e.target.value })
            }
            placeholder="name@company.com"
            className="field"
          />
        </div>

        <div>
          <label
            htmlFor="phone"
            className="block font-medium text-ink/80"
          >
            Phone number *
          </label>
          <input
            id="phone"
            name="phone"
            autoComplete="tel"
            type="tel"
            required
            value={formData.phone}
            onChange={(e) =>
              setFormData({ ...formData, phone: e.target.value })
            }
            placeholder="+91 …"
            className="field"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="inquiryType"
          className="block font-medium text-ink/80"
        >
          Inquiry category
        </label>
        <select
          id="inquiryType"
          name="inquiryType"
          value={formData.inquiryType}
          onChange={(e) =>
            setFormData({ ...formData, inquiryType: e.target.value })
          }
          className="field"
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
          className="block font-medium text-ink/80"
        >
          Message *
        </label>
        <textarea
          id="message"
          name="message"
          rows={4}
          required
          value={formData.message}
          onChange={(e) =>
            setFormData({ ...formData, message: e.target.value })
          }
          placeholder="Share your requirements…"
          className="field"
        />
      </div>

      <button
        type="submit"
        className="btn btn-midnight w-full sm:w-auto"
      >
        Send inquiry by email
      </button>
    </form>
  );
}
