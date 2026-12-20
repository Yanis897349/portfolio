"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

import { Icon } from "@/components/icons";
import type { Locale } from "@/lib/content";

const cities = {
  paris: { en: "Paris", fr: "Paris", zone: "Europe/Paris" },
  beijing: { en: "Beijing", fr: "Pékin", zone: "Asia/Shanghai" },
};

export function CityClock({ locale }: { locale: Locale }) {
  const [city, setCity] = useState<keyof typeof cities>("paris");
  const [now, setNow] = useState<number>();
  const other = city === "paris" ? "beijing" : "paris";
  const switchLabel = locale === "en"
    ? `Show local time in ${cities[other].en}`
    : `Afficher l’heure à ${cities[other].fr}`;

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    function update() {
      clearTimeout(timer);
      if (document.hidden) return;
      const timestamp = Date.now();
      setNow(timestamp);
      timer = setTimeout(update, 60_000 - (timestamp % 60_000));
    }

    update();
    document.addEventListener("visibilitychange", update);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  const time = now && new Intl.DateTimeFormat("en-GB", {
    timeZone: cities[city].zone,
    hour: "2-digit",
    minute: "2-digit",
  }).format(now);

  return (
    <button
      type="button"
      className="city-clock"
      title={switchLabel}
      onClick={() => setCity(other)}
    >
      <span className="skyline" aria-hidden="true">
        {Object.keys(cities).map((name) => (
          <Image
            key={name}
            data-active={city === name}
            src={`/images/${name}.png`}
            width={1260}
            height={420}
            loading={name === "paris" ? "eager" : "lazy"}
            unoptimized
            alt=""
          />
        ))}
      </span>
      <span className="clock-caption">
        {time && <time dateTime={time}>{time}</time>}
        {cities[city][locale]}
        <Icon name="swap" size={14} />
        <span className="sr-only">. {switchLabel}</span>
      </span>
    </button>
  );
}
