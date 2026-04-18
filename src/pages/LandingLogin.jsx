import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Activity, Cpu, Shield, ChevronRight, Hospital, User,
  Heart, Brain, Stethoscope, Lock, ArrowRight, Zap,
} from 'lucide-react';

// ── Animated particles ─────────────────────────────────────────
function Particles() {
  const items = Array.from({ length: 40 }, (_, i) => ({
    id: i,
    left: `${Math.random() * 100}%`,
    top: `${Math.random() * 100}%`,
    delay: `${Math.random() * 8}s`,
    duration: `${5 + Math.random() * 8}s`,
    size: Math.random() > 0.7 ? 2 : 1,
  }));

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {items.map((p) => (
        <div
          key={p.id}
          className="absolute rounded-full bg-cyan/20"
          style={{
            left: p.left,
            top: p.top,
            width: p.size,
            height: p.size,
            animationDelay: p.delay,
            animation: `float ${p.duration} ease-in-out infinite`,
          }}
        />
      ))}
    </div>
  );
}

// ── Feature pill ───────────────────────────────────────────────
function FeaturePill({ icon: Icon, text, color }) {
  return (
    <div
      className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium"
      style={{
        background: `${color}12`,
        border: `1px solid ${color}30`,
        color,
      }}
    >
      <Icon size={11} />
      {text}
    </div>
  );
}

// ── Role Card ──────────────────────────────────────────────────
function RoleCard({ role, icon: Icon, title, subtitle, features, accentColor, glowClass, onClick, index }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 + index * 0.15, duration: 0.6, ease: 'easeOut' }}
      whileHover={{ y: -6, scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className="glass-card cursor-pointer overflow-hidden group relative"
      style={{ border: `1px solid ${accentColor}25` }}
    >
      {/* Top accent bar */}
      <div className="h-1 w-full" style={{ background: `linear-gradient(90deg, ${accentColor}, ${accentColor}44)` }} />

      {/* Hover glow overlay */}
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
        style={{ background: `radial-gradient(ellipse at center top, ${accentColor}06, transparent 70%)` }}
      />

      <div className="p-8">
        {/* Icon */}
        <div className="mb-6">
          <div
            className={`w-16 h-16 rounded-2xl flex items-center justify-center ${glowClass} transition-all duration-300 group-hover:scale-110`}
            style={{ background: `${accentColor}15`, border: `2px solid ${accentColor}30` }}
          >
            <Icon size={28} style={{ color: accentColor }} />
          </div>
        </div>

        {/* Text */}
        <div className="mb-6">
          <h2 className="text-white font-bold text-2xl mb-2 font-display">{title}</h2>
          <p className="text-muted text-sm leading-relaxed">{subtitle}</p>
        </div>

        {/* Feature pills */}
        <div className="flex flex-wrap gap-2 mb-8">
          {features.map((f, i) => (
            <FeaturePill key={i} icon={f.icon} text={f.text} color={accentColor} />
          ))}
        </div>

        {/* CTA */}
        <div
          className="flex items-center justify-between px-5 py-3.5 rounded-xl font-semibold text-sm transition-all duration-300 group-hover:shadow-lg"
          style={{
            background: `linear-gradient(135deg, ${accentColor}, ${accentColor}cc)`,
            color: '#0a0e1a',
          }}
        >
          <span>Continue as {role}</span>
          <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform duration-200" />
        </div>
      </div>
    </motion.div>
  );
}

// ── Main Landing Page ──────────────────────────────────────────
export default function LandingLogin() {
  const navigate = useNavigate();

  const patientFeatures = [
    { icon: Heart, text: 'Own your Digital Twin' },
    { icon: Shield, text: 'Privacy Controls' },
    { icon: Activity, text: 'Upload Reports' },
    { icon: Lock, text: 'Consent Management' },
  ];

  const hospitalFeatures = [
    { icon: Stethoscope, text: 'Patient Dashboard' },
    { icon: Brain, text: 'AI Insights' },
    { icon: Shield, text: 'Consent-Based Access' },
    { icon: Zap, text: 'Real-Time Monitoring' },
  ];

  return (
    <div className="grid-bg scanline min-h-screen flex flex-col items-center justify-center relative overflow-hidden">
      <Particles />

      {/* Background glow orbs */}
      <div className="absolute top-1/4 left-1/5 w-96 h-96 rounded-full bg-cyan/5 blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/5 w-64 h-64 rounded-full bg-medical/5 blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-cyan/3 blur-[100px] pointer-events-none" />

      <div className="relative z-10 w-full max-w-4xl px-6">
        {/* Header */}
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          {/* Logo */}
          <div className="flex items-center justify-center gap-4 mb-6">
            <div className="relative">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-500 to-medical flex items-center justify-center glow-cyan">
                <Activity size={30} className="text-space" />
              </div>
              <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-medical pulse-dot" />
            </div>
          </div>

          <div className="gradient-text font-bold text-5xl font-display mb-2">HoloCare AI</div>
          <div className="text-muted text-sm tracking-[4px] uppercase mb-4">Patient-Driven Digital Twin Platform</div>

          <div className="flex items-center justify-center gap-3">
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-cyan/8 border border-cyan/20">
              <Cpu size={13} className="text-cyan" />
              <span className="text-cyan text-xs font-semibold">AI-Powered · v3.0 Neural</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-medical/8 border border-medical/20">
              <Shield size={13} className="text-medical" />
              <span className="text-medical text-xs font-semibold">Consent-Based Access</span>
            </div>
          </div>
        </motion.div>

        {/* Role cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
          <RoleCard
            role="Patient"
            icon={User}
            title="Patient Portal"
            subtitle="Access and manage your AI-powered digital twin. Upload reports, control who sees your data, and monitor your health in real time."
            features={patientFeatures}
            accentColor="#00d4ff"
            glowClass="glow-cyan"
            onClick={() => navigate('/patient-login')}
            index={0}
          />
          <RoleCard
            role="Hospital"
            icon={Hospital}
            title="Hospital Login"
            subtitle="Access your admitted patients' dashboards. Request consent-based access to patient digital twins for AI-assisted clinical insights."
            features={hospitalFeatures}
            accentColor="#00ff88"
            glowClass="glow-green"
            onClick={() => navigate('/hospital-login')}
            index={1}
          />
        </div>

        {/* Footer note */}
        <motion.div
          className="text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
        >
          <div className="flex items-center justify-center gap-6 text-muted text-xs">
            <span className="flex items-center gap-1.5"><Shield size={11} /> End-to-End Encrypted</span>
            <span className="flex items-center gap-1.5"><Cpu size={11} /> AI-Powered Analysis</span>
            <span className="flex items-center gap-1.5"><Lock size={11} /> Patient-Controlled Privacy</span>
          </div>
          <div className="text-muted text-[10px] mt-3">
            HoloCare AI · Intelligent Healthcare Ecosystem · All data encrypted and HIPAA compliant
          </div>
        </motion.div>
      </div>
    </div>
  );
}
