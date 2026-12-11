"use client";

import { useState } from "react";
import ProductQA, { type ProductQuestionView } from "@/components/product-qa";
import { toFa } from "@/lib/format";

export default function ProductTabs({
  description,
  specs,
  productId,
  slug,
  questions = [],
  isLoggedIn = false,
}: {
  description: string | null;
  specs?: { label: string; value: string }[];
  productId?: string;
  slug?: string;
  questions?: ProductQuestionView[];
  isLoggedIn?: boolean;
}) {
  const [activeTab, setActiveTab] = useState<"desc" | "specs" | "qa">("desc");
  const tabs = [
    { id: "desc" as const, label: "توضیحات" },
    ...(specs && specs.length > 0 ? [{ id: "specs" as const, label: "مشخصات فنی" }] : []),
    ...(productId ? [{ id: "qa" as const, label: `پرسش و پاسخ (${toFa(questions.length)})` }] : []),
  ];

  return (
    <div>
      <div className="flex border-b t-border mb-4 overflow-x-auto no-scrollbar">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`relative px-5 py-3 text-sm font-bold whitespace-nowrap transition ${
              activeTab === tab.id ? "t-brand-text" : "t-muted hover:text-[var(--ink)]"
            }`}
          >
            {tab.label}
            {activeTab === tab.id && (
              <span
                className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full"
                style={{ backgroundColor: "var(--brand)" }}
              />
            )}
          </button>
        ))}
      </div>

      {activeTab === "desc" && (
        <div className="text-sm t-muted leading-8 whitespace-pre-line">
          {description || "توضیحاتی برای این محصول ثبت نشده است."}
        </div>
      )}

      {activeTab === "specs" && specs && specs.length > 0 && (
        <div className="border t-border rounded-xl overflow-hidden">
          {specs.map((spec, i) => (
            <div key={i} className={`flex text-sm ${i % 2 === 0 ? "t-surface-alt" : "t-surface"}`}>
              <div className="w-1/3 px-4 py-2.5 t-muted font-bold border-l t-border">{spec.label}</div>
              <div className="w-2/3 px-4 py-2.5 t-ink">{spec.value}</div>
            </div>
          ))}
        </div>
      )}

      {activeTab === "qa" && productId && slug && (
        <ProductQA productId={productId} slug={slug} questions={questions} isLoggedIn={isLoggedIn} />
      )}
    </div>
  );
}
