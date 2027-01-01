"use client";

import { useState } from "react";
import {
  Listbox,
  ListboxButton,
  ListboxOptions,
  ListboxOption,
  Label,
} from "@headlessui/react";
import { ChevronDownIcon, CheckIcon } from "@heroicons/react/20/solid";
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
  const [editing, setEditing] = useState({ protein: false, carb: false });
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
    setEditing({ protein: false, carb: false });
    setFormData(pick);
    onSubmit(pick);
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <fieldset disabled={isLoading}>
        <legend className={styles.srOnly}>Base ingredients</legend>
        {(
          [
            ["protein", "Protein", PROTEINS],
            ["carb", "Grain or starch", CARBS],
          ] as const
        ).map(([key, label, options]) => (
          <section key={key} aria-labelledby={key + "-heading"}>
            <div className={styles.row}>
              <h2 id={key + "-heading"}>{label}</h2>
              <button
                className={styles.custom}
                type="button"
                aria-expanded={editing[key]}
                onClick={() => {
                  if (editing[key] && !options.some((v) => v === formData[key]))
                    setFormData({ ...formData, [key]: options[0] });
                  setEditing({ ...editing, [key]: !editing[key] });
                }}
              >
                {editing[key] ? "Use presets" : "Type your own"}
              </button>
            </div>
            <div>
              {options.map((v) => (
                <button
                  type="button"
                  key={v}
                  aria-pressed={formData[key] === v}
                  onClick={() => {
                    setFormData({ ...formData, [key]: v });
                    setEditing({ ...editing, [key]: false });
                  }}
                >
                  {v}
                </button>
              ))}
            </div>
            {(editing[key] || !options.some((v) => v === formData[key])) && (
              <input
                aria-label={"Custom " + label.toLowerCase()}
                autoFocus
                onFocus={(e) => e.target.select()}
                id={key}
                value={formData[key]}
                onChange={(e) =>
                  setFormData({ ...formData, [key]: e.target.value })
                }
                placeholder="Type an ingredient"
                required
                pattern=".*\S.*"
              />
            )}
          </section>
        ))}
      </fieldset>
      <fieldset disabled={isLoading}>
        <legend>Vegetables</legend>
        <div className={styles.vegetables}>
          {VEGETABLES.map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={formData.vegetables.includes(v)}
              onClick={() => handleVegetableChange(v)}
            >
              <span aria-hidden="true">
                {formData.vegetables.includes(v) && <CheckIcon width={16} />}
              </span>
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
        <legend className={styles.srOnly}>Preferences</legend>
        <div className={styles.preferences}>
          <Listbox
            as="div"
            value={formData.cuisine}
            disabled={isLoading}
            onChange={(cuisine) => setFormData({ ...formData, cuisine })}
          >
            <Label>Cuisine</Label>
            <ListboxButton
              className={styles.trigger}
              type="button"
              onKeyDown={(event) => {
                // Enter on the closed listbox should open it without submitting the recipe.
                if (event.key === "Enter") {
                  event.preventDefault();
                  event.currentTarget.click();
                }
              }}
            >
              {formData.cuisine}
              <ChevronDownIcon aria-hidden="true" width={20} />
            </ListboxButton>
            <ListboxOptions
              anchor={{ to: "bottom start", gap: 6, padding: 12 }}
              className={styles.choices}
            >
              {CUISINES.map((c) => (
                <ListboxOption key={c} value={c} className={styles.option}>
                  {c}
                  {c === formData.cuisine && (
                    <CheckIcon width={20} aria-hidden="true" />
                  )}
                </ListboxOption>
              ))}
            </ListboxOptions>
          </Listbox>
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
        </div>
      </fieldset>
      <aside>
        <small>On the menu</small>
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
          {isLoading ? "Writing recipe…" : "Generate recipe"}
        </button>
        <button type="button" disabled={isLoading} onClick={handleSurpriseMe}>
          Surprise me
        </button>
      </aside>
    </form>
  );
}
