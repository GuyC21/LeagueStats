import { useState, useEffect } from "react";
import { getAllChampions } from "../api/champions";

const useChampions = (role, options = {}) => {
  const { limit = 50 } = options;
  const [champions, setChampions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(true);


  useEffect(() => {
    const loadData = async () => {
      // If we already detected end of list, don't fetch
      if (!hasMore) return; 

      try {
        setLoading(true);
        const data = await getAllChampions(role, offset, limit);
        
        if (data.length < limit) {
          setHasMore(false);
        }

        setChampions((prev) => {
           // On offset 0, replace. Otherwise append.
           return offset === 0 ? data : [...prev, ...data];
        });
        setError(null);
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [offset]); // role is constant for instance, only re-run on offset change

  const loadMore = () => {
    if (!loading && hasMore) {
      setOffset((prev) => prev + limit);
    }
  };

  return { champions, loading, error, hasMore, loadMore };
};

export { useChampions };
