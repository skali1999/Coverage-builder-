import { useState, useCallback, useRef, useEffect } from "react";
import { Typography } from "@acko/typography";
import { Button } from "@acko/button";
import { Card } from "@acko/card";
import { Slider } from "@acko/slider";
import { Separator } from "@acko/separator";
import { ArrowLeft, ArrowRight, ChevronRight, Tick, Discount } from "@acko/icons";
import lottieWeb from "lottie-web";
import discountAnimation from "./assets/discount-animation.json";

/* ─── premium lookup (mock) ──────────────────────────────────────────── */

const COVERAGE_STEPS = [
  { value: 25, label: "25 L" },
  { value: 50, label: "50 L" },
  { value: 75, label: "75 L" },
  { value: 100, label: "1 Cr" },
  { value: 125, label: "1.25 Cr" },
  { value: 150, label: "1.50 Cr" },
  { value: 175, label: "1.75 Cr" },
];

function formatCoverage(lakhs: number): string {
  if (lakhs >= 100) {
    const cr = lakhs / 100;
    return cr % 1 === 0 ? `${cr} Cr` : `${cr.toFixed(2)} Cr`;
  }
  return `${lakhs} L`;
}

function getPremium(coverageLakhs: number, age: number): number {
  const basePer10L = 1603;
  const ageFactor = 1 + (age - 40) * 0.025;
  return Math.round((coverageLakhs / 10) * basePer10L * ageFactor);
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-IN").format(amount);
}

const DISCOUNT_PERCENT = 15;
const DISCOUNT_CODE = "ACKO15LIFE";

/* ─── progress steps ─────────────────────────────────────────────────── */

const STEPS = [
  { label: "About you", done: true },
  { label: "Your lifestyle", done: true },
  { label: "Your plan", done: false },
];

/* ─── lottie icon ────────────────────────────────────────────────────── */

function LottieIcon() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const anim = lottieWeb.loadAnimation({
      container: containerRef.current,
      animationData: discountAnimation,
      renderer: "svg",
      loop: true,
      autoplay: true,
    });
    return () => anim.destroy();
  }, []);

  return <div ref={containerRef} style={{ width: 45, height: 45 }} />;
}

/* ─── bottom sheet ───────────────────────────────────────────────────── */

function BottomSheet({
  open,
  onClose,
  children,
}: {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const sheetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0"
      style={{ zIndex: "var(--zModal)" } as React.CSSProperties}
    >
      {/* scrim */}
      <div
        className="absolute inset-0 transition-opacity duration-350"
        style={{
          backgroundColor: "var(--surfaceOverlay)",
          backdropFilter: "blur(6px)",
          WebkitBackdropFilter: "blur(6px)",
          opacity: open ? 1 : 0,
        }}
        onClick={onClose}
        aria-hidden="true"
      />
      {/* sheet */}
      <div
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        className="absolute bottom-0 left-0 right-0 mx-auto flex flex-col"
        style={{
          backgroundColor: "var(--surfaceFillHighlight)",
          borderTopLeftRadius: "var(--radius4xl)",
          borderTopRightRadius: "var(--radius4xl)",
          boxShadow: "var(--shadowXl)",
          paddingBottom: "calc(16px + env(safe-area-inset-bottom))",
          animation: "slideUp 500ms cubic-bezier(0.16, 1, 0.3, 1) forwards",
          width: "100%",
          maxWidth: "480px",
        }}
      >
        {/* drag handle */}
        <div className="flex justify-center pt-12 pb-8">
          <div
            className="rounded-full"
            style={{
              width: "40px",
              height: "4px",
              backgroundColor: "var(--borderDefault)",
            }}
          />
        </div>
        {children}
      </div>
    </div>
  );
}

/* ─── App ─────────────────────────────────────────────────────────────── */

function App() {
  const [coverageIndex, setCoverageIndex] = useState(1);
  const [coveredUntilAge, setCoveredUntilAge] = useState(60);
  const [showDiscount, setShowDiscount] = useState(false);

  const coverageLakhs = COVERAGE_STEPS[coverageIndex].value;
  const premium = getPremium(coverageLakhs, coveredUntilAge);
  const discountedPremium = Math.round(
    premium * (1 - DISCOUNT_PERCENT / 100)
  );

  const handleCoverageChange = useCallback((val: number) => {
    setCoverageIndex(val);
  }, []);

  const handleAgeChange = useCallback((val: number) => {
    setCoveredUntilAge(val);
  }, []);

  const handleCheckDiscounts = useCallback(() => {
    setShowDiscount(true);
  }, []);

  const handleContinue = useCallback(() => {
    setShowDiscount(false);
  }, []);

  return (
    <div
      className="min-h-screen flex flex-col mx-auto w-full"
      style={{
        backgroundColor: "var(--surfaceBase)",
        maxWidth: "480px",
      }}
    >
      {/* ── header ─────────────────────────────────────────────────── */}
      <header
        className="sticky top-0 flex items-center justify-between px-16 h-56"
        style={{
          zIndex: "var(--zSticky)" as string,
          backgroundColor: "var(--surfaceBase)",
        }}
      >
        <button
          type="button"
          aria-label="Go back"
          className="flex items-center justify-center rounded-full"
          style={{
            width: "44px",
            height: "44px",
            backgroundColor: "var(--surfaceFillDefault)",
            border: "var(--borderHairline) solid var(--borderDefault)",
          }}
        >
          <span className="inline-flex size-24 shrink-0 [&_svg]:size-full">
            <ArrowLeft aria-hidden="true" />
          </span>
        </button>

        <div />
      </header>

      {/* ── progress bar ───────────────────────────────────────────── */}
      <div className="px-16 pb-16">
        <div className="flex gap-8">
          {STEPS.map((step) => (
            <div key={step.label} className="flex-1 flex flex-col gap-4">
              <Typography
                variant="caption"
                color={step.done ? "secondary" : "brand"}
                weight="medium"
              >
                {step.label}
              </Typography>
              <div
                className="rounded-full"
                style={{
                  height: "4px",
                  backgroundColor: step.done
                    ? "var(--statusSuccessBase)"
                    : "var(--fillBrand)",
                }}
              />
            </div>
          ))}
        </div>
      </div>

      {/* ── hero banner ────────────────────────────────────────────── */}
      <div className="px-16 pb-24">
        <div
          className="rounded-[20px] px-24 pt-32 pb-40 flex flex-col items-center text-center"
          style={{
            background:
              "linear-gradient(135deg, var(--fillBrand) 0%, var(--fillBrandHover) 50%, var(--surfaceStaticBlack) 100%)",
          }}
        >
          <Typography variant="body-lg" color="static" weight="bold" style={{ fontSize: "20px", fontWeight: 800 }}>
            ACKO Life
          </Typography>
          <Typography
            variant="display-sm"
            weight="bold"
            color="static"
            className="mt-0"
            style={{ fontSize: "40px", fontWeight: 800, lineHeight: 1 }}
          >
            Term plan
          </Typography>
        </div>
      </div>

      {/* ── main content ───────────────────────────────────────────── */}
      <div className="flex-1 px-16 pb-160">
        {/* coverage section */}
        <div className="flex flex-col gap-24">
          {/* coverage amount */}
          <div className="flex flex-col gap-16">
            <div className="flex items-baseline justify-between">
              <Typography variant="heading-md" weight="bold" style={{ fontSize: "20px", fontWeight: 800 }}>
                Your coverage
              </Typography>
              <Typography variant="heading-md" weight="bold" color="brand" style={{ fontSize: "20px", fontWeight: 800 }}>
                <span style={{ fontVariantNumeric: "tabular-nums" }}>
                  &#x20B9;{formatCoverage(coverageLakhs)}
                </span>
              </Typography>
            </div>

            <Slider
              value={coverageIndex}
              onChange={handleCoverageChange}
              min={0}
              max={COVERAGE_STEPS.length - 1}
              step={1}
              size="md"
              aria-label="Coverage amount"
            />

            <div className="flex items-center justify-between">
              <Typography variant="caption" weight="bold">
                &#x20B9;{COVERAGE_STEPS[0].label}
              </Typography>
              <Typography variant="caption" weight="bold">
                &#x20B9;{COVERAGE_STEPS[COVERAGE_STEPS.length - 1].label}
              </Typography>
            </div>
          </div>

          {/* outside range CTA */}
          <Card variant="secondary">
            <button
              type="button"
              className="flex items-center justify-between w-full p-20"
              style={{ background: "none", border: "none", cursor: "pointer" }}
            >
              <Typography variant="body-sm" color="secondary">
                Want coverage outside this range?
              </Typography>
              <span className="inline-flex size-16 shrink-0 [&_svg]:size-full">
                <ChevronRight aria-hidden="true" />
              </span>
            </button>
          </Card>

          {/* dotted divider */}
          <div
            style={{
              borderTop: "2px dotted var(--borderSubtle)",
            }}
          />

          {/* covered until age */}
          <div className="flex flex-col gap-16">
            <div className="flex items-baseline justify-between">
              <Typography variant="heading-md" weight="bold" style={{ fontSize: "20px", fontWeight: 800 }}>
                Covered until
              </Typography>
              <Typography variant="heading-md" weight="bold" color="brand" style={{ fontSize: "20px", fontWeight: 800 }}>
                <span style={{ fontVariantNumeric: "tabular-nums" }}>
                  age {coveredUntilAge}
                </span>
              </Typography>
            </div>

            <Slider
              value={coveredUntilAge}
              onChange={handleAgeChange}
              min={40}
              max={85}
              step={5}
              size="md"
              aria-label="Covered until age"
            />

            <div className="flex items-center justify-between">
              <Typography variant="caption" weight="bold">
                Age 40
              </Typography>
              <Typography variant="caption" weight="bold">
                Age 85
              </Typography>
            </div>
          </div>
        </div>

        <Separator className="my-24" />

        {/* next step indicator */}
        <div className="flex items-center gap-4">
          <Typography variant="body-sm" weight="semibold" color="brand">
            Next:
          </Typography>
          <Typography variant="body-sm" color="secondary">
            Select additional coverage
          </Typography>
        </div>
      </div>

      {/* ── sticky footer ──────────────────────────────────────────── */}
      <div
        className="fixed bottom-0 left-1/2"
        style={{
          zIndex: "var(--zSticky)" as string,
          backgroundColor: "var(--surfaceFillHighlight)",
          borderTop: "var(--borderHairline) solid var(--borderSubtle)",
          paddingBottom: "env(safe-area-inset-bottom)",
          width: "100%",
          maxWidth: "480px",
          transform: "translateX(-50%)",
        }}
      >
        <div className="flex items-center justify-between px-16 py-16">
          <div className="flex flex-col shrink-0">
            <div className="flex items-baseline gap-4 whitespace-nowrap">
              <Typography variant="heading-md" weight="bold">
                <span style={{ fontVariantNumeric: "tabular-nums" }}>
                  &#x20B9;{formatCurrency(premium)}
                </span>
              </Typography>
              <Typography variant="body-sm" color="secondary">
                /yr
              </Typography>
              <Typography variant="caption" color="secondary">
                (0% GST)
              </Typography>
            </div>
            <button
              type="button"
              style={{
                background: "none",
                border: "none",
                padding: 0,
                cursor: "pointer",
                textAlign: "left",
              }}
            >
              <Typography variant="body-sm" color="brand" weight="medium">
                Price details
              </Typography>
            </button>
          </div>

          <Button
            variant="primary"
            size="lg"
            onClick={handleCheckDiscounts}
            iconRight={<ArrowRight aria-hidden="true" />}
          >
            Check discounts
          </Button>
        </div>
      </div>

      {/* ── floating chat button ─────────────────────────────────── */}
      <button
        type="button"
        className="fixed flex items-center gap-6 rounded-full px-16 h-44 chat-btn"
        style={{
          bottom: "130px",
          right: "max(16px, calc((100vw - 480px) / 2 + 16px))",
          zIndex: "var(--zSticky)" as string,
          backgroundColor: "var(--surfaceFillHighlight)",
          border: "var(--borderHairline) solid var(--borderDefault)",
          boxShadow: "var(--shadowMd)",
          cursor: "pointer",
          transition: "transform 150ms cubic-bezier(0.2, 0, 0, 1)",
        }}
      >
        <span
          className="absolute rounded-full"
          style={{
            width: "10px",
            height: "10px",
            backgroundColor: "var(--statusErrorBase)",
            top: "-3px",
            right: "-3px",
            border: "2px solid var(--surfaceFillHighlight)",
          }}
        />
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <path d="M7 11H17M7 15H13M7 7H15M22 17C22 17.5304 21.7893 18.0391 21.4142 18.4142C21.0391 18.7893 20.5304 19 20 19H6.828C6.29761 19.0001 5.78899 19.2109 5.414 19.586L3.212 21.788C3.1127 21.8873 2.9862 21.9549 2.84849 21.9823C2.71077 22.0097 2.56803 21.9956 2.43831 21.9419C2.30858 21.8881 2.1977 21.7971 2.11969 21.6804C2.04167 21.5637 2.00002 21.4264 2 21.286V5C2 4.46957 2.21071 3.96086 2.58579 3.58579C2.96086 3.21071 3.46957 3 4 3H20C20.5304 3 21.0391 3.21071 21.4142 3.58579C21.7893 3.96086 22 4.46957 22 5V17Z" stroke="var(--textPrimary)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        <Typography variant="body-sm" weight="medium">
          Chat
        </Typography>
      </button>

      {/* ── discount bottom sheet ──────────────────────────────────── */}
      <BottomSheet open={showDiscount} onClose={() => setShowDiscount(false)}>
        <div className="px-24 pb-24 flex flex-col gap-24">
          {/* discount applied text */}
          <div className="flex flex-col items-center text-center gap-8 pt-8">
            <LottieIcon />
            <Typography variant="body-lg" weight="medium">
              Great! A one-time{" "}
              <Typography
                variant="body-lg"
                weight="bold"
                color="brand"
                as="span"
              >
                {DISCOUNT_PERCENT}% loyalty discount ({DISCOUNT_CODE})
              </Typography>{" "}
              has been applied on this plan.
            </Typography>
          </div>

          {/* price comparison */}
          <Card variant="secondary">
            <div className="flex items-center justify-between p-24">
              <div className="flex flex-col items-center gap-4 flex-1">
                <Typography variant="body-sm" color="secondary">
                  Current premium
                </Typography>
                <Typography
                  variant="heading-md"
                  weight="semibold"
                  color="secondary"
                >
                  <span
                    style={{
                      fontVariantNumeric: "tabular-nums",
                      textDecoration: "line-through",
                      textDecorationColor: "var(--textSecondary)",
                    }}
                  >
                    &#x20B9;{formatCurrency(premium)}/yr
                  </span>
                </Typography>
              </div>

              <div
                style={{
                  width: "var(--borderHairline)",
                  height: "48px",
                  backgroundColor: "var(--borderSubtle)",
                }}
              />

              <div className="flex flex-col items-center gap-4 flex-1">
                <Typography variant="body-sm" weight="semibold" color="brand">
                  New premium
                </Typography>
                <Typography variant="heading-md" weight="bold">
                  <span style={{ fontVariantNumeric: "tabular-nums" }}>
                    &#x20B9;{formatCurrency(discountedPremium)}/yr
                  </span>
                </Typography>
              </div>
            </div>
          </Card>

          {/* continue CTA */}
          <Button
            variant="primary"
            size="lg"
            onClick={handleContinue}
            className="w-full"
          >
            Continue
          </Button>
        </div>
      </BottomSheet>

      <style>{`
        .chat-btn:active {
          transform: scale(0.97);
          transition: transform 80ms cubic-bezier(0.2, 0, 0, 1);
        }

        @keyframes slideUp {
          from { transform: translateY(100%); }
          to { transform: translateY(0); }
        }

        @media (prefers-reduced-motion: reduce) {
          @keyframes slideUp {
            from { opacity: 0; }
            to { opacity: 1; }
          }
        }
      `}</style>
    </div>
  );
}

export default App;
