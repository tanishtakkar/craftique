import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, RotateCw, ArrowUpRight, Sparkles, ArrowRight } from "lucide-react";
import { cn } from "./utils";
import type { CaseStudyItem, CaseStudyFlipStackProps } from "./types";

const DEFAULT_CRAFTIQUE_CARDS: CaseStudyItem[] = [
  {
    id: "card-1",
    eyebrow: "HOMEOWNER",
    title: "FROM A VISION TO THE RIGHT TEAM.",
    description: "Discover builders and professionals, compare the right expertise, and start your construction journey from one platform.",
    category: "Homeowner Portal",
    location: "Residential & Renovation",
    image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80",
    challenge: "Navigating fragmented contractor directories, unverified credentials, and uncertain cost estimations.",
    solution: "Structured project requests matching verified builders and architects with precise architectural scope.",
    outcome: "Clear proposals, direct quote reviews, and confidence from day one of construction planning.",
    tags: ["Home Planning", "Verified Builders", "Direct Quotes"],
    metrics: [
      { label: "Role Scope", value: "Homeowners" },
      { label: "Directory", value: "Verified Only" },
      { label: "Estimates", value: "Structured" }
    ],
    accentColor: "#f59e0b"
  },
  {
    id: "card-2",
    eyebrow: "BUILDER",
    title: "TURN REAL OPPORTUNITIES INTO REAL PROJECTS.",
    description: "Receive relevant homeowner requests, evaluate project requirements, and respond with professional quotations.",
    category: "Builder Portal",
    location: "Commercial & Residential Construction",
    image: "https://images.unsplash.com/photo-1541888946425-d0fbb18086f6?auto=format&fit=crop&w=1200&q=80",
    challenge: "Sifting through unqualified leads and inconsistent tender documentation.",
    solution: "Incoming pipeline with categorized scope, budget targets, timeline requirements, and instant quote generation.",
    outcome: "Higher bid acceptance, direct client transparency, and streamlined commercial terms.",
    tags: ["Site Execution", "Lead Pipeline", "Direct Quotes"],
    metrics: [
      { label: "Role Scope", value: "Contractors" },
      { label: "Quote Engine", value: "Integrated" },
      { label: "Turnaround", value: "Rapid" }
    ],
    accentColor: "#10b981"
  },
  {
    id: "card-3",
    eyebrow: "PROFESSIONAL",
    title: "PUT YOUR EXPERTISE WHERE OPPORTUNITY LIVES.",
    description: "Connect your architectural and construction expertise with homeowners actively looking for the right professional.",
    category: "Professional Studio",
    location: "Architecture & Structural Engineering",
    image: "https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=1200&q=80",
    challenge: "Demonstrating specialized structural and interior mastery directly to qualified clients.",
    solution: "Portfolio showcase with categorized service tiers, site consultation workflows, and fee structuring.",
    outcome: "High-value architectural engagements with committed clients and clear project briefs.",
    tags: ["Architecture", "Interior Design", "Engineering"],
    metrics: [
      { label: "Role Scope", value: "Architects & Eng." },
      { label: "Engagement", value: "Direct" },
      { label: "Design Briefs", value: "Curated" }
    ],
    accentColor: "#3b82f6"
  },
  {
    id: "card-4",
    eyebrow: "ONE PLATFORM",
    title: "DISCOVER. CONNECT. REQUEST. RESPOND.",
    description: "CRAFTIQUE Lite brings homeowners, builders, and construction professionals into one clear and connected workflow.",
    category: "Connected Ecosystem",
    location: "Pan-India Construction Network",
    image: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80",
    challenge: "Siloed communication and disjointed handoffs between homeowners, general contractors, and consultants.",
    solution: "Unified digital workspace bridging project discovery, request dispatch, quote review, and acceptance.",
    outcome: "Transparent, reliable, and geometric construction coordination across all stakeholders.",
    tags: ["Ecosystem", "Unified Workflow", "Transparent Tech"],
    metrics: [
      { label: "Stakeholders", value: "3 Key Roles" },
      { label: "Workflow", value: "End-to-End" },
      { label: "Standard", value: "CRAFTIQUE" }
    ],
    accentColor: "#f59e0b"
  }
];

export const CaseStudyFlipStack: React.FC<CaseStudyFlipStackProps> = ({
  heading = "BUILT TO CONNECT THE PEOPLE WHO BUILD.",
  endLabel = "START BUILDING.",
  items = DEFAULT_CRAFTIQUE_CARDS,
  initialIndex = 0,
  onIndexChange,
  onFlip,
  className,
  cardClassName,
  autoPlay = false,
  autoPlayInterval = 6000
}) => {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [isFlipped, setIsFlipped] = useState(false);
  const [direction, setDirection] = useState<"next" | "prev">("next");

  const total = items.length;
  const currentItem = items[currentIndex] || items[0];

  const handleNext = useCallback(() => {
    setIsFlipped(false);
    setDirection("next");
    setCurrentIndex((prev) => {
      const nextIdx = (prev + 1) % total;
      if (onIndexChange) onIndexChange(nextIdx, items[nextIdx]);
      return nextIdx;
    });
  }, [total, items, onIndexChange]);

  const handlePrev = useCallback(() => {
    setIsFlipped(false);
    setDirection("prev");
    setCurrentIndex((prev) => {
      const prevIdx = (prev - 1 + total) % total;
      if (onIndexChange) onIndexChange(prevIdx, items[prevIdx]);
      return prevIdx;
    });
  }, [total, items, onIndexChange]);

  const handleFlip = useCallback(() => {
    setIsFlipped((prev) => {
      const next = !prev;
      if (onFlip) onFlip(next, currentItem);
      return next;
    });
  }, [currentItem, onFlip]);

  useEffect(() => {
    if (!autoPlay || isFlipped) return;
    const timer = setInterval(() => {
      handleNext();
    }, autoPlayInterval);
    return () => clearInterval(timer);
  }, [autoPlay, autoPlayInterval, isFlipped, handleNext]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        handleNext();
      } else if (e.key === "ArrowLeft") {
        handlePrev();
      } else if (e.key === " " && (e.target as HTMLElement).tagName !== "BUTTON") {
        e.preventDefault();
        handleFlip();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleNext, handlePrev, handleFlip]);

  if (!items || items.length === 0) {
    return null;
  }

  const currentEyebrow = currentItem.eyebrow || currentItem.category || "CRAFTIQUE";
  const currentDescription = currentItem.description || currentItem.summary || "";

  return (
    <div className={cn("relative w-full max-w-4xl mx-auto flex flex-col items-center select-none py-6 px-4", className)}>

      {}
      {heading && (
        <div className="w-full text-center mb-6 px-2">
          <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-amber-600 bg-amber-50 px-3 py-1 border border-amber-200 inline-block mb-2">
            CRAFTIQUE LITE ECOSYSTEM
          </span>
          <h2 className="text-xl sm:text-2xl md:text-3xl font-black font-display tracking-tight text-slate-900 uppercase">
            {heading}
          </h2>
        </div>
      )}

      {}
      <div className="w-full flex items-center justify-between mb-4 px-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-950 text-amber-400 border border-amber-400/40 text-xs font-mono font-bold uppercase tracking-wider shadow-[2px_2px_0px_rgba(15,23,42,1)]">
            <Sparkles className="w-3.5 h-3.5" />
            {currentEyebrow}
          </span>
          {currentItem.category && (
            <span className="text-xs text-slate-500 font-mono font-medium hidden sm:inline-block">
              {currentItem.category}
            </span>
          )}
        </div>
        <div className="text-xs font-mono font-bold text-slate-700 bg-slate-100 px-3 py-1 border border-slate-300 shadow-[2px_2px_0px_rgba(203,213,225,1)]">
          <span className="text-slate-950">{String(currentIndex + 1).padStart(2, "0")}</span>
          <span className="text-slate-400"> / </span>
          <span>{String(total).padStart(2, "0")}</span>
        </div>
      </div>

      {}
      <div className="relative w-full h-[460px] sm:h-[500px] [perspective:1400px]">

        {}
        {items.map((item, idx) => {
          if (idx === currentIndex) return null;
          const diff = (idx - currentIndex + total) % total;
          if (diff > 2) return null;

          const scale = 1 - diff * 0.05;
          const translateY = diff * 14;
          const opacity = 1 - diff * 0.35;

          return (
            <div
              key={item.id}
              className="absolute inset-0 w-full h-full bg-slate-900 border-2 border-slate-950 shadow-[6px_6px_0px_rgba(15,23,42,0.8)] pointer-events-none transition-all duration-300"
              style={{
                transform: `translateY(${translateY}px) scale(${scale})`,
                zIndex: 10 - diff,
                opacity
              }}
            />
          );
        })}

        {/* Active Animated Card with Flip & Slide transitions */}
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={currentItem.id}
            initial={{
              opacity: 0,
              y: direction === "next" ? 30 : -30,
              scale: 0.95
            }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1
            }}
            exit={{
              opacity: 0,
              y: direction === "next" ? -30 : 30,
              scale: 0.95
            }}
            transition={{
              duration: 0.35,
              ease: [0.23, 1, 0.32, 1]
            }}
            className="w-full h-full relative z-20"
          >
            <motion.div
              className={cn(
                "w-full h-full relative [transform-style:preserve-3d] transition-transform duration-700 cursor-pointer",
                isFlipped && "[transform:rotateY(180deg)]",
                cardClassName
              )}
              onClick={handleFlip}
            >
              {/* FRONT OF CARD */}
              <div className="absolute inset-0 w-full h-full [backface-visibility:hidden] bg-slate-950 text-white border-2 border-slate-900 shadow-[8px_8px_0px_rgba(15,23,42,1)] flex flex-col justify-between overflow-hidden">

                {/* Visual Image Banner with Gradient Overlay */}
                <div className="relative w-full h-[52%] overflow-hidden bg-slate-900">
                  <img
                    src={currentItem.image}
                    alt={currentItem.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />

                  {/* Top Floating Badge */}
                  <div className="absolute top-4 left-4 flex items-center gap-2">
                    <span className="px-2.5 py-1 bg-amber-400 text-slate-950 text-[10px] font-mono font-bold uppercase tracking-wider border border-slate-950 shadow-[2px_2px_0px_rgba(15,23,42,1)]">
                      {currentEyebrow}
                    </span>
                    {currentItem.location && (
                      <span className="px-2 py-0.5 bg-slate-900/80 backdrop-blur-xs text-slate-300 text-[10px] font-mono border border-slate-700 hidden sm:inline-block">
                        {currentItem.location}
                      </span>
                    )}
                  </div>

                  {/* Flip Action Indicator */}
                  <div className="absolute top-4 right-4">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleFlip();
                      }}
                      className="p-2 bg-slate-900/90 hover:bg-amber-400 hover:text-slate-950 text-amber-400 border border-slate-700 transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-mono font-bold shadow-[2px_2px_0px_rgba(0,0,0,0.5)]"
                      title="Flip card for workflow details"
                    >
                      <RotateCw className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Flip Workflow</span>
                    </button>
                  </div>
                </div>

                {/* Front Content Area */}
                <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-1.5">
                    <div className="text-[11px] font-mono font-bold text-amber-400 uppercase tracking-widest block">
                      {currentEyebrow}
                    </div>
                    <h3 className="text-lg sm:text-xl font-bold font-display text-white tracking-tight uppercase leading-snug">
                      {currentItem.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-300 line-clamp-2 leading-relaxed font-normal">
                      {currentDescription}
                    </p>
                  </div>

                  {/* Highlight Metrics Strip */}
                  {currentItem.metrics && currentItem.metrics.length > 0 && (
                    <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-800">
                      {currentItem.metrics.slice(0, 3).map((metric, mIdx) => (
                        <div key={mIdx} className="bg-slate-900/80 p-2 border border-slate-800">
                          <span className="text-[10px] text-slate-400 uppercase tracking-wider block truncate font-mono">
                            {metric.label}
                          </span>
                          <div className="flex items-baseline gap-1 mt-0.5">
                            <span className="text-xs sm:text-sm font-mono font-bold text-amber-400">
                              {metric.value}
                            </span>
                            {metric.change && (
                              <span className="text-[9px] text-emerald-400 hidden sm:inline">
                                {metric.change}
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Click to Flip prompt banner */}
                  <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                    <span className="flex items-center gap-1 text-slate-500 font-mono">
                      Click anywhere to flip details
                    </span>
                    <span className="text-amber-400 hover:text-amber-300 font-bold inline-flex items-center gap-1 cursor-pointer">
                      View Workflow & Impact <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>

              </div>

              {/* BACK OF CARD (Flipped 180deg) */}
              <div className="absolute inset-0 w-full h-full [backface-visibility:hidden] [transform:rotateY(180deg)] bg-white text-slate-900 border-2 border-slate-900 shadow-[8px_8px_0px_rgba(15,23,42,1)] p-6 sm:p-8 flex flex-col justify-between overflow-y-auto">

                <div className="space-y-4">
                  {/* Top Bar on Back */}
                  <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-wider text-amber-700 bg-amber-50 px-2 py-0.5 border border-amber-200 font-bold">
                        {currentEyebrow} • WORKFLOW SPECS
                      </span>
                      <h4 className="text-base sm:text-lg font-bold font-display text-slate-900 uppercase mt-1">
                        {currentItem.title}
                      </h4>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleFlip();
                      }}
                      className="p-2 bg-slate-900 hover:bg-slate-800 text-amber-400 text-xs font-mono font-bold flex items-center gap-1 border border-slate-900 shadow-[2px_2px_0px_rgba(15,23,42,1)] cursor-pointer"
                      title="Flip back to overview"
                    >
                      <RotateCw className="w-3.5 h-3.5" />
                      <span>Back to Front</span>
                    </button>
                  </div>

                  {/* Challenge & Solution Grid */}
                  <div className="space-y-3 text-xs sm:text-sm">
                    {currentItem.challenge && (
                      <div className="p-3 bg-slate-50 border-l-3 border-l-rose-500 border border-slate-200">
                        <span className="font-bold text-[10px] uppercase font-mono tracking-wider text-rose-800 block mb-1">
                          Platform Challenge
                        </span>
                        <p className="text-slate-700 leading-relaxed text-xs">
                          {currentItem.challenge}
                        </p>
                      </div>
                    )}

                    {currentItem.solution && (
                      <div className="p-3 bg-slate-50 border-l-3 border-l-emerald-500 border border-slate-200">
                        <span className="font-bold text-[10px] uppercase font-mono tracking-wider text-emerald-800 block mb-1">
                          CRAFTIQUE Solution
                        </span>
                        <p className="text-slate-700 leading-relaxed text-xs">
                          {currentItem.solution}
                        </p>
                      </div>
                    )}

                    {currentItem.outcome && (
                      <div className="p-3 bg-amber-50/70 border-l-3 border-l-amber-500 border border-amber-200">
                        <span className="font-bold text-[10px] uppercase font-mono tracking-wider text-amber-900 block mb-1">
                          Workflow Outcome
                        </span>
                        <p className="text-amber-950 leading-relaxed text-xs font-medium">
                          {currentItem.outcome}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Tags list */}
                  {currentItem.tags && currentItem.tags.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      {currentItem.tags.map((tag, tIdx) => (
                        <span
                          key={tIdx}
                          className="px-2 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-mono uppercase tracking-wider border border-slate-300"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Back Footer */}
                <div className="pt-3 border-t border-slate-200 flex items-center justify-between text-xs">
                  <div className="text-slate-600 font-mono text-[11px]">
                    Role Target: <span className="font-bold text-slate-900">{currentEyebrow}</span>
                  </div>
                  <span className="text-slate-400 font-mono text-[10px]">
                    Press Space or Click to Flip
                  </span>
                </div>

              </div>
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Navigation Controls Bar */}
      <div className="w-full flex items-center justify-between mt-6 px-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handlePrev}
            className="p-2.5 bg-white hover:bg-slate-100 text-slate-900 border-2 border-slate-900 shadow-[3px_3px_0px_rgba(15,23,42,1)] hover:translate-y-[-1px] active:translate-y-[1px] transition-all cursor-pointer"
            aria-label="Previous Card"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleNext}
            className="p-2.5 bg-white hover:bg-slate-100 text-slate-900 border-2 border-slate-900 shadow-[3px_3px_0px_rgba(15,23,42,1)] hover:translate-y-[-1px] active:translate-y-[1px] transition-all cursor-pointer"
            aria-label="Next Card"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Stack Dots Indicators */}
        <div className="flex items-center gap-2">
          {items.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setIsFlipped(false);
                setDirection(idx > currentIndex ? "next" : "prev");
                setCurrentIndex(idx);
                if (onIndexChange) onIndexChange(idx, items[idx]);
              }}
              className={cn(
                "h-2.5 transition-all duration-300 border border-slate-900 cursor-pointer",
                idx === currentIndex
                  ? "w-8 bg-amber-400 shadow-[1px_1px_0px_rgba(15,23,42,1)]"
                  : "w-2.5 bg-slate-200 hover:bg-slate-300"
              )}
              aria-label={`Go to card ${idx + 1}`}
            />
          ))}
        </div>

        {/* Flip Toggle Button */}
        <button
          type="button"
          onClick={handleFlip}
          className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-amber-400 text-xs font-mono font-bold border-2 border-slate-900 shadow-[3px_3px_0px_rgba(15,23,42,1)] transition-all cursor-pointer flex items-center gap-1.5"
        >
          <RotateCw className="w-3.5 h-3.5" />
          <span>{isFlipped ? "Front Overview" : "Flip Details"}</span>
        </button>
      </div>

      {/* End Label Action Bar */}
      {endLabel && (
        <div className="mt-8 pt-6 border-t border-slate-200 w-full flex flex-col sm:flex-row items-center justify-between gap-4 px-2">
          <div className="text-xs text-slate-500 font-mono">
            CRAFTIQUE LITE • ARCHITECTURAL CONSTRUCTION ECOSYSTEM
          </div>
          <button
            type="button"
            className="px-6 py-3 bg-amber-400 hover:bg-amber-300 text-slate-950 font-mono font-black text-xs uppercase tracking-widest border-2 border-slate-950 shadow-[4px_4px_0px_rgba(15,23,42,1)] hover:translate-y-[-1px] active:translate-y-[1px] transition-all cursor-pointer flex items-center gap-2"
          >
            <span>{endLabel}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

    </div>
  );
};

export default CaseStudyFlipStack;
