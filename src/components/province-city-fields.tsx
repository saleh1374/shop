"use client";

import { useState } from "react";
import { IRAN_PROVINCES } from "@/lib/iran";

const selectCls =
  "w-full h-11 t-btn border t-border t-surface t-ink px-3 text-sm transition";

export default function ProvinceCityFields({
  province = "",
  city = "",
  provinceName = "province",
  cityName = "city",
  onChange,
}: {
  province?: string;
  city?: string;
  provinceName?: string;
  cityName?: string;
  onChange?: (province: string, city: string) => void;
}) {
  const isControlled = typeof onChange === "function";
  const [localProv, setLocalProv] = useState(province);
  const [localCity, setLocalCity] = useState(city);

  const prov = isControlled ? province : localProv;
  const c = isControlled ? city : localCity;

  const entry = IRAN_PROVINCES.find((p) => p.name === prov);
  const cities = entry ? entry.cities : [];
  const cityOptions = c && !cities.includes(c) ? [c, ...cities] : cities;

  return (
    <>
      <div>
        <label className="block text-xs font-bold t-muted mb-1.5">استان *</label>
        <select
          name={provinceName}
          value={prov}
          required
          className={selectCls}
          onChange={(e) => {
            const nextProv = e.target.value;
            if (!isControlled) {
              setLocalProv(nextProv);
              setLocalCity("");
            }
            onChange?.(nextProv, "");
          }}
        >
          <option value="">انتخاب استان...</option>
          {IRAN_PROVINCES.map((p) => (
            <option key={p.name} value={p.name}>
              {p.name}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-xs font-bold t-muted mb-1.5">شهر *</label>
        <select
          name={cityName}
          value={c}
          required
          disabled={!prov}
          className={`${selectCls} disabled:opacity-50`}
          onChange={(e) => {
            const nextCity = e.target.value;
            if (!isControlled) setLocalCity(nextCity);
            onChange?.(prov, nextCity);
          }}
        >
          <option value="">انتخاب شهر...</option>
          {cityOptions.map((cityItem) => (
            <option key={cityItem} value={cityItem}>
              {cityItem}
            </option>
          ))}
        </select>
      </div>
    </>
  );
}
