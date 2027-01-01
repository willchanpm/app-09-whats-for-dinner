"use client";

import { useState } from "react";
import RecipeForm from "@/components/RecipeForm";
import RecipeResult from "@/components/RecipeResult";
import styles from "./page.module.css";
import { Recipe } from "@/types/recipe";

type FormData = {
  protein: string;
  carb: string;
  vegetables: string[];
  cuisine: string;
  time: number;
};

export default function Home() {
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (formData: FormData) => {
    setIsLoading(true);
    setError("");

    try {
      const response = await fetch("/api/recipe", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error("Failed to generate recipe");
      }

      const data = await response.json();
      setRecipe(data);
      window.scrollTo(0, 0);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to generate recipe",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className={styles.container}>
      <header>
        <h1>
          What’s for <i>Dinner?</i>
        </h1>
        <svg viewBox="0 0 210 104" aria-hidden="true">
          <g fill="#ce3923">
            <circle cx="52" cy="61" r="40" />
            <circle cx="124" cy="50" r="47" />
          </g>
          <path
            fill="#205633"
            d="M55 36L23 21 49 23 56 4 61 24 84 19 63 36 64 52ZM122 30L91 10 120 16 131 0 133 15 157 10 136 28 129 46ZM152 100Q159 49 210 35Q207 98 152 100"
          />
        </svg>
      </header>
      <div hidden={!!recipe}>
        <RecipeForm onSubmit={handleSubmit} isLoading={isLoading} />
      </div>
      {error && <p role="alert">{error}. Please try again.</p>}
      {recipe && (
        <article>
          <button onClick={() => setRecipe(null)}>← Edit ingredients</button>
          <RecipeResult recipe={recipe} />
        </article>
      )}
    </main>
  );
}
