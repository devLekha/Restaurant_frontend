import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import api from "../services/api";

export default function useRecipeSync() {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastSync, setLastSync] = useState(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    let active = true;
    let syncSequence = 0;

    const socket = io(import.meta.env.VITE_SOCKET_URL, {
      autoConnect: false,
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000
    });

    // Fetch and verify the latest menu
    const syncRecipes = async () => {
      const sequence = ++syncSequence;

      // Block existing data while verification is pending
      setError("Verifying menu information...");

      try {
        const versionResponse = await api.get(
          "/recipes/versions",
          {
            headers: { "Cache-Control": "no-cache" }
          }
        );

        const menuResponse = await api.get(
          "/recipes/menu",
          {
            headers: { "Cache-Control": "no-cache" }
          }
        );

        if (!active || sequence !== syncSequence) return;

        const latestVersions = versionResponse.data.recipes;
        const freshRecipes = menuResponse.data.menu;

        if (
          !Array.isArray(latestVersions) ||
          !Array.isArray(freshRecipes)
        ) {
          throw new Error("Invalid menu response");
        }

        const versionMap = new Map(
          latestVersions.map((item) => [
            String(item.id),
            item.version
          ])
        );

        const menuMap = new Map(
          freshRecipes.map((recipe) => [
            String(recipe._id),
            recipe.version
          ])
        );

        // Ensure both APIs return matching recipes and versions
        const versionsMatch =
          versionMap.size === menuMap.size &&
          [...versionMap].every(
            ([id, version]) =>
              menuMap.has(id) &&
              menuMap.get(id) === version
          );

        if (!versionsMatch) {
          throw new Error("Recipe versions do not match");
        }

        setRecipes(freshRecipes);
        setLastSync(Date.now());
        setError("");

      } catch (err) {
        console.error("Recipe synchronization failed:", err);

        if (active && sequence === syncSequence) {
          setError(
            "Unable to verify the latest menu. Recipes are temporarily unavailable."
          );
        }

      } finally {
        if (active && sequence === syncSequence) {
          setLoading(false);
        }
      }
    };

    // Called when Socket.IO connects or reconnects
    const handleConnect = () => {
      if (!active) return;

      setConnected(true);
      syncRecipes();
    };

    // Called when the server connection is lost
    const handleDisconnect = () => {
      if (!active) return;

      // Invalidate any in-progress verification
      syncSequence++;

      setConnected(false);
      setLoading(false);
    };

    // Called when an admin changes a recipe
    const handleRecipeChange = () => {
      if (!active) return;

      syncRecipes();
    };

    const handleConnectError = () => {
      if (!active) return;

      setConnected(false);
      setLoading(false);
    };

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("connect_error", handleConnectError);

    socket.on("recipeAdded", handleRecipeChange);
    socket.on("recipeUpdated", handleRecipeChange);
    socket.on("recipeDeleted", handleRecipeChange);

    socket.connect();
    syncRecipes();

    return () => {
      active = false;
      syncSequence++;

      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("connect_error", handleConnectError);

      socket.off("recipeAdded", handleRecipeChange);
      socket.off("recipeUpdated", handleRecipeChange);
      socket.off("recipeDeleted", handleRecipeChange);

      socket.disconnect();
    };
  }, []);

  const isStale = !connected || !lastSync || Boolean(error);

  const isRecipeBlocked = () => {
    return isStale;
  };

  return {
    recipes,
    loading,
    error,
    lastSync,
    isStale,
    isRecipeBlocked,
    connected
  };
}