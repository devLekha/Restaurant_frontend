export default function RecipeCard({ recipe }) {
  return (
    <div className="recipe-card">
      <h3>{recipe.name}</h3>

      <p>
        <strong>Price:</strong> ₹{recipe.price}
      </p>

      <p>
        <strong>Ingredients:</strong>{" "}
        {recipe.ingredients.join(", ")}
      </p>

      <p>
        <strong>Allergens:</strong>{" "}
        {recipe.allergens.length > 0
          ? recipe.allergens.join(", ")
          : "No allergens listed"}
      </p>

      <p>
        <strong>Version:</strong> {recipe.version}
      </p>
    </div>
  );
}