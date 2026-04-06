import React, { useCallback, useState } from "react";

const StableReferenceResult = React.memo(function StableReferenceResult({ query }) {
  console.log("StableReferenceResult render");

  return (
    <div style={{ padding: 12, border: "1px solid #ccc", marginBottom: 16 }}>
      Stable reference: {query || "—"}
    </div>
  );
});

const BrokenReferenceResult = React.memo(function BrokenReferenceResult({ searchModel }) {
  console.log("BrokenReferenceResult render");

  return (
    <div style={{ padding: 12, border: "1px solid #ccc", marginBottom: 16 }}>
      Broken reference: {searchModel.query || "—"}
    </div>
  );
});

function useSearchModel() {
  const [query, setQuery] = useState("");

  const handleQueryChange = useCallback((event) => {
    setQuery(event.target.value);
  }, []);

  return {
    query,
    handleQueryChange,
  };
}

export default function App() {
  const [parentRenderCount, setParentRenderCount] = useState(0);

  const [directQuery, setDirectQuery] = useState("");
  const handleDirectQueryChange = useCallback((event) => {
    setDirectQuery(event.target.value);
  }, []);

  // using a custom hook to manage the search model, which causes the reference to change on every render
  const searchModel = useSearchModel();

  return (
    <div style={{ padding: 24 }}>
      <button onClick={() => setParentRenderCount((count) => count + 1)}>
        Re-render parent: {parentRenderCount}
      </button>

      <div style={{ marginTop: 20 }}>
        <div>1. Stable reference passed directly</div>
        <input value={directQuery} onChange={handleDirectQueryChange} />
        <StableReferenceResult query={directQuery} />
      </div>

      <div style={{ marginTop: 20 }}>
        <div>2. Broken after wrapping in a custom hook</div>
        <input value={searchModel.query} onChange={searchModel.handleQueryChange} />
        <BrokenReferenceResult searchModel={searchModel} />
      </div>
    </div>
  );
}