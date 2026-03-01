"use client";

import { useState, useRef, DragEvent, ChangeEvent } from "react";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const STEPS = [
  { id: 1, label: "Details" },
  { id: 2, label: "Files" },
  { id: 3, label: "Pricing" },
  { id: 4, label: "Preview" },
];

const CATEGORIES = ["Dashboard", "Forms", "Charts", "Navigation", "Marketing", "E-commerce"];
const FRAMEWORKS = ["React", "Next.js", "Remix", "Vue"];
const LICENSES = [
  { id: "personal", label: "Personal", desc: "For personal projects only" },
  { id: "commercial", label: "Commercial", desc: "Use in client & commercial projects" },
  { id: "extended", label: "Extended", desc: "Resell in SaaS/products" },
];

interface FormData {
  name: string;
  description: string;
  category: string;
  framework: string;
  tags: string;
  zipFile: File | null;
  previewImage: File | null;
  isFree: boolean;
  price: string;
  license: string;
}

const INITIAL_FORM: FormData = {
  name: "",
  description: "",
  category: "",
  framework: "",
  tags: "",
  zipFile: null,
  previewImage: null,
  isFree: false,
  price: "",
  license: "personal",
};

function StepIndicator({ current }: { current: number }): React.JSX.Element {
  return (
    <div className="mb-10 flex items-center justify-center gap-0">
      {STEPS.map((step, i) => (
        <div key={step.id} className="flex items-center">
          <div className="flex flex-col items-center">
            <div
              className={`h-8 w-8 rounded-full border-2 flex items-center justify-center text-sm font-bold transition-all ${
                step.id < current
                  ? "border-violet-600 bg-violet-600 text-white"
                  : step.id === current
                  ? "border-violet-500 bg-violet-600/20 text-violet-400"
                  : "border-gray-700 bg-gray-900 text-gray-600"
              }`}
            >
              {step.id < current ? "✓" : step.id}
            </div>
            <span
              className={`mt-1 text-xs ${
                step.id === current
                  ? "text-violet-400"
                  : step.id < current
                  ? "text-gray-400"
                  : "text-gray-600"
              }`}
            >
              {step.label}
            </span>
          </div>
          {i < STEPS.length - 1 && (
            <div
              className={`h-0.5 w-16 sm:w-24 mx-2 mb-5 transition-all ${
                step.id < current ? "bg-violet-600" : "bg-gray-800"
              }`}
            />
          )}
        </div>
      ))}
    </div>
  );
}

function DropZone({
  label,
  accept,
  file,
  onFile,
}: {
  label: string;
  accept: string;
  file: File | null;
  onFile: (f: File) => void;
}): React.JSX.Element {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrop = (e: DragEvent<HTMLDivElement>): void => {
    e.preventDefault();
    setDragging(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped) onFile(dropped);
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>): void => {
    const selected = e.target.files?.[0];
    if (selected) onFile(selected);
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
      className={`relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-10 text-center cursor-pointer transition-all ${
        dragging
          ? "border-violet-500 bg-violet-600/10"
          : file
          ? "border-green-700/50 bg-green-600/5"
          : "border-gray-700 hover:border-gray-600 hover:bg-gray-800/30"
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="sr-only"
        onChange={handleChange}
      />
      {file ? (
        <>
          <span className="text-3xl mb-2">✅</span>
          <p className="font-medium text-sm text-white">{file.name}</p>
          <p className="text-xs text-gray-500 mt-1">
            {(file.size / 1024).toFixed(1)} KB · Click to replace
          </p>
        </>
      ) : (
        <>
          <span className="text-3xl mb-2">{accept.includes("zip") ? "📦" : "🖼️"}</span>
          <p className="font-medium text-sm text-white">{label}</p>
          <p className="text-xs text-gray-500 mt-1">
            Drag & drop here, or click to browse
          </p>
          <p className="text-xs text-gray-600 mt-0.5">{accept}</p>
        </>
      )}
    </div>
  );
}

export default function UploadPage(): React.JSX.Element {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<FormData>(INITIAL_FORM);
  const [published, setPublished] = useState(false);

  const set = <K extends keyof FormData>(key: K, value: FormData[K]): void => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const canAdvance = (): boolean => {
    if (step === 1) return form.name.trim() !== "" && form.category !== "" && form.framework !== "";
    if (step === 2) return form.zipFile !== null;
    if (step === 3) return form.isFree || form.price.trim() !== "";
    return true;
  };

  const handlePublish = (): void => {
    // In production: POST to /api/components
    setPublished(true);
  };

  if (published) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <span className="text-6xl mb-4">🎉</span>
        <h2 className="text-3xl font-bold text-white mb-3">
          Component Submitted!
        </h2>
        <p className="text-gray-400 mb-8 max-w-md">
          <strong className="text-white">{form.name}</strong> has been submitted for review.
          You&apos;ll get notified once it&apos;s published on the marketplace (usually within 24 hours).
        </p>
        <div className="flex gap-4">
          <Link
            href="/dashboard/components"
            className="rounded-xl bg-violet-600 px-6 py-3 font-semibold text-white hover:bg-violet-700 transition-colors"
          >
            View My Components
          </Link>
          <button
            onClick={() => {
              setForm(INITIAL_FORM);
              setStep(1);
              setPublished(false);
            }}
            className="rounded-xl border border-gray-700 px-6 py-3 font-semibold text-gray-300 hover:bg-gray-800 transition-colors"
          >
            Upload Another
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
          <Link href="/dashboard" className="hover:text-gray-300 transition-colors">
            Dashboard
          </Link>
          <span>/</span>
          <Link href="/dashboard/components" className="hover:text-gray-300 transition-colors">
            My Components
          </Link>
          <span>/</span>
          <span className="text-gray-300">Upload</span>
        </div>
        <h1 className="text-3xl font-bold text-white">Upload Component</h1>
        <p className="mt-1 text-gray-400">
          Share your component with 2,000+ developers on ComponentHub
        </p>
      </div>

      <StepIndicator current={step} />

      <div className="rounded-2xl border border-gray-800 bg-gray-900 p-8">
        {/* Step 1: Details */}
        {step === 1 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold text-white mb-1">Component Details</h2>
              <p className="text-sm text-gray-400">Tell buyers what your component does</p>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-300">
                Component Name <span className="text-red-400">*</span>
              </label>
              <Input
                placeholder="e.g. Dashboard Analytics Kit"
                value={form.name}
                onChange={(e) => set("name", e.target.value)}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-300">
                Description <span className="text-red-400">*</span>
              </label>
              <textarea
                rows={4}
                placeholder="Describe what your component does, what's included, and who it's for..."
                value={form.description}
                onChange={(e) => set("description", e.target.value)}
                className="w-full rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-1 focus:ring-offset-gray-950 resize-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-300">
                  Category <span className="text-red-400">*</span>
                </label>
                <select
                  value={form.category}
                  onChange={(e) => set("category", e.target.value)}
                  className="w-full rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-gray-300 focus:outline-none focus:ring-2 focus:ring-violet-500"
                >
                  <option value="">Select category...</option>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-300">
                  Framework <span className="text-red-400">*</span>
                </label>
                <select
                  value={form.framework}
                  onChange={(e) => set("framework", e.target.value)}
                  className="w-full rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-gray-300 focus:outline-none focus:ring-2 focus:ring-violet-500"
                >
                  <option value="">Select framework...</option>
                  {FRAMEWORKS.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-300">
                Tags{" "}
                <span className="text-gray-500 font-normal">(comma-separated)</span>
              </label>
              <Input
                placeholder="e.g. dark-mode, analytics, shadcn, tailwind"
                value={form.tags}
                onChange={(e) => set("tags", e.target.value)}
              />
            </div>
          </div>
        )}

        {/* Step 2: Files */}
        {step === 2 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold text-white mb-1">Upload Files</h2>
              <p className="text-sm text-gray-400">
                Upload your component source code and a preview image
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-300">
                Component ZIP <span className="text-red-400">*</span>
              </label>
              <DropZone
                label="Drop your ZIP file here"
                accept=".zip"
                file={form.zipFile}
                onFile={(f) => set("zipFile", f)}
              />
              <p className="mt-2 text-xs text-gray-500">
                Include all component files, a README.md, and an example usage file. Max 50MB.
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-300">
                Preview Image{" "}
                <span className="text-gray-500 font-normal">(recommended)</span>
              </label>
              <DropZone
                label="Drop a screenshot or preview image"
                accept=".png,.jpg,.jpeg,.webp"
                file={form.previewImage}
                onFile={(f) => set("previewImage", f)}
              />
              <p className="mt-2 text-xs text-gray-500">
                PNG or JPG, 16:9 ratio, at least 1280×720px. This is what buyers see in the grid.
              </p>
            </div>

            <div className="rounded-xl border border-blue-800/30 bg-blue-900/10 p-4">
              <p className="text-sm text-blue-400 font-medium mb-1">📋 What to include in your ZIP</p>
              <ul className="text-xs text-blue-300/70 space-y-1">
                <li>• All component .tsx / .jsx source files</li>
                <li>• A README.md with installation & usage instructions</li>
                <li>• An example.tsx showing how to use the component</li>
                <li>• Optional: storybook stories, tests, or demo screenshots</li>
              </ul>
            </div>
          </div>
        )}

        {/* Step 3: Pricing */}
        {step === 3 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold text-white mb-1">Pricing & Licensing</h2>
              <p className="text-sm text-gray-400">
                Set your price and choose a license type
              </p>
            </div>

            <div className="rounded-xl border border-gray-800 p-5">
              <label className="flex items-center gap-3 cursor-pointer">
                <div className="relative">
                  <input
                    type="checkbox"
                    checked={form.isFree}
                    onChange={(e) => set("isFree", e.target.checked)}
                    className="sr-only"
                  />
                  <div
                    className={`h-6 w-11 rounded-full transition-colors ${
                      form.isFree ? "bg-violet-600" : "bg-gray-700"
                    }`}
                  >
                    <div
                      className={`h-5 w-5 rounded-full bg-white shadow-sm transition-transform mt-0.5 ${
                        form.isFree ? "translate-x-5.5 ml-[22px]" : "translate-x-0.5 ml-0.5"
                      }`}
                    />
                  </div>
                </div>
                <div>
                  <p className="font-medium text-white">Make it Free</p>
                  <p className="text-xs text-gray-500">
                    Free components get more downloads and visibility
                  </p>
                </div>
              </label>
            </div>

            {!form.isFree && (
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-300">
                  Price (USD) <span className="text-red-400">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                  <Input
                    type="number"
                    min="1"
                    max="999"
                    step="1"
                    placeholder="29"
                    value={form.price}
                    onChange={(e) => set("price", e.target.value)}
                    className="pl-7"
                  />
                </div>
                <p className="mt-1.5 text-xs text-gray-500">
                  You keep {form.price ? Math.round(Number(form.price) * 0.85) : "—"}–
                  {form.price ? Math.round(Number(form.price) * 0.7) : "—"} USD per sale
                  (Pro: 85%, Free plan: 70%)
                </p>
              </div>
            )}

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-300">
                License Type <span className="text-red-400">*</span>
              </label>
              <div className="space-y-3">
                {LICENSES.map((lic) => (
                  <label
                    key={lic.id}
                    className={`flex items-start gap-4 rounded-xl border p-4 cursor-pointer transition-all ${
                      form.license === lic.id
                        ? "border-violet-600/50 bg-violet-600/10"
                        : "border-gray-800 hover:border-gray-700 bg-gray-900"
                    }`}
                  >
                    <input
                      type="radio"
                      name="license"
                      value={lic.id}
                      checked={form.license === lic.id}
                      onChange={() => set("license", lic.id)}
                      className="mt-0.5 accent-violet-600"
                    />
                    <div>
                      <p className="font-medium text-sm text-white">{lic.label}</p>
                      <p className="text-xs text-gray-500">{lic.desc}</p>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Preview */}
        {step === 4 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold text-white mb-1">Review & Publish</h2>
              <p className="text-sm text-gray-400">
                Check everything looks correct before submitting
              </p>
            </div>

            {/* Summary card */}
            <div className="rounded-xl border border-gray-800 bg-gray-950 overflow-hidden">
              {/* Preview placeholder */}
              {form.previewImage ? (
                <div className="h-40 bg-gradient-to-br from-violet-600/30 to-blue-600/20 flex items-center justify-center">
                  <span className="text-2xl">🖼️</span>
                  <span className="ml-2 text-sm text-gray-300">{form.previewImage.name}</span>
                </div>
              ) : (
                <div className="h-40 bg-gradient-to-br from-violet-600/20 to-blue-600/10 flex items-center justify-center">
                  <span className="text-gray-600 text-sm">No preview image</span>
                </div>
              )}
              <div className="p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-bold text-lg text-white">
                      {form.name || "Untitled Component"}
                    </h3>
                    {form.description && (
                      <p className="text-sm text-gray-400 mt-1 line-clamp-2">
                        {form.description}
                      </p>
                    )}
                  </div>
                  <span className="font-bold text-violet-400 text-lg">
                    {form.isFree ? "Free" : form.price ? `$${form.price}` : "—"}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                  <div className="rounded-lg bg-gray-900 border border-gray-800 px-3 py-2">
                    <span className="text-gray-500 text-xs">Category</span>
                    <p className="font-medium text-white">{form.category || "—"}</p>
                  </div>
                  <div className="rounded-lg bg-gray-900 border border-gray-800 px-3 py-2">
                    <span className="text-gray-500 text-xs">Framework</span>
                    <p className="font-medium text-white">{form.framework || "—"}</p>
                  </div>
                  <div className="rounded-lg bg-gray-900 border border-gray-800 px-3 py-2">
                    <span className="text-gray-500 text-xs">License</span>
                    <p className="font-medium text-white capitalize">{form.license}</p>
                  </div>
                  <div className="rounded-lg bg-gray-900 border border-gray-800 px-3 py-2">
                    <span className="text-gray-500 text-xs">ZIP File</span>
                    <p className="font-medium text-white truncate">
                      {form.zipFile?.name ?? "—"}
                    </p>
                  </div>
                </div>

                {form.tags && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {form.tags.split(",").map((tag) => tag.trim()).filter(Boolean).map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-gray-700 bg-gray-800 px-2.5 py-0.5 text-xs text-gray-400"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="rounded-xl border border-amber-800/30 bg-amber-900/10 p-4">
              <p className="text-sm text-amber-400 font-medium mb-1">⚠️ Before you publish</p>
              <ul className="text-xs text-amber-300/70 space-y-1">
                <li>• Your component will be reviewed within 24 hours</li>
                <li>• Ensure your ZIP includes a valid README.md</li>
                <li>• Components must work with the specified framework</li>
                <li>• You agree to ComponentHub&apos;s seller terms of service</li>
              </ul>
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="mt-8 flex items-center justify-between border-t border-gray-800 pt-6">
          <div>
            {step > 1 && (
              <Button
                variant="outline"
                onClick={() => setStep((s) => s - 1)}
              >
                ← Back
              </Button>
            )}
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-gray-600">
              Step {step} of {STEPS.length}
            </span>
            {step < STEPS.length ? (
              <Button
                onClick={() => setStep((s) => s + 1)}
                disabled={!canAdvance()}
              >
                Continue →
              </Button>
            ) : (
              <Button onClick={handlePublish}>
                🚀 Publish Component
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
