import React, { useEffect, useRef, useState } from "react";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
  ArrowRight,
  Home,
  RefreshCw,
  Mail,
  Download,
  Loader2,
} from "lucide-react";
import { getPaymentStatus } from "../api/services";

const DEEP = "#0B1220";
const NAVY = "#071A3E";
const PINK = "#C91D67";
const TEAL = "#0D9488";
const GOLD = "#F5D66B";

// ─── Particle confetti for success ───────────────────────────────────────────
function ConfettiParticle({ delay, x, color }) {
  return (
    <motion.div
      className="absolute top-0 rounded-sm"
      style={{ left: `${x}%`, width: 8, height: 8, backgroundColor: color }}
      initial={{ y: -20, opacity: 1, rotate: 0 }}
      animate={{ y: 400, opacity: 0, rotate: 360 }}
      transition={{ duration: 2.5 + Math.random(), delay, ease: "easeIn" }}
    />
  );
}

function Confetti() {
  const colors = [PINK, TEAL, GOLD, "#60a5fa", "#a78bfa", "#34d399"];
  const particles = Array.from({ length: 40 }, (_, i) => ({
    id: i,
    delay: Math.random() * 1.2,
    x: Math.random() * 100,
    color: colors[Math.floor(Math.random() * colors.length)],
  }));

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {particles.map((p) => (
        <ConfettiParticle key={p.id} {...p} />
      ))}
    </div>
  );
}

// ─── Success ─────────────────────────────────────────────────────────────────
function SuccessView({ orderNumber }) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-emerald-500/30 bg-emerald-950/40 px-8 py-12 text-center shadow-2xl">
      <Confetti />
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 20 }}
        className="mb-6 flex justify-center"
      >
        <div className="flex h-24 w-24 items-center justify-center rounded-full bg-emerald-500/20 ring-4 ring-emerald-500/40">
          <CheckCircle className="h-14 w-14 text-emerald-400" />
        </div>
      </motion.div>

      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        <h1 className="mb-2 text-3xl font-bold text-white">
          Payment Successful!
        </h1>
        <p className="mb-6 text-emerald-300/80">
          Your enrollment is confirmed. Welcome to praktix!
        </p>

        {orderNumber && (
          <div className="mx-auto mb-8 inline-block rounded-xl border border-emerald-500/30 bg-emerald-900/30 px-6 py-4">
            <p className="mb-1 text-xs font-medium uppercase tracking-widest text-emerald-400/70">
              Order Reference
            </p>
            <p className="font-mono text-xl font-bold text-emerald-300">
              {orderNumber}
            </p>
          </div>
        )}

        <div className="mb-8 rounded-xl border border-white/10 bg-white/5 p-6 text-left">
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white/60">
            What happens next
          </h3>
          <ul className="space-y-3">
            {[
              {
                icon: Mail,
                text: "A confirmation email with your invoice has been sent to your inbox.",
              },
              {
                icon: Clock,
                text: "Our team will review your application and reach out within 24–48 hours.",
              },
              {
                icon: CheckCircle,
                text: "You'll be onboarded to your program cohort and given access to resources.",
              },
            ].map(({ icon: Icon, text }, i) => (
              <li key={i} className="flex items-start gap-3">
                <Icon className="mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-400" />
                <span className="text-sm text-white/75">{text}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            to="/student-dashboard"
            className="flex items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-white transition-all"
            style={{ background: `linear-gradient(135deg, ${TEAL}, #0f766e)` }}
          >
            Go to Dashboard <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/"
            className="flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition-all hover:bg-white/10"
          >
            <Home className="h-4 w-4" /> Back to Home
          </Link>
        </div>
      </motion.div>
    </div>
  );
}

// ─── Processing (PayPal pending capture) ─────────────────────────────────────
function ProcessingView({ orderNumber }) {
  const [status, setStatus] = useState("processing");
  const [attempts, setAttempts] = useState(0);
  const navigate = useNavigate();
  const intervalRef = useRef(null);
  const MAX_ATTEMPTS = 20; // ~60s

  useEffect(() => {
    if (!orderNumber) return;

    const poll = async () => {
      try {
        const data = await getPaymentStatus(orderNumber);
        setAttempts((a) => a + 1);

        if (data.status === "paid") {
          clearInterval(intervalRef.current);
          navigate(`/checkout?payment=success&order=${orderNumber}`, {
            replace: true,
          });
        } else if (data.status === "failed" || data.status === "cancelled") {
          clearInterval(intervalRef.current);
          navigate(`/checkout?payment=${data.status}&order=${orderNumber}`, {
            replace: true,
          });
        } else if (attempts >= MAX_ATTEMPTS) {
          clearInterval(intervalRef.current);
          setStatus("timeout");
        }
      } catch {
        // Polling failed (e.g. auth) — keep trying silently
        setAttempts((a) => a + 1);
        if (attempts >= MAX_ATTEMPTS) {
          clearInterval(intervalRef.current);
          setStatus("timeout");
        }
      }
    };

    intervalRef.current = setInterval(poll, 3000);
    poll(); // immediate first check

    return () => clearInterval(intervalRef.current);
  }, [orderNumber]); // eslint-disable-line react-hooks/exhaustive-deps

  if (status === "timeout") {
    return (
      <div className="rounded-2xl border border-amber-500/30 bg-amber-950/30 px-8 py-12 text-center">
        <AlertTriangle className="mx-auto mb-4 h-16 w-16 text-amber-400" />
        <h2 className="mb-2 text-2xl font-bold text-white">Still Processing</h2>
        <p className="mb-6 text-amber-300/80">
          Your payment is being verified. This can take a few minutes with
          PayPal.
        </p>
        {orderNumber && (
          <p className="mb-6 font-mono text-sm text-white/60">
            Order: {orderNumber}
          </p>
        )}
        <p className="mb-8 text-sm text-white/60">
          Check your email for a confirmation, or contact us if you need help.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
          <button
            onClick={() => window.location.reload()}
            className="flex items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-white"
            style={{ background: `linear-gradient(135deg, ${PINK}, #9d174d)` }}
          >
            <RefreshCw className="h-4 w-4" /> Check Again
          </button>
          <Link
            to="/"
            className="flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/5 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10"
          >
            <Home className="h-4 w-4" /> Back to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-blue-500/30 bg-blue-950/30 px-8 py-12 text-center">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 1.4, ease: "linear" }}
        className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full border-4 border-blue-500/30 border-t-blue-400"
      />
      <h2 className="mb-2 text-2xl font-bold text-white">Verifying Payment…</h2>
      <p className="mb-6 text-blue-300/80">
        We're confirming your payment with PayPal. This usually takes a few
        seconds.
      </p>
      {orderNumber && (
        <p className="mb-6 font-mono text-sm text-white/60">
          Order: {orderNumber}
        </p>
      )}
      <div className="mx-auto flex items-center justify-center gap-2 text-xs text-white/40">
        <Loader2 className="h-3 w-3 animate-spin" />
        Checking… attempt {attempts + 1} of {MAX_ATTEMPTS}
      </div>
    </div>
  );
}

// ─── Cancelled ────────────────────────────────────────────────────────────────
function CancelledView({ orderNumber }) {
  return (
    <div className="rounded-2xl border border-amber-500/30 bg-amber-950/30 px-8 py-12 text-center">
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 20 }}
        className="mb-6 flex justify-center"
      >
        <div className="flex h-24 w-24 items-center justify-center rounded-full bg-amber-500/20 ring-4 ring-amber-500/40">
          <XCircle className="h-14 w-14 text-amber-400" />
        </div>
      </motion.div>

      <h1 className="mb-2 text-3xl font-bold text-white">Payment Cancelled</h1>
      <p className="mb-6 text-amber-300/80">
        You cancelled the payment. No charge was made.
      </p>
      {orderNumber && (
        <p className="mb-6 font-mono text-sm text-white/50">
          Order: {orderNumber}
        </p>
      )}
      <p className="mb-8 text-sm text-white/60">
        Ready to try again? Go back and select your program to restart the
        checkout.
      </p>
      <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Link
          to="/students-graduates"
          className="flex items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-white transition-all"
          style={{ background: `linear-gradient(135deg, ${PINK}, #9d174d)` }}
        >
          Browse Programs <ArrowRight className="h-4 w-4" />
        </Link>
        <Link
          to="/"
          className="flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/5 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10"
        >
          <Home className="h-4 w-4" /> Back to Home
        </Link>
      </div>
    </div>
  );
}

// ─── Failed ───────────────────────────────────────────────────────────────────
function FailedView({ orderNumber, message }) {
  return (
    <div className="rounded-2xl border border-red-500/30 bg-red-950/30 px-8 py-12 text-center">
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 20 }}
        className="mb-6 flex justify-center"
      >
        <div className="flex h-24 w-24 items-center justify-center rounded-full bg-red-500/20 ring-4 ring-red-500/40">
          <XCircle className="h-14 w-14 text-red-400" />
        </div>
      </motion.div>

      <h1 className="mb-2 text-3xl font-bold text-white">Payment Failed</h1>
      <p className="mb-4 text-red-300/80">
        {message || "Something went wrong processing your payment."}
      </p>
      {orderNumber && (
        <p className="mb-4 font-mono text-sm text-white/50">
          Order: {orderNumber}
        </p>
      )}
      <div className="mb-8 rounded-xl border border-white/10 bg-white/5 p-5 text-left">
        <h3 className="mb-3 text-sm font-semibold text-white/60">
          Common reasons for failure
        </h3>
        <ul className="space-y-2 text-sm text-white/70">
          <li>• Insufficient funds or card limit reached</li>
          <li>• Card declined by issuing bank</li>
          <li>• Incorrect card details entered</li>
          <li>• 3D Secure / authentication not completed</li>
        </ul>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Link
          to="/students-graduates"
          className="flex items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-white"
          style={{ background: `linear-gradient(135deg, ${PINK}, #9d174d)` }}
        >
          Try Again <ArrowRight className="h-4 w-4" />
        </Link>
        <Link
          to="/"
          className="flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/5 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10"
        >
          <Home className="h-4 w-4" /> Back to Home
        </Link>
      </div>
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────
export default function CheckoutResultPage() {
  const [params] = useSearchParams();
  const payment = params.get("payment"); // success | processing | cancelled | failed
  const orderNumber = params.get("order");
  const message = params.get("msg")
    ? decodeURIComponent(params.get("msg"))
    : "";

  return (
    <div
      className="flex min-h-screen flex-col items-center justify-center px-4 py-20"
      style={{
        background: `linear-gradient(135deg, ${DEEP} 0%, ${NAVY} 100%)`,
      }}
    >
      {/* Background glow */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute left-1/2 top-1/3 h-96 w-96 -translate-x-1/2 rounded-full opacity-20 blur-3xl"
          style={{
            background:
              payment === "success"
                ? TEAL
                : payment === "processing"
                  ? "#3b82f6"
                  : payment === "cancelled"
                    ? GOLD
                    : "#ef4444",
          }}
        />
      </div>

      <div className="relative w-full max-w-lg">
        {/* Logo / brand */}
        <div className="mb-8 text-center">
          <Link to="/" className="inline-block">
            <span className="text-xl font-bold tracking-tight text-white">
              Prakt<span style={{ color: PINK }}>ix</span>
            </span>
          </Link>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={payment}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -24 }}
            transition={{ duration: 0.35 }}
          >
            {payment === "success" && <SuccessView orderNumber={orderNumber} />}
            {payment === "processing" && (
              <ProcessingView orderNumber={orderNumber} />
            )}
            {payment === "cancelled" && (
              <CancelledView orderNumber={orderNumber} />
            )}
            {(payment === "failed" || !payment) && (
              <FailedView orderNumber={orderNumber} message={message} />
            )}
          </motion.div>
        </AnimatePresence>

        {/* Support footer */}
        {/* <p className="mt-8 text-center text-xs text-white/30">
          Need help?{" "}
          <a
            href="mailto:support@praktikax.com"
            className="underline underline-offset-2 hover:text-white/60"
          >
            support@praktikax.com
          </a>
        </p> */}
      </div>
    </div>
  );
}
