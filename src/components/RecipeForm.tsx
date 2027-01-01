"use client";

import { useState } from "react";
import styles from "./RecipeForm.module.css";

type FormData = {
  protein: string;
  carb: string;
  vegetables: string[];
  cuisine: string;
  time: number;
};

const PROTEINS = ["Chicken", "Beef", "Fish", "Tofu", "Pork", "Shrimp"];
const CARBS = ["Rice", "Pasta", "Potatoes", "Quinoa", "Noodles", "Bread"];
const VEGETABLES = [
  "Broccoli",
  "Carrots",
  "Bell Peppers",
  "Spinach",
  "Mushrooms",
  "Onions",
  "Zucchini",
  "Green Beans",
  "Other",
];
const CUISINES = [
  "Italian",
  "Thai",
  "Mexican",
  "Indian",
  "Chinese",
  "Japanese",
  "Mediterranean",
  "French",
];

type Props = {
  onSubmit: (data: FormData) => void;
  isLoading: boolean;
};

export default function RecipeForm({ onSubmit, isLoading }: Props) {
  const [formData, setFormData] = useState<FormData>({
    protein: PROTEINS[0],
    carb: CARBS[0],
    vegetables: [],
    cuisine: CUISINES[0],
    time: 30,
  });
  const [customVegetable, setCustomVegetable] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const processedData = {
      ...formData,
      vegetables: formData.vegetables
        .map((v) => (v === "Other" ? customVegetable : v))
        .filter((v) => v !== ""), // Remove empty custom inputs
    };
    onSubmit(processedData);
  };

  const handleVegetableChange = (vegetable: string) => {
    setFormData((prev) => ({
      ...prev,
      vegetables: prev.vegetables.includes(vegetable)
        ? prev.vegetables.filter((v) => v !== vegetable)
        : [...prev.vegetables, vegetable],
    }));
  };

  const handleSurpriseMe = () => {
    // Filter out 'Other' from vegetables list
    const validVegetables = VEGETABLES.filter((v) => v !== "Other");

    // Generate random selections
    const randomProtein = PROTEINS[Math.floor(Math.random() * PROTEINS.length)];
    const randomCarb = CARBS[Math.floor(Math.random() * CARBS.length)];
    const numVegetables = Math.floor(Math.random() * 3) + 1; // 1-3 vegetables
    const randomVegetables = Array.from({ length: numVegetables }, () => {
      const index = Math.floor(Math.random() * validVegetables.length);
      return validVegetables[index];
    });
    const randomCuisine = CUISINES[Math.floor(Math.random() * CUISINES.length)];
    const randomTime = Math.floor(Math.random() * 120) + 15; // 15-135 minutes

    // Use the same onSubmit handler as the form
    const pick = {
      protein: randomProtein,
      carb: randomCarb,
      vegetables: [...new Set(randomVegetables)],
      cuisine: randomCuisine,
      time: randomTime,
    };
    setFormData(pick);
    onSubmit(pick);
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <fieldset disabled={isLoading}>
        <legend>01　Start with a base</legend>
        {(
          [
            ["protein", "Protein", PROTEINS],
            ["carb", "Carb", CARBS],
          ] as const
        ).map(([key, label, options]) => (
          <section key={key}>
            <label htmlFor={key}>{label}</label>
            <div>
              {options.map((v) => (
                <button
                  type="button"
                  key={v}
                  aria-pressed={formData[key] === v}
                  onClick={() => setFormData({ ...formData, [key]: v })}
                >
                  {v}
                </button>
              ))}
            </div>
            <input
              id={key}
              value={formData[key]}
              onChange={(e) =>
                setFormData({ ...formData, [key]: e.target.value })
              }
              placeholder={"Type another " + label.toLowerCase()}
              required
              pattern=".*\S.*"
            />
          </section>
        ))}
      </fieldset>
      <fieldset disabled={isLoading}>
        <legend>02　Pick your vegetables</legend>
        <div>
          {VEGETABLES.map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={formData.vegetables.includes(v)}
              onClick={() => handleVegetableChange(v)}
            >
              {formData.vegetables.includes(v) ? "✓ " : "+ "}
              {v}
            </button>
          ))}
        </div>
        {formData.vegetables.includes("Other") && (
          <input
            aria-label="Other vegetable"
            value={customVegetable}
            onChange={(e) => setCustomVegetable(e.target.value)}
            placeholder="Another vegetable"
            required
            pattern=".*\S.*"
          />
        )}
      </fieldset>
      <fieldset className={styles.finish} disabled={isLoading}>
        <legend>03　Make it yours</legend>
        <label>
          Cuisine
          <select
            value={formData.cuisine}
            onChange={(e) =>
              setFormData({ ...formData, cuisine: e.target.value })
            }
          >
            {CUISINES.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
        <label>
          Minutes
          <input
            type="number"
            min="5"
            max="180"
            required
            value={formData.time || ""}
            onChange={(e) =>
              setFormData({ ...formData, time: Number(e.target.value) })
            }
          />
        </label>
      </fieldset>
      <aside>
        <small>TONIGHT’S MENU</small>
        <h2>
          {formData.protein || "…"} &amp; {formData.carb || "…"}
        </h2>
        <p>
          {formData.vegetables
            .map((v) => (v === "Other" ? customVegetable : v))
            .filter(Boolean)
            .join(" · ") || "Choose at least one vegetable."}
        </p>
        <b>
          {formData.cuisine} · {formData.time} min
        </b>
        <button
          type="submit"
          disabled={isLoading || !formData.vegetables.length}
        >
          {isLoading ? "Cooking up ideas…" : "Generate recipe →"}
        </button>
        <button type="button" disabled={isLoading} onClick={handleSurpriseMe}>
          Surprise me
        </button>
      </aside>
    </form>
  );
}
