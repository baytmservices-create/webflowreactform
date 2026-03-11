"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

const INSURANCE_TYPES = [
  { id: "general-liability", label: "General Liability", icon: "🛡️" },
  { id: "workers-comp", label: "Workers' Compensation", icon: "👷" },
  { id: "property", label: "Property", icon: "🏢" },
  { id: "commercial-auto", label: "Commercial Auto", icon: "🚗" },
];

const US_STATES = [
  "Alabama","Alaska","Arizona","Arkansas","California","Colorado","Connecticut",
  "Delaware","Florida","Georgia","Hawaii","Idaho","Illinois","Indiana","Iowa",
  "Kansas","Kentucky","Louisiana","Maine","Maryland","Massachusetts","Michigan",
  "Minnesota","Mississippi","Missouri","Montana","Nebraska","Nevada","New Hampshire",
  "New Jersey","New Mexico","New York","North Carolina","North Dakota","Ohio",
  "Oklahoma","Oregon","Pennsylvania","Rhode Island","South Carolina","South Dakota",
  "Tennessee","Texas","Utah","Vermont","Virginia","Washington","West Virginia",
  "Wisconsin","Wyoming",
];

const INDUSTRIES = [
  "Construction","Healthcare","Manufacturing","Retail","Technology",
  "Food & Beverage","Transportation","Professional Services","Education","Other",
];

const EMPLOYEE_COUNTS = ["1-5", "6-25", "26-50", "51-100", "101-500", "500+"];

type FormData = {
  userType: string;
  insuranceTypes: string[];
  fullName: string;
  city: string;
  state: string;
  companyCity: string;
  companyState: string;
  industry: string;
  employeeCount: string;
  phone: string;
  email: string;
  comments: string;
};

const initialFormData: FormData = {
  userType: "",
  insuranceTypes: [],
  fullName: "",
  city: "",
  state: "",
  companyCity: "",
  companyState: "",
  industry: "",
  employeeCount: "",
  phone: "",
  email: "",
  comments: "",
};

const slideVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 300 : -300,
    opacity: 0,
    scale: 0.95,
  }),
  center: {
    x: 0,
    opacity: 1,
    scale: 1,
  },
  exit: (direction: number) => ({
    x: direction > 0 ? -300 : 300,
    opacity: 0,
    scale: 0.95,
  }),
};

export default function Home() {
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const [formData, setFormData] = useState<FormData>(initialFormData);
  const [submitted, setSubmitted] = useState(false);

  const isBusiness = formData.userType === "business";

  // Steps config — business users get extra company steps
  const steps = [
    "welcome",
    "userType",
    "insuranceType",
    "fullName",
    "location",
    ...(isBusiness ? ["companyLocation", "industry", "employeeCount"] : []),
    "phone",
    "email",
    "comments",
    "review",
  ];

  const totalSteps = steps.length;
  const currentStepId = steps[step];
  const progress = ((step + 1) / totalSteps) * 100;

  const goNext = useCallback(() => {
    setDirection(1);
    setStep((s) => Math.min(s + 1, totalSteps - 1));
  }, [totalSteps]);

  const goBack = useCallback(() => {
    setDirection(-1);
    setStep((s) => Math.max(s - 1, 0));
  }, []);

  const updateField = (field: keyof FormData, value: string | string[]) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const toggleInsuranceType = (id: string) => {
    setFormData((prev) => {
      const types = prev.insuranceTypes.includes(id)
        ? prev.insuranceTypes.filter((t) => t !== id)
        : [...prev.insuranceTypes, id];
      return { ...prev, insuranceTypes: types };
    });
  };

  const canProceed = (): boolean => {
    switch (currentStepId) {
      case "welcome": return true;
      case "userType": return !!formData.userType;
      case "insuranceType": return formData.insuranceTypes.length > 0;
      case "fullName": return formData.fullName.trim().length > 0;
      case "location": return formData.city.trim().length > 0 && !!formData.state;
      case "companyLocation": return formData.companyCity.trim().length > 0 && !!formData.companyState;
      case "industry": return !!formData.industry;
      case "employeeCount": return !!formData.employeeCount;
      case "phone": return formData.phone.trim().length >= 7;
      case "email": return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email);
      case "comments": return true;
      case "review": return true;
      default: return true;
    }
  };

  const handleSubmit = () => {
    setSubmitted(true);
    // In production, you'd POST formData to your API here
    console.log("Form submitted:", formData);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && canProceed()) {
      e.preventDefault();
      if (currentStepId === "review") {
        handleSubmit();
      } else {
        goNext();
      }
    }
  };

  if (submitted) {
    return (
      <div className="flex min-h-screen items-center justify-center px-6">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="text-center max-w-lg"
        >
          <div className="text-6xl mb-6">🎉</div>
          <h1 className="text-4xl font-bold mb-4">You&apos;re all set!</h1>
          <p className="text-[var(--text-muted)] text-lg">
            Thanks, {formData.fullName.split(" ")[0]}! We&apos;ve received your information and will be in touch soon with your insurance quote.
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col" onKeyDown={handleKeyDown}>
      {/* Progress bar */}
      <div className="fixed top-0 left-0 right-0 z-50 h-1 bg-[var(--card-bg)]">
        <div
          className="progress-bar h-full bg-[var(--accent)]"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Main content */}
      <div className="flex flex-1 items-center justify-center px-6 py-20">
        <div className="w-full max-w-xl">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={currentStepId}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
            >
              {/* WELCOME */}
              {currentStepId === "welcome" && (
                <StepWrapper>
                  <StepLabel>👋</StepLabel>
                  <h1 className="text-4xl sm:text-5xl font-bold leading-tight mb-4">
                    Let&apos;s find the right coverage for you.
                  </h1>
                  <p className="text-[var(--text-muted)] text-lg mb-8">
                    Answer a few quick questions to get set up.
                  </p>
                  <PrimaryButton onClick={goNext}>
                    Let&apos;s do it →
                  </PrimaryButton>
                </StepWrapper>
              )}

              {/* USER TYPE */}
              {currentStepId === "userType" && (
                <StepWrapper>
                  <StepNumber current={step} total={totalSteps} />
                  <h2 className="text-3xl font-semibold mb-2">
                    Are you an individual or a business?
                  </h2>
                  <p className="text-[var(--text-muted)] mb-8">
                    This helps us tailor your coverage options.
                  </p>
                  <div className="grid grid-cols-2 gap-4">
                    {[
                      { id: "individual", label: "Individual", icon: "👤" },
                      { id: "business", label: "Business", icon: "🏢" },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        onClick={() => {
                          updateField("userType", opt.id);
                          setTimeout(goNext, 300);
                        }}
                        className={`selection-card flex flex-col items-center gap-3 rounded-2xl border-2 p-6 text-center cursor-pointer ${
                          formData.userType === opt.id
                            ? "selected border-[var(--accent)]"
                            : "border-[var(--card-bg)] hover:border-[var(--accent)]/50"
                        }`}
                        style={{ background: "var(--card-bg)" }}
                      >
                        <span className="text-4xl">{opt.icon}</span>
                        <span className="text-lg font-medium">{opt.label}</span>
                      </button>
                    ))}
                  </div>
                </StepWrapper>
              )}

              {/* INSURANCE TYPE */}
              {currentStepId === "insuranceType" && (
                <StepWrapper>
                  <StepNumber current={step} total={totalSteps} />
                  <h2 className="text-3xl font-semibold mb-2">
                    What type of insurance do you need?
                  </h2>
                  <p className="text-[var(--text-muted)] mb-8">
                    Select all that apply.
                  </p>
                  <div className="grid grid-cols-2 gap-4 mb-8">
                    {INSURANCE_TYPES.map((type) => (
                      <button
                        key={type.id}
                        onClick={() => toggleInsuranceType(type.id)}
                        className={`selection-card flex flex-col items-center gap-3 rounded-2xl border-2 p-5 text-center cursor-pointer ${
                          formData.insuranceTypes.includes(type.id)
                            ? "selected border-[var(--accent)]"
                            : "border-[var(--card-bg)] hover:border-[var(--accent)]/50"
                        }`}
                        style={{ background: "var(--card-bg)" }}
                      >
                        <span className="text-3xl">{type.icon}</span>
                        <span className="text-sm font-medium">{type.label}</span>
                      </button>
                    ))}
                  </div>
                  <PrimaryButton onClick={goNext} disabled={!canProceed()}>
                    Continue →
                  </PrimaryButton>
                </StepWrapper>
              )}

              {/* FULL NAME */}
              {currentStepId === "fullName" && (
                <StepWrapper>
                  <StepNumber current={step} total={totalSteps} />
                  <h2 className="text-3xl font-semibold mb-2">
                    What&apos;s your full name?
                  </h2>
                  <p className="text-[var(--text-muted)] mb-8">
                    We&apos;d love to know who we&apos;re working with.
                  </p>
                  <TextInput
                    placeholder="John Smith"
                    value={formData.fullName}
                    onChange={(v) => updateField("fullName", v)}
                    autoFocus
                  />
                  <PrimaryButton onClick={goNext} disabled={!canProceed()}>
                    Continue →
                  </PrimaryButton>
                </StepWrapper>
              )}

              {/* LOCATION */}
              {currentStepId === "location" && (
                <StepWrapper>
                  <StepNumber current={step} total={totalSteps} />
                  <h2 className="text-3xl font-semibold mb-2">
                    Where do you need coverage?
                  </h2>
                  <p className="text-[var(--text-muted)] mb-8">
                    Enter your city and state.
                  </p>
                  <TextInput
                    placeholder="City"
                    value={formData.city}
                    onChange={(v) => updateField("city", v)}
                    autoFocus
                  />
                  <SelectInput
                    placeholder="Select state"
                    value={formData.state}
                    options={US_STATES}
                    onChange={(v) => updateField("state", v)}
                  />
                  <PrimaryButton onClick={goNext} disabled={!canProceed()}>
                    Continue →
                  </PrimaryButton>
                </StepWrapper>
              )}

              {/* COMPANY LOCATION (business only) */}
              {currentStepId === "companyLocation" && (
                <StepWrapper>
                  <StepNumber current={step} total={totalSteps} />
                  <h2 className="text-3xl font-semibold mb-2">
                    Where is your company located?
                  </h2>
                  <p className="text-[var(--text-muted)] mb-8">
                    This may differ from coverage location.
                  </p>
                  <TextInput
                    placeholder="Company city"
                    value={formData.companyCity}
                    onChange={(v) => updateField("companyCity", v)}
                    autoFocus
                  />
                  <SelectInput
                    placeholder="Select state"
                    value={formData.companyState}
                    options={US_STATES}
                    onChange={(v) => updateField("companyState", v)}
                  />
                  <PrimaryButton onClick={goNext} disabled={!canProceed()}>
                    Continue →
                  </PrimaryButton>
                </StepWrapper>
              )}

              {/* INDUSTRY (business only) */}
              {currentStepId === "industry" && (
                <StepWrapper>
                  <StepNumber current={step} total={totalSteps} />
                  <h2 className="text-3xl font-semibold mb-2">
                    What industry are you in?
                  </h2>
                  <p className="text-[var(--text-muted)] mb-8">
                    Help us understand your business.
                  </p>
                  <div className="grid grid-cols-2 gap-3 mb-8">
                    {INDUSTRIES.map((ind) => (
                      <button
                        key={ind}
                        onClick={() => {
                          updateField("industry", ind);
                          setTimeout(goNext, 300);
                        }}
                        className={`selection-card rounded-xl border-2 p-4 text-left cursor-pointer ${
                          formData.industry === ind
                            ? "selected border-[var(--accent)]"
                            : "border-[var(--card-bg)] hover:border-[var(--accent)]/50"
                        }`}
                        style={{ background: "var(--card-bg)" }}
                      >
                        <span className="text-sm font-medium">{ind}</span>
                      </button>
                    ))}
                  </div>
                </StepWrapper>
              )}

              {/* EMPLOYEE COUNT (business only) */}
              {currentStepId === "employeeCount" && (
                <StepWrapper>
                  <StepNumber current={step} total={totalSteps} />
                  <h2 className="text-3xl font-semibold mb-2">
                    How many employees do you have?
                  </h2>
                  <p className="text-[var(--text-muted)] mb-8">
                    This affects your coverage needs.
                  </p>
                  <div className="grid grid-cols-3 gap-3 mb-8">
                    {EMPLOYEE_COUNTS.map((count) => (
                      <button
                        key={count}
                        onClick={() => {
                          updateField("employeeCount", count);
                          setTimeout(goNext, 300);
                        }}
                        className={`selection-card rounded-xl border-2 p-4 text-center cursor-pointer ${
                          formData.employeeCount === count
                            ? "selected border-[var(--accent)]"
                            : "border-[var(--card-bg)] hover:border-[var(--accent)]/50"
                        }`}
                        style={{ background: "var(--card-bg)" }}
                      >
                        <span className="text-sm font-medium">{count}</span>
                      </button>
                    ))}
                  </div>
                </StepWrapper>
              )}

              {/* PHONE */}
              {currentStepId === "phone" && (
                <StepWrapper>
                  <StepNumber current={step} total={totalSteps} />
                  <h2 className="text-3xl font-semibold mb-2">
                    What&apos;s your phone number?
                  </h2>
                  <p className="text-[var(--text-muted)] mb-8">
                    We&apos;ll only call if needed.
                  </p>
                  <TextInput
                    placeholder="(555) 123-4567"
                    value={formData.phone}
                    onChange={(v) => updateField("phone", v)}
                    type="tel"
                    autoFocus
                  />
                  <PrimaryButton onClick={goNext} disabled={!canProceed()}>
                    Continue →
                  </PrimaryButton>
                </StepWrapper>
              )}

              {/* EMAIL */}
              {currentStepId === "email" && (
                <StepWrapper>
                  <StepNumber current={step} total={totalSteps} />
                  <h2 className="text-3xl font-semibold mb-2">
                    What&apos;s your email address?
                  </h2>
                  <p className="text-[var(--text-muted)] mb-8">
                    We&apos;ll send your quote here.
                  </p>
                  <TextInput
                    placeholder="you@example.com"
                    value={formData.email}
                    onChange={(v) => updateField("email", v)}
                    type="email"
                    autoFocus
                  />
                  <PrimaryButton onClick={goNext} disabled={!canProceed()}>
                    Continue →
                  </PrimaryButton>
                </StepWrapper>
              )}

              {/* COMMENTS */}
              {currentStepId === "comments" && (
                <StepWrapper>
                  <StepNumber current={step} total={totalSteps} />
                  <h2 className="text-3xl font-semibold mb-2">
                    Anything else we should know?
                  </h2>
                  <p className="text-[var(--text-muted)] mb-8">
                    Optional — add any details or questions.
                  </p>
                  <textarea
                    className="w-full rounded-xl border-2 border-[var(--card-bg)] bg-[var(--card-bg)] px-5 py-4 text-lg text-white placeholder-[var(--text-muted)] focus:border-[var(--accent)] mb-6 resize-none"
                    rows={4}
                    placeholder="Type your message here..."
                    value={formData.comments}
                    onChange={(e) => updateField("comments", e.target.value)}
                    autoFocus
                  />
                  <PrimaryButton onClick={goNext}>
                    Continue →
                  </PrimaryButton>
                </StepWrapper>
              )}

              {/* REVIEW */}
              {currentStepId === "review" && (
                <StepWrapper>
                  <StepNumber current={step} total={totalSteps} />
                  <h2 className="text-3xl font-semibold mb-2">
                    Review your information
                  </h2>
                  <p className="text-[var(--text-muted)] mb-6">
                    Make sure everything looks good.
                  </p>
                  <div
                    className="rounded-2xl border-2 border-[var(--card-bg)] p-6 mb-8 space-y-3 text-sm"
                    style={{ background: "var(--card-bg)" }}
                  >
                    <ReviewRow label="Type" value={formData.userType === "business" ? "Business" : "Individual"} />
                    <ReviewRow
                      label="Insurance"
                      value={formData.insuranceTypes
                        .map((id) => INSURANCE_TYPES.find((t) => t.id === id)?.label)
                        .join(", ")}
                    />
                    <ReviewRow label="Name" value={formData.fullName} />
                    <ReviewRow label="Location" value={`${formData.city}, ${formData.state}`} />
                    {isBusiness && (
                      <>
                        <ReviewRow label="Company" value={`${formData.companyCity}, ${formData.companyState}`} />
                        <ReviewRow label="Industry" value={formData.industry} />
                        <ReviewRow label="Employees" value={formData.employeeCount} />
                      </>
                    )}
                    <ReviewRow label="Phone" value={formData.phone} />
                    <ReviewRow label="Email" value={formData.email} />
                    {formData.comments && <ReviewRow label="Comments" value={formData.comments} />}
                  </div>
                  <PrimaryButton onClick={handleSubmit}>
                    Submit →
                  </PrimaryButton>
                </StepWrapper>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Navigation */}
      {step > 0 && (
        <div className="fixed bottom-0 left-0 right-0 flex items-center justify-between px-8 py-5 bg-[var(--background)]/80 backdrop-blur-md border-t border-white/5">
          <button
            onClick={goBack}
            className="text-[var(--text-muted)] hover:text-white transition-colors text-sm font-medium cursor-pointer"
          >
            ← Back
          </button>
          <span className="text-[var(--text-muted)] text-xs">
            Press <kbd className="px-2 py-0.5 rounded bg-[var(--card-bg)] text-xs">Enter ↵</kbd> to continue
          </span>
        </div>
      )}
    </div>
  );
}

// --- Sub-components ---

function StepWrapper({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-col">{children}</div>;
}

function StepLabel({ children }: { children: React.ReactNode }) {
  return <div className="text-5xl mb-6">{children}</div>;
}

function StepNumber({ current, total }: { current: number; total: number }) {
  return (
    <div className="text-[var(--accent)] text-sm font-semibold mb-4 tracking-wide uppercase">
      Step {current} of {total - 1}
    </div>
  );
}

function PrimaryButton({
  children,
  onClick,
  disabled,
}: {
  children: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="mt-2 inline-flex items-center justify-center rounded-full bg-[var(--accent)] px-8 py-4 text-lg font-semibold text-white transition-all hover:bg-[var(--accent-hover)] hover:shadow-lg hover:shadow-[var(--accent)]/25 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:shadow-none cursor-pointer"
    >
      {children}
    </button>
  );
}

function TextInput({
  placeholder,
  value,
  onChange,
  type = "text",
  autoFocus,
}: {
  placeholder: string;
  value: string;
  onChange: (val: string) => void;
  type?: string;
  autoFocus?: boolean;
}) {
  return (
    <input
      type={type}
      className="w-full rounded-xl border-2 border-[var(--card-bg)] bg-[var(--card-bg)] px-5 py-4 text-lg text-white placeholder-[var(--text-muted)] focus:border-[var(--accent)] mb-4 transition-colors"
      placeholder={placeholder}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      autoFocus={autoFocus}
    />
  );
}

function SelectInput({
  placeholder,
  value,
  options,
  onChange,
}: {
  placeholder: string;
  value: string;
  options: string[];
  onChange: (val: string) => void;
}) {
  return (
    <select
      className="w-full rounded-xl border-2 border-[var(--card-bg)] bg-[var(--card-bg)] px-5 py-4 text-lg text-white mb-4 transition-colors appearance-none cursor-pointer focus:border-[var(--accent)]"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      <option value="" disabled className="text-[var(--text-muted)]">
        {placeholder}
      </option>
      {options.map((opt) => (
        <option key={opt} value={opt}>
          {opt}
        </option>
      ))}
    </select>
  );
}

function ReviewRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-start py-2 border-b border-white/5 last:border-0">
      <span className="text-[var(--text-muted)] font-medium">{label}</span>
      <span className="text-white text-right ml-4">{value}</span>
    </div>
  );
}
