@import "tailwindcss";

:root {
  --brand: #2563eb;
  --brand-dark: #1d4ed8;
  --brand-light: #3b82f6;
  --ink: #0f172a;
  --accent: #06b6d4;
}

* {
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
}

html {
  scroll-behavior: smooth;
}

body {
  font-family: "Tajawal", "Cairo", system-ui, sans-serif;
  background: #f1f5f9;
  color: #0f172a;
}

.font-display {
  font-family: "Cairo", sans-serif;
}

.font-serif-ar {
  font-family: "Amiri", serif;
}

/* Custom scrollbar */
::-webkit-scrollbar {
  width: 10px;
  height: 10px;
}
::-webkit-scrollbar-track {
  background: #e2e8f0;
}
::-webkit-scrollbar-thumb {
  background: linear-gradient(#3b82f6, #1d4ed8);
  border-radius: 10px;
}

/* Prose styling for course content */
.course-prose p {
  line-height: 2.15;
  letter-spacing: 0.1px;
}

/* Decorative gradient text */
.text-gradient-blue {
  background: linear-gradient(135deg, #60a5fa 0%, #2563eb 50%, #06b6d4 100%);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}

.text-gradient-cyan {
  background: linear-gradient(135deg, #67e8f9 0%, #22d3ee 100%);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}

/* Animations */
@keyframes fadeUp {
  from {
    opacity: 0;
    transform: translateY(18px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
.animate-fade-up {
  animation: fadeUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) both;
}

@keyframes floaty {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-10px); }
}
.animate-floaty {
  animation: floaty 6s ease-in-out infinite;
}

/* Shine sweep animation for buttons */
.btn-shine {
  position: relative;
  overflow: hidden;
}
.btn-shine::after {
  content: "";
  position: absolute;
  top: 0;
  left: -120%;
  width: 60%;
  height: 100%;
  background: linear-gradient(120deg, transparent, rgba(255, 255, 255, 0.45), transparent);
  transform: skewX(-20deg);
  animation: shineSweep 2.8s ease-in-out infinite;
}
@keyframes shineSweep {
  0% { left: -120%; }
  60%, 100% { left: 140%; }
}

/* Glass card */
.glass {
  background: rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
}

/* Subtle grid background */
.bg-grid {
  background-image:
    linear-gradient(rgba(37, 99, 235, 0.07) 1px, transparent 1px),
    linear-gradient(90deg, rgba(37, 99, 235, 0.07) 1px, transparent 1px);
  background-size: 32px 32px;
}
