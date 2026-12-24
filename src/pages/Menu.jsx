// import { useEffect, useState } from "react";
// import api from "../services/api";
// import RecipeCard from "../components/RecipeCard";

// export default function Menu() {
//   const [recipes, setRecipes] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");

//   useEffect(() => {
//     const fetchMenu = async () => {
//       try {
//         const response = await api.get("/recipes/menu");
//         setRecipes(response.data.menu);
//       } catch (err) {
//         setError("Unable to fetch menu");
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchMenu();
//   }, []);

//   if (loading) return <p>Loading menu...</p>;
//   if (error) return <p className="error">{error}</p>;

//   return (
//     <div className="page">
//       <h2>Restaurant Menu</h2>

//       <div className="recipe-grid">
//         {recipes.map((recipe) => (
//           <RecipeCard key={recipe._id} recipe={recipe} />
//         ))}
//       </div>
//     </div>
//   );
// }

import RecipeCard from "../components/RecipeCard";
import useRecipeSync from "../hooks/useRecipeSync";

export default function Menu() {
  const {
    recipes,
    loading,
    error,
    lastSync,
    isStale,
    isRecipeBlocked,
    connected
  } = useRecipeSync();

  if (loading) {
    return <p>Connecting to restaurant server...</p>;
  }

  return (
    <div className="page">
      <h2>Restaurant Menu</h2>

      <p>
        Server Status:{" "}
        <strong style={{
          color: connected ? "green" : "red"
        }}>
          {connected ? "Connected" : "Disconnected"}
        </strong>
      </p>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      <p>
        Last verified:{" "}
        {lastSync
          ? new Date(lastSync).toLocaleTimeString()
          : "Not verified"}
      </p>

      {isStale && (
        <p className="error">
          Menu information is unverified.
          Recipes are temporarily unavailable.
        </p>
      )}

      <div className="recipe-grid">
        {recipes.map((recipe) => (
          <RecipeCard
            key={recipe._id}
            recipe={recipe}
            blocked={isRecipeBlocked(recipe._id)}
          />
        ))}
      </div>
    </div>
  );
}