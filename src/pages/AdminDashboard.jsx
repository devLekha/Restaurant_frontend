import { useEffect, useState } from "react";
import api from "../services/api";

const emptyForm = {
  name: "",
  ingredients: "",
 // allergens: "",
  price: ""
};

export default function AdminDashboard() {
  const [recipes, setRecipes] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchRecipes = async () => {
    try {
      const response = await api.get("/recipes/menu");
      setRecipes(response.data.menu);
    } catch {
      setError("Failed to load recipes");
    }
  };

  useEffect(() => {
    fetchRecipes();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    const price = Number(form.price);

    if (form.price.trim() === "" || !Number.isFinite(price) || price < 0) {
      setError("Enter a valid price");
      return;
    }

    const recipeData = {
      name: form.name,
      ingredients: form.ingredients
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
      // allergens: form.allergens
      //   .split(",")
      //   .map((item) => item.trim())
      //   .filter(Boolean),
      price
    };

    if (!recipeData.name.trim() || recipeData.ingredients.length === 0) {
      setError("Name and ingredients are required");
      return;
    }

    try {
      if (editingId) {
        await api.put(`/recipes/${editingId}`, recipeData);
        setMessage("Recipe updated successfully");
      } else {
        await api.post("/recipes", recipeData);
        setMessage("Recipe added successfully");
      }

      setForm(emptyForm);
      setEditingId(null);
      await fetchRecipes();

    } catch (err) {
      setError(err.response?.data?.message || "Operation failed");
    }
  };

  const handleEdit = (recipe) => {
    setEditingId(recipe._id);

    setForm({
      name: recipe.name,
      ingredients: recipe.ingredients.join(", "),
      //allergens: recipe.allergens.join(", "),
      price: String(recipe.price)
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this recipe?")) return;

    try {
      await api.delete(`/recipes/${id}`);
      setMessage("Recipe deleted successfully");
      await fetchRecipes();
    } catch (err) {
      setError(err.response?.data?.message || "Delete failed");
    }
  };

  return (
    <div className="page">
      <h2>Admin Dashboard</h2>

      <form onSubmit={handleSubmit} className="recipe-form">
        <input
          placeholder="Recipe Name"
          value={form.name}
          onChange={(e) =>
            setForm({ ...form, name: e.target.value })
          }
          required
        />

        <input
          placeholder="Ingredients (comma separated)"
          value={form.ingredients}
          onChange={(e) =>
            setForm({ ...form, ingredients: e.target.value })
          }
          required
        />

        {/* <input
          placeholder="Allergens (comma separated)"
          value={form.allergens}
          onChange={(e) =>
            setForm({ ...form, allergens: e.target.value })
          }
        /> */}

        <input
          type="number"
          placeholder="Price"
          min="0"
          step="0.01"
          value={form.price}
          onChange={(e) =>
            setForm({ ...form, price: e.target.value })
          }
          required
        />

        <button type="submit">
          {editingId ? "Update Recipe" : "Add Recipe"}
        </button>

        {editingId && (
          <button
            type="button"
            onClick={() => {
              setEditingId(null);
              setForm(emptyForm);
            }}
          >
            Cancel
          </button>
        )}
      </form>

      {error && <p className="error">{error}</p>}
      {message && <p>{message}</p>}

      <h3>Existing Recipes</h3>

      {recipes.map((recipe) => (
        <div key={recipe._id} className="admin-recipe">
          <span>{recipe.name} (v{recipe.version})</span>

          <div>
            <button onClick={() => handleEdit(recipe)}>
              Edit
            </button>

            <button onClick={() => handleDelete(recipe._id)}>
              Delete
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}